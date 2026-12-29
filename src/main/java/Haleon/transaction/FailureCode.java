package Haleon.transaction;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum FailureCode {
    INSUFFICIENT_FUNDS("The account does not have enough funds for this transaction"),
    SOURCE_ACCOUNT_RESTRICTED("The account being debited is restricted"),
    DESTINATION_ACCOUNT_RESTRICTED("The receiving account cannot accept payments");

    private final String message;
}
