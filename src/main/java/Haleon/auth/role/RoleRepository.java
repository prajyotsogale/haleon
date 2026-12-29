package Haleon.auth.role;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Set;

public interface RoleRepository extends JpaRepository<Role, Integer> {
    Set<Role> findByRoleNameIn(Collection<RoleName> roleNames);
}
