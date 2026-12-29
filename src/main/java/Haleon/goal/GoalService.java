package Haleon.goal;

import java.util.List;

public interface GoalService {
    List<GoalResponse> getGoals(Integer ownerId);
    GoalResponse createGoal(GoalRequest request, Integer ownerId);
    GoalResponse updateGoal(Long id, GoalRequest request, Integer ownerId);
    void deleteGoal(Long id, Integer ownerId);
}
