package Haleon.auth.user;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        @Size(max = 120) @Pattern(regexp = ".*\\S.*", message = "must not be blank") String name,
        @Pattern(regexp = CreateUserRequest.PHONE_PATTERN,
                message = "must be 10 to 14 digits, optionally starting with +")
        String phoneNumber,
        @Size(max = 255) String address
) {
}
