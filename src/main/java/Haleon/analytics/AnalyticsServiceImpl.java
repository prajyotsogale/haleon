package Haleon.analytics;

import Haleon.analytics.CashFlowReport.CategoryTotal;
import Haleon.analytics.CashFlowReport.DayTotal;
import Haleon.analytics.CashFlowReport.Flow;
import Haleon.analytics.CashFlowReport.MonthTotal;
import Haleon.common.BankingProperties;
import Haleon.transaction.TransactionCategory;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;
import java.util.stream.IntStream;

@Service
@RequiredArgsConstructor
public class AnalyticsServiceImpl implements AnalyticsService {

    private static final int HISTORY_MONTHS = 6;
    private static final String INCOME = "INCOME";
    private static final String SPENDING = "SPENDING";

    private final CashFlowRepository cashFlowRepository;
    private final BankingProperties bankingProperties;

    @Override
    @Transactional(readOnly = true)
    public CashFlowReport getCashFlow(Integer userId, YearMonth requestedMonth) {
        ZoneId zone = bankingProperties.timeZone();
        LocalDate today = LocalDate.now(zone);
        YearMonth month = requestedMonth == null ? YearMonth.from(today) : requestedMonth;
        YearMonth first = month.minusMonths(HISTORY_MONTHS - 1L);

        List<CashFlowRow> rows = cashFlowRepository.findCashFlow(userId, zone.getId(),
                first.atDay(1).atStartOfDay(zone).toInstant(),
                month.plusMonths(1).atDay(1).atStartOfDay(zone).toInstant());

        LocalDate lastDay = month.equals(YearMonth.from(today)) ? today : month.atEndOfMonth();
        return new CashFlowReport(month, bankingProperties.currency(),
                toFlow(rows, INCOME, month, lastDay),
                toFlow(rows, SPENDING, month, lastDay),
                IntStream.range(0, HISTORY_MONTHS)
                        .mapToObj(first::plusMonths)
                        .map(each -> new MonthTotal(each,
                                sum(rows, matches(INCOME).and(during(each))),
                                sum(rows, matches(SPENDING).and(during(each)))))
                        .toList());
    }

    private Flow toFlow(List<CashFlowRow> rows, String flow, YearMonth month, LocalDate lastDay) {
        List<CashFlowRow> flowRows = rows.stream().filter(matches(flow)).toList();
        Predicate<CashFlowRow> current = during(month);
        Predicate<CashFlowRow> previous = during(month.minusMonths(1));

        List<DayTotal> daily = IntStream.rangeClosed(1, lastDay.getDayOfMonth())
                .mapToObj(month::atDay)
                .map(day -> new DayTotal(day, sum(flowRows, row -> row.getDay().equals(day))))
                .toList();
        List<CategoryTotal> categories = Arrays.stream(TransactionCategory.values())
                .map(category -> {
                    Predicate<CashFlowRow> inCategory = row -> row.getCategory().equals(category.name());
                    return new CategoryTotal(category,
                            sum(flowRows, inCategory.and(current)), sum(flowRows, inCategory.and(previous)));
                })
                .filter(total -> total.total().signum() > 0 || total.previousTotal().signum() > 0)
                .sorted(Comparator.comparing(CategoryTotal::total).reversed())
                .toList();
        return new Flow(sum(flowRows, current), sum(flowRows, previous), daily, categories);
    }

    private Predicate<CashFlowRow> matches(String flow) {
        return row -> row.getFlow().equals(flow);
    }

    private Predicate<CashFlowRow> during(YearMonth month) {
        return row -> YearMonth.from(row.getDay()).equals(month);
    }

    private BigDecimal sum(List<CashFlowRow> rows, Predicate<CashFlowRow> filter) {
        return rows.stream()
                .filter(filter)
                .map(CashFlowRow::getTotal)
                .reduce(BigDecimal.ZERO.setScale(2), BigDecimal::add);
    }
}
