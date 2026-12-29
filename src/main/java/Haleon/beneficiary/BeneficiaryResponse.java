package Haleon.beneficiary;

import java.time.Instant;

public record BeneficiaryResponse(
        Long id,
        String name,
        String nickname,
        String accountNumber,
        Instant createdAt
) {
    static BeneficiaryResponse from(Beneficiary beneficiary) {
        return new BeneficiaryResponse(beneficiary.getId(), beneficiary.getName(), beneficiary.getNickname(),
                beneficiary.getAccount().getAccountNumber(), beneficiary.getCreatedAt());
    }
}
