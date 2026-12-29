package Haleon.auth.user;

import Haleon.auth.role.RoleName;
import jakarta.validation.constraints.*;

import java.time.LocalDate;
import java.util.Set;

public record CreateUserRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 255) String email,
        @NotNull @ValidPassword String password,
        @NotNull @Pattern(regexp = PHONE_PATTERN, message = "must be 10 to 14 digits, optionally starting with +")
        String phoneNumber,
        @NotNull @Past LocalDate dob,
        @Size(max = 255) String address,
        @NotEmpty Set<RoleName> roles
) {
    public static final String PHONE_PATTERN = "\\+?[0-9]{10,14}";
}
