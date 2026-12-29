package Haleon.auth.jwt;

import java.util.UUID;

public record AccessToken(
        String username,
        UUID sessionId
) {
}
