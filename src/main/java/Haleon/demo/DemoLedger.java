package Haleon.demo;

import Haleon.account.Account;
import Haleon.transaction.*;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/** Writes backdated history in chronological order so that every running balance is consistent. */
@Component
@Profile("demo")
@RequiredArgsConstructor
class DemoLedger {

    private final TransactionRepository transactionRepository;
    private final TransactionReferenceGenerator referenceGenerator;

    record Entry(Instant at, Account source, Account destination, BigDecimal amount,
                 TransactionCategory category, String description) {
    }

    void post(List<Entry> entries) {
        List<Transaction> transactions = new ArrayList<>();
        entries.stream().sorted(Comparator.comparing(Entry::at)).forEach(entry -> transactions.add(apply(entry)));
        transactionRepository.saveAll(transactions);
    }

    private Transaction apply(Entry entry) {
        Account source = entry.source();
        Account destination = entry.destination();
        if (source != null) {
            source.setBalance(source.getBalance().subtract(entry.amount()));
        }
        destination.setBalance(destination.getBalance().add(entry.amount()));
        String key = "demo-" + UUID.randomUUID();
        return Transaction.builder()
                .reference(referenceGenerator.next())
                .type(source == null ? TransactionType.DEPOSIT : TransactionType.TRANSFER)
                .status(TransactionStatus.COMPLETED)
                .category(entry.category())
                .amount(entry.amount())
                .currency(destination.getCurrency())
                .sourceAccount(source)
                .destinationAccount(destination)
                .sourceBalanceAfter(source == null ? null : source.getBalance())
                .destinationBalanceAfter(destination.getBalance())
                .description(entry.description())
                .initiatedBy((source == null ? destination : source).getOwner().getId())
                .idempotencyKey(key)
                .requestHash(key)
                .createdAt(entry.at())
                .build();
    }
}
