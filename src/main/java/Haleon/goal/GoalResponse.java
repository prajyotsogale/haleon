package Haleon.goal;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalResponse(
        Long id,
        String name,
        GoalIcon icon,
        Long accountId,
        BigDecimal targetAmount,
        BigDecimal savedAmount,
        String currency,
        LocalDate targetDate
) {
    static GoalResponse from(Goal goal) {
        return new GoalResponse(goal.getId(), goal.getName(), goal.getIcon(), goal.getAccount().getId(),
                goal.getTargetAmount(), goal.getSavedAmount(), goal.getAccount().getCurrency(),
                goal.getTargetDate());
    }
}
