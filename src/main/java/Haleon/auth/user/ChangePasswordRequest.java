package Haleon.auth.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ChangePasswordRequest(
        @NotBlank String currentPassword,
        @NotNull @ValidPassword String newPassword
) {
}
