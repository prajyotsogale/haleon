package Haleon.auth.session;

import java.util.UUID;

public record IssuedSession(
        UUID sessionId,
        String refreshToken,
        String username
) {
}
