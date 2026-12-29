package Haleon.auth.user;

import Haleon.auth.role.RoleName;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer>, JpaSpecificationExecutor<User> {

    @EntityGraph(attributePaths = "roles")
    Optional<User> findByEmail(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select user from User user where user.email = :email")
    Optional<User> findByEmailForUpdate(String email);

    boolean existsByEmail(String email);

    boolean existsByRolesRoleName(RoleName roleName);

    long countByRolesRoleName(RoleName roleName);

    @Query(value = "select nextval('cif_number_seq')", nativeQuery = true)
    long nextCifNumber();
}
