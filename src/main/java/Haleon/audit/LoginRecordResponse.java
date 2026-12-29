package Haleon.audit;

import java.time.Instant;

public record LoginRecordResponse(
        Long id,
        AuditOutcome outcome,
        String ipAddress,
        Instant createdAt
) {
    static LoginRecordResponse from(AuditLog log) {
        return new LoginRecordResponse(log.getId(), log.getOutcome(), log.getIpAddress(), log.getCreatedAt());
    }
}
