package Haleon.transaction;

import Haleon.audit.AuditAction;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TransactionType {
    DEPOSIT(AuditAction.DEPOSIT),
    WITHDRAWAL(AuditAction.WITHDRAWAL),
    TRANSFER(AuditAction.TRANSFER);

    private final AuditAction auditAction;
}
