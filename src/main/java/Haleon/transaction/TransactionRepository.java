package Haleon.transaction;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository
        extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    Optional<Transaction> findByInitiatedByAndIdempotencyKey(Integer initiatedBy, String idempotencyKey);

    @EntityGraph(attributePaths = {"sourceAccount.owner", "destinationAccount.owner"})
    @Query("select transaction from Transaction transaction where transaction.id = :id")
    Optional<Transaction> findDetailedById(Long id);

    @Override
    @EntityGraph(attributePaths = {"sourceAccount.owner", "destinationAccount.owner"})
    Page<Transaction> findAll(Specification<Transaction> specification, Pageable pageable);

    @EntityGraph(attributePaths = {"sourceAccount.owner", "destinationAccount.owner"})
    @Query("""
            select transaction from Transaction transaction
            left join transaction.sourceAccount source
            left join transaction.destinationAccount destination
            where transaction.status = Haleon.transaction.TransactionStatus.COMPLETED
              and (source.id = :accountId or destination.id = :accountId)
              and transaction.createdAt >= :from and transaction.createdAt < :to
            order by transaction.createdAt, transaction.id
            """)
    List<Transaction> findStatementEntries(Long accountId, Instant from, Instant to);

    @Query("""
            select case when source.id = :accountId then transaction.sourceBalanceAfter
                        else transaction.destinationBalanceAfter end
            from Transaction transaction
            left join transaction.sourceAccount source
            left join transaction.destinationAccount destination
            where transaction.status = Haleon.transaction.TransactionStatus.COMPLETED
              and (source.id = :accountId or destination.id = :accountId)
              and transaction.createdAt < :before
            order by transaction.createdAt desc, transaction.id desc
            limit 1
            """)
    Optional<BigDecimal> findBalanceBefore(Long accountId, Instant before);

    long countByStatusAndCreatedAtGreaterThanEqual(TransactionStatus status, Instant from);

    @Query("""
            select coalesce(sum(transaction.amount), 0) from Transaction transaction
            where transaction.status = Haleon.transaction.TransactionStatus.COMPLETED
              and transaction.createdAt >= :from
            """)
    BigDecimal sumCompletedSince(Instant from);
}
