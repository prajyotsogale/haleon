package Haleon.transaction;

import java.time.LocalDate;

public record TransactionFilter(
        Long accountId,
        TransactionType type,
        TransactionStatus status,
        TransactionCategory category,
        TransactionDirection direction,
        String search,
        LocalDate from,
        LocalDate to
) {
}
