package Haleon.account;

public record AccountFilter(
        String search,
        AccountType accountType,
        AccountStatus status,
        Integer ownerId
) {
}
