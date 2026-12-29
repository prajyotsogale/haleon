package Haleon.transaction;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.Hashing;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

public record PostingCommand(
        TransactionType type,
        Long sourceAccountId,
        Long destinationAccountId,
        BigDecimal amount,
        TransactionCategory category,
        String description,
        String idempotencyKey,
        Integer initiatorId,
        String initiatorEmail
) {
    public PostingCommand {
        amount = amount.setScale(2, RoundingMode.UNNECESSARY);
    }

    static PostingCommand of(TransactionType type, Long sourceAccountId, Long destinationAccountId,
                             BigDecimal amount, TransactionCategory category, String description,
                             String idempotencyKey, UserPrincipal initiator) {
        return new PostingCommand(type, sourceAccountId, destinationAccountId, amount, category, description,
                idempotencyKey, initiator.getId(), initiator.getUsername());
    }

    List<Long> accountIds() {
        return Stream.of(sourceAccountId, destinationAccountId).filter(Objects::nonNull).toList();
    }

    String requestHash() {
        return Hashing.sha256(String.join("|", type.name(), String.valueOf(sourceAccountId),
                String.valueOf(destinationAccountId), amount.toPlainString(), category.name(),
                String.valueOf(description)));
    }
}
