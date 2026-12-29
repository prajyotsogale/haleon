package Haleon.analytics;

import java.time.YearMonth;

public interface AnalyticsService {
    CashFlowReport getCashFlow(Integer userId, YearMonth month);
}
