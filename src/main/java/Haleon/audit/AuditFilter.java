package Haleon.audit;

import java.time.LocalDate;

public record AuditFilter(
        AuditAction action,
        AuditOutcome outcome,
        String search,
        LocalDate from,
        LocalDate to
) {
}
