package Haleon.account;

import java.math.BigDecimal;
import java.time.Instant;

public record AccountResponse(
        Long id,
        String accountNumber,
        AccountType accountType,
        AccountStatus status,
        String nickname,
        BigDecimal balance,
        String currency,
        String ownerName,
        Instant openedAt
) {
    public static AccountResponse from(Account account) {
        return new AccountResponse(account.getId(), account.getAccountNumber(), account.getAccountType(),
                account.getStatus(), account.getNickname(), account.getBalance(), account.getCurrency(),
                account.getOwner().getName(), account.getCreatedAt());
    }
}
