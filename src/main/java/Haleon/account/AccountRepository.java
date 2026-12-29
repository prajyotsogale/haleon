package Haleon.account;

import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long>, JpaSpecificationExecutor<Account> {

    List<Account> findByOwnerIdOrderByCreatedAtAscIdAsc(Integer ownerId);

    Optional<Account> findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    long countByOwnerIdAndStatusNot(Integer ownerId, AccountStatus status);

    long countByStatus(AccountStatus status);

    // Rows are locked in id order so that opposing transfers cannot deadlock.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select account from Account account where account.id in :ids order by account.id")
    List<Account> findAllByIdForUpdate(Collection<Long> ids);

    @Query("select coalesce(sum(account.balance), 0) from Account account")
    BigDecimal sumBalances();

    @Override
    @EntityGraph(attributePaths = "owner")
    Page<Account> findAll(Specification<Account> specification, Pageable pageable);
}
