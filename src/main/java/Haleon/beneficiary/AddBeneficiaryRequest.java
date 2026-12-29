package Haleon.beneficiary;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddBeneficiaryRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 60) String nickname,
        @NotNull @Pattern(regexp = "[0-9]{12}", message = "must be 12 digits") String accountNumber
) {
}
