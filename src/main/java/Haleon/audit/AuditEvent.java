package Haleon.audit;

public record AuditEvent(
        AuditAction action,
        AuditOutcome outcome,
        Integer actorId,
        String actorEmail,
        String entityType,
        String entityId,
        String details
) {
    public static AuditEvent success(AuditAction action, Integer actorId, String actorEmail) {
        return new AuditEvent(action, AuditOutcome.SUCCESS, actorId, actorEmail, null, null, null);
    }

    public static AuditEvent failure(AuditAction action, Integer actorId, String actorEmail) {
        return new AuditEvent(action, AuditOutcome.FAILURE, actorId, actorEmail, null, null, null);
    }

    public AuditEvent on(String type, Object id) {
        return new AuditEvent(action, outcome, actorId, actorEmail, type, String.valueOf(id), details);
    }

    public AuditEvent withDetails(String text) {
        return new AuditEvent(action, outcome, actorId, actorEmail, entityType, entityId, text);
    }
}
