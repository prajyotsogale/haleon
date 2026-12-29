package Haleon.account;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
@RequiredArgsConstructor
class AccountNumberGenerator {

    private static final long LOWEST = 500_000_000_000L;
    private static final long RANGE = 100_000_000_000L;

    private final AccountRepository accountRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    String next() {
        String candidate;
        do {
            candidate = String.valueOf(LOWEST + secureRandom.nextLong(RANGE));
        } while (accountRepository.existsByAccountNumber(candidate));
        return candidate;
    }
}
