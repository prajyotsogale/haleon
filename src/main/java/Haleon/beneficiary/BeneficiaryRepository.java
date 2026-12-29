package Haleon.beneficiary;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {

    @EntityGraph(attributePaths = "account")
    List<Beneficiary> findByOwnerIdOrderByNameAscIdAsc(Integer ownerId);

    @EntityGraph(attributePaths = "account")
    Optional<Beneficiary> findByIdAndOwnerId(Long id, Integer ownerId);

    boolean existsByOwnerIdAndAccountId(Integer ownerId, Long accountId);
}
