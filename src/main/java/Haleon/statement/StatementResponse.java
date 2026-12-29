package Haleon.statement;

import Haleon.account.AccountResponse;
import Haleon.transaction.TransactionResponse;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record StatementResponse(
        AccountResponse account,
        LocalDate from,
        LocalDate to,
        BigDecimal openingBalance,
        BigDecimal closingBalance,
        BigDecimal totalCredits,
        BigDecimal totalDebits,
        List<TransactionResponse> entries
) {
}
