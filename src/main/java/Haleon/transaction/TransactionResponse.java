package Haleon.transaction;

import Haleon.account.Account;

import java.math.BigDecimal;
import java.time.Instant;

public record TransactionResponse(
        Long id,
        String reference,
        TransactionType type,
        TransactionStatus status,
        TransactionCategory category,
        BigDecimal amount,
        String currency,
        TransactionDirection direction,
        String description,
        Party source,
        Party destination,
        BigDecimal balanceAfter,
        FailureCode failureCode,
        Instant createdAt
) {
    /** The account id is present only when the account belongs to the viewer. */
    public record Party(Long accountId, String name, String accountNumber) {

        private static Party forCustomer(Account account, Integer viewerId) {
            if (account == null) {
                return null;
            }
            return new Party(account.isOwnedBy(viewerId) ? account.getId() : null,
                    account.getOwner().getName(), account.getMaskedNumber());
        }

        private static Party forStaff(Account account) {
            return account == null ? null
                    : new Party(account.getId(), account.getOwner().getName(), account.getAccountNumber());
        }
    }

    static TransactionResponse forCustomer(Transaction transaction, Integer viewerId) {
        boolean debited = isOwned(transaction.getSourceAccount(), viewerId);
        boolean credited = isOwned(transaction.getDestinationAccount(), viewerId);
        TransactionDirection direction = debited && credited ? TransactionDirection.INTERNAL
                : debited ? TransactionDirection.DEBIT : TransactionDirection.CREDIT;
        BigDecimal balanceAfter = switch (direction) {
            case INTERNAL -> null;
            case DEBIT -> transaction.getSourceBalanceAfter();
            case CREDIT -> transaction.getDestinationBalanceAfter();
        };
        return build(transaction, direction, balanceAfter,
                Party.forCustomer(transaction.getSourceAccount(), viewerId),
                Party.forCustomer(transaction.getDestinationAccount(), viewerId));
    }

    public static TransactionResponse forAccount(Transaction transaction, Account account) {
        Integer viewerId = account.getOwner().getId();
        boolean debited = isSame(transaction.getSourceAccount(), account);
        return build(transaction,
                debited ? TransactionDirection.DEBIT : TransactionDirection.CREDIT,
                debited ? transaction.getSourceBalanceAfter() : transaction.getDestinationBalanceAfter(),
                Party.forCustomer(transaction.getSourceAccount(), viewerId),
                Party.forCustomer(transaction.getDestinationAccount(), viewerId));
    }

    static TransactionResponse forStaff(Transaction transaction) {
        TransactionDirection direction = switch (transaction.getType()) {
            case DEPOSIT -> TransactionDirection.CREDIT;
            case WITHDRAWAL -> TransactionDirection.DEBIT;
            case TRANSFER -> TransactionDirection.INTERNAL;
        };
        return build(transaction, direction, null,
                Party.forStaff(transaction.getSourceAccount()),
                Party.forStaff(transaction.getDestinationAccount()));
    }

    private static TransactionResponse build(Transaction transaction, TransactionDirection direction,
                                             BigDecimal balanceAfter, Party source, Party destination) {
        return new TransactionResponse(transaction.getId(), transaction.getReference(), transaction.getType(),
                transaction.getStatus(), transaction.getCategory(), transaction.getAmount(),
                transaction.getCurrency(), direction, transaction.getDescription(), source, destination,
                balanceAfter, transaction.getFailureCode(), transaction.getCreatedAt());
    }

    private static boolean isOwned(Account account, Integer viewerId) {
        return account != null && account.isOwnedBy(viewerId);
    }

    private static boolean isSame(Account candidate, Account account) {
        return candidate != null && candidate.getId().equals(account.getId());
    }
}
