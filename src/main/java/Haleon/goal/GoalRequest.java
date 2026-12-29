package Haleon.goal;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalRequest(
        @NotBlank @Size(max = 60) String name,
        @NotNull GoalIcon icon,
        @NotNull Long accountId,
        @NotNull @DecimalMin("1.00") @Digits(integer = 12, fraction = 2) BigDecimal targetAmount,
        @NotNull @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal savedAmount,
        LocalDate targetDate
) {
    @AssertTrue(message = "must not exceed the target amount")
    public boolean isSavedAmountWithinTarget() {
        return savedAmount == null || targetAmount == null || savedAmount.compareTo(targetAmount) <= 0;
    }
}
