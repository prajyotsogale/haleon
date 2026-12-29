package Haleon.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateAccountStatusRequest(
        @NotNull AccountStatus status,
        @NotBlank @Size(max = 200) String reason
) {
}
