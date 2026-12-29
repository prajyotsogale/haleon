package Haleon.transaction;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.common.ApiException;
import Haleon.common.BankingProperties;
import Haleon.notification.NotificationService;
import Haleon.notification.NotificationType;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
class LedgerService {

    private static final String ENTITY = "TRANSACTION";

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionReferenceGenerator referenceGenerator;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final BankingProperties bankingProperties;

    @Transactional(readOnly = true)
    public Optional<Transaction> findPrevious(PostingCommand command) {
        return transactionRepository
                .findByInitiatedByAndIdempotencyKey(command.initiatorId(), command.idempotencyKey())
                .map(previous -> {
                    if (!previous.getRequestHash().equals(command.requestHash())) {
                        throw ApiException.conflict("IDEMPOTENCY_KEY_REUSED",
                                "This idempotency key was already used for a different request");
                    }
                    return previous;
                });
    }

    @Transactional
    public Transaction post(PostingCommand command) {
        Map<Long, Account> accounts = lockAccounts(command);

        // A duplicate request may have been waiting on the row locks while the original committed.
        Optional<Transaction> previous = findPrevious(command);
        if (previous.isPresent()) {
            return previous.get();
        }

        Account source = accounts.get(command.sourceAccountId());
        Account destination = accounts.get(command.destinationAccountId());
        rejectUnpostable(source, destination, command.amount());

        if (source != null) {
            source.setBalance(source.getBalance().subtract(command.amount()));
        }
        if (destination != null) {
            destination.setBalance(destination.getBalance().add(command.amount()));
        }
        Transaction transaction = transactionRepository.saveAndFlush(newTransaction(command, source, destination)
                .status(TransactionStatus.COMPLETED)
                .sourceBalanceAfter(source == null ? null : source.getBalance())
                .destinationBalanceAfter(destination == null ? null : destination.getBalance())
                .build());

        auditService.record(AuditEvent
                .success(command.type().getAuditAction(), command.initiatorId(), command.initiatorEmail())
                .on(ENTITY, transaction.getReference())
                .withDetails(describe(transaction)));
        notifyParties(transaction);
        return transaction;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Transaction recordFailure(PostingCommand command, FailureCode failureCode) {
        // Foreign key checks also lock the accounts, so take the locks in the same order as post().
        Map<Long, Account> accounts = lockAccounts(command);
        Transaction transaction = transactionRepository.saveAndFlush(newTransaction(command,
                accounts.get(command.sourceAccountId()), accounts.get(command.destinationAccountId()))
                .status(TransactionStatus.FAILED)
                .failureCode(failureCode)
                .build());
        auditService.record(AuditEvent
                .failure(command.type().getAuditAction(), command.initiatorId(), command.initiatorEmail())
                .on(ENTITY, transaction.getReference())
                .withDetails(describe(transaction) + " " + failureCode));
        return transaction;
    }

    private void rejectUnpostable(Account source, Account destination, BigDecimal amount) {
        if (source != null && !source.isActive()) {
            throw new TransactionRejectedException(FailureCode.SOURCE_ACCOUNT_RESTRICTED);
        }
        if (destination != null && !destination.isActive()) {
            throw new TransactionRejectedException(FailureCode.DESTINATION_ACCOUNT_RESTRICTED);
        }
        if (source != null && source.getBalance().compareTo(amount) < 0) {
            throw new TransactionRejectedException(FailureCode.INSUFFICIENT_FUNDS);
        }
    }

    private Transaction.TransactionBuilder newTransaction(PostingCommand command, Account source,
                                                          Account destination) {
        return Transaction.builder()
                .reference(referenceGenerator.next())
                .type(command.type())
                .category(command.category())
                .amount(command.amount())
                .currency(bankingProperties.currency())
                .sourceAccount(source)
                .destinationAccount(destination)
                .description(command.description())
                .initiatedBy(command.initiatorId())
                .idempotencyKey(command.idempotencyKey())
                .requestHash(command.requestHash())
                .createdAt(Instant.now());
    }

    private Map<Long, Account> lockAccounts(PostingCommand command) {
        return accountRepository.findAllByIdForUpdate(command.accountIds()).stream()
                .collect(Collectors.toMap(Account::getId, Function.identity()));
    }

    private void notifyParties(Transaction transaction) {
        Account source = transaction.getSourceAccount();
        Account destination = transaction.getDestinationAccount();
        String amount = transaction.getCurrency() + " " + transaction.getAmount().toPlainString();
        if (source != null) {
            notificationService.notify(source.getOwner().getId(), NotificationType.TRANSACTION, "Money sent",
                    "%s was debited from account %s. Reference %s.".formatted(
                            amount, source.getMaskedNumber(), transaction.getReference()));
        }
        boolean internal = source != null && destination != null
                && source.isOwnedBy(destination.getOwner().getId());
        if (destination != null && !internal) {
            notificationService.notify(destination.getOwner().getId(), NotificationType.TRANSACTION, "Money received",
                    "%s was credited to account %s. Reference %s.".formatted(
                            amount, destination.getMaskedNumber(), transaction.getReference()));
        }
    }

    private String describe(Transaction transaction) {
        String accounts = List.of(
                        Optional.ofNullable(transaction.getSourceAccount()),
                        Optional.ofNullable(transaction.getDestinationAccount())).stream()
                .flatMap(Optional::stream)
                .map(account -> "account " + account.getId())
                .collect(Collectors.joining(" to "));
        return transaction.getCurrency() + " " + transaction.getAmount().toPlainString() + ", " + accounts;
    }
}
