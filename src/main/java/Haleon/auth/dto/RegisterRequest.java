package Haleon.auth.dto;

import Haleon.auth.user.CreateUserRequest;
import Haleon.auth.user.ValidPassword;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record RegisterRequest(
        @NotBlank @Size(max = 120) String name,
        @NotBlank @Email @Size(max = 255) String email,
        @NotNull @ValidPassword String password,
        @NotNull @Pattern(regexp = CreateUserRequest.PHONE_PATTERN,
                message = "must be 10 to 14 digits, optionally starting with +")
        String phoneNumber,
        @NotNull @Past LocalDate dob,
        @Size(max = 255) String address
) {
}
