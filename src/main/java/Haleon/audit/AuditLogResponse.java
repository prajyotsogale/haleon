package Haleon.audit;

import java.time.Instant;

public record AuditLogResponse(
        Long id,
        Integer actorId,
        String actorEmail,
        AuditAction action,
        AuditOutcome outcome,
        String entityType,
        String entityId,
        String details,
        String ipAddress,
        Instant createdAt
) {
    static AuditLogResponse from(AuditLog log) {
        return new AuditLogResponse(log.getId(), log.getActorId(), log.getActorEmail(), log.getAction(),
                log.getOutcome(), log.getEntityType(), log.getEntityId(), log.getDetails(), log.getIpAddress(),
                log.getCreatedAt());
    }
}
