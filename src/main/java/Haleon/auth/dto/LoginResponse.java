package Haleon.auth.dto;

import Haleon.auth.user.UserResponse;

public record LoginResponse(
        String token,
        String tokenType,
        long expiresIn,
        UserResponse user
) {
}
