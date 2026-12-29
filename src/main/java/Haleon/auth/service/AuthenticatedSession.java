package Haleon.auth.service;

import Haleon.auth.dto.LoginResponse;

public record AuthenticatedSession(
        LoginResponse response,
        String refreshToken
) {
}
