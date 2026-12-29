package Haleon.analytics;

import Haleon.transaction.TransactionCategory;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

public record CashFlowReport(
        YearMonth month,
        String currency,
        Flow income,
        Flow spending,
        List<MonthTotal> history
) {
    public record Flow(
            BigDecimal total,
            BigDecimal previousTotal,
            List<DayTotal> daily,
            List<CategoryTotal> categories
    ) {
    }

    public record DayTotal(LocalDate date, BigDecimal total) {
    }

    public record CategoryTotal(TransactionCategory category, BigDecimal total, BigDecimal previousTotal) {
    }

    public record MonthTotal(YearMonth month, BigDecimal income, BigDecimal spending) {
    }
}
