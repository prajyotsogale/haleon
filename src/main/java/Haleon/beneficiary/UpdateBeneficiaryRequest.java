package Haleon.beneficiary;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateBeneficiaryRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 60) String nickname
) {
}
