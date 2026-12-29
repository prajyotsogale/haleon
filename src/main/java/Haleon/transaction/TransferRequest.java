package Haleon.transaction;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record TransferRequest(
        @NotNull Long sourceAccountId,
        Long destinationAccountId,
        Long beneficiaryId,
        @NotNull @DecimalMin("0.01") @Digits(integer = 12, fraction = 2) BigDecimal amount,
        TransactionCategory category,
        @Size(max = 140) String description
) {
    @AssertTrue(message = "choose either one of your accounts or a beneficiary")
    public boolean isSingleDestination() {
        return (destinationAccountId == null) != (beneficiaryId == null);
    }
}
