package Haleon.admin;

import java.math.BigDecimal;

public record AdminOverview(
        long customers,
        long activeAccounts,
        long frozenAccounts,
        BigDecimal totalDeposits,
        long completedToday,
        long failedToday,
        BigDecimal volumeToday,
        String currency
) {
}
