package Haleon.analytics;

import java.math.BigDecimal;
import java.time.LocalDate;

public interface CashFlowRow {
    LocalDate getDay();
    String getFlow();
    String getCategory();
    BigDecimal getTotal();
}
