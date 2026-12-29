package Haleon.statement;

import Haleon.account.Account;
import Haleon.account.AccountResponse;
import Haleon.account.AccountService;
import Haleon.common.ApiException;
import Haleon.common.BankingProperties;
import Haleon.transaction.TransactionDirection;
import Haleon.transaction.TransactionRepository;
import Haleon.transaction.TransactionResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StatementServiceImpl implements StatementService {

    private static final int MAX_MONTHS = 12;
    private static final String CSV_HEADER = "Date,Reference,Details,Description,Category,Debit,Credit,Balance\r\n";

    private final AccountService accountService;
    private final TransactionRepository transactionRepository;
    private final BankingProperties bankingProperties;

    @Override
    @Transactional(readOnly = true)
    public StatementResponse getStatement(Long accountId, LocalDate from, LocalDate to, Integer ownerId) {
        requireValidPeriod(from, to);
        Account account = accountService.requireOwned(accountId, ownerId);
        Instant start = from.atStartOfDay(bankingProperties.timeZone()).toInstant();
        Instant end = to.plusDays(1).atStartOfDay(bankingProperties.timeZone()).toInstant();

        BigDecimal opening = transactionRepository.findBalanceBefore(accountId, start)
                .orElse(BigDecimal.ZERO.setScale(2));
        List<TransactionResponse> entries = transactionRepository.findStatementEntries(accountId, start, end).stream()
                .map(transaction -> TransactionResponse.forAccount(transaction, account))
                .toList();
        BigDecimal credits = sum(entries, TransactionDirection.CREDIT);
        BigDecimal debits = sum(entries, TransactionDirection.DEBIT);
        return new StatementResponse(AccountResponse.from(account), from, to, opening,
                opening.add(credits).subtract(debits), credits, debits, entries);
    }

    @Override
    @Transactional(readOnly = true)
    public String getStatementCsv(Long accountId, LocalDate from, LocalDate to, Integer ownerId) {
        StatementResponse statement = getStatement(accountId, from, to, ownerId);
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")
                .withZone(bankingProperties.timeZone());
        StringBuilder csv = new StringBuilder(CSV_HEADER);
        for (TransactionResponse entry : statement.entries()) {
            boolean debit = entry.direction() == TransactionDirection.DEBIT;
            TransactionResponse.Party counterparty = debit ? entry.destination() : entry.source();
            String amount = entry.amount().toPlainString();
            csv.append(String.join(",",
                    formatter.format(entry.createdAt()),
                    entry.reference(),
                    escape(counterparty == null ? entry.type().name() : counterparty.name()),
                    escape(entry.description()),
                    entry.category().name(),
                    debit ? amount : "",
                    debit ? "" : amount,
                    entry.balanceAfter().toPlainString())).append("\r\n");
        }
        return csv.toString();
    }

    private void requireValidPeriod(LocalDate from, LocalDate to) {
        if (from.isAfter(to)) {
            throw ApiException.badRequest("INVALID_PERIOD", "The start date must not be after the end date");
        }
        if (from.plusMonths(MAX_MONTHS).isBefore(to)) {
            throw ApiException.badRequest("INVALID_PERIOD", "A statement can cover up to 12 months");
        }
    }

    private BigDecimal sum(List<TransactionResponse> entries, TransactionDirection direction) {
        return entries.stream()
                .filter(entry -> entry.direction() == direction)
                .map(TransactionResponse::amount)
                .reduce(BigDecimal.ZERO.setScale(2), BigDecimal::add);
    }

    // A leading formula character is neutralised so that a payment description cannot run in a spreadsheet.
    private String escape(String value) {
        if (value == null || value.isEmpty()) {
            return "";
        }
        String safe = "=+-@\t\r".indexOf(value.charAt(0)) >= 0 ? "'" + value : value;
        return '"' + safe.replace("\"", "\"\"") + '"';
    }
}
