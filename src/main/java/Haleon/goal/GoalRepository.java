package Haleon.goal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {

    List<Goal> findByOwnerIdOrderByCreatedAtAscIdAsc(Integer ownerId);

    Optional<Goal> findByIdAndOwnerId(Long id, Integer ownerId);

    @Query("""
            select coalesce(sum(goal.savedAmount), 0) from Goal goal
            where goal.account.id = :accountId and (:excludedGoalId is null or goal.id <> :excludedGoalId)
            """)
    BigDecimal sumAllocated(Long accountId, Long excludedGoalId);
}
