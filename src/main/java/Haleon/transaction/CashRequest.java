package Haleon.transaction;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record CashRequest(
        @NotNull @DecimalMin("0.01") @Digits(integer = 12, fraction = 2) BigDecimal amount,
        TransactionCategory category,
        @Size(max = 140) String description
) {
}
