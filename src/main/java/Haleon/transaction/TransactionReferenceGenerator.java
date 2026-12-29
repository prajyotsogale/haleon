package Haleon.transaction;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;

@Component
public class TransactionReferenceGenerator {

    private static final String ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    private static final int LENGTH = 16;

    private final SecureRandom secureRandom = new SecureRandom();

    public String next() {
        StringBuilder reference = new StringBuilder("HLN");
        for (int i = 0; i < LENGTH; i++) {
            reference.append(ALPHABET.charAt(secureRandom.nextInt(ALPHABET.length())));
        }
        return reference.toString();
    }
}
