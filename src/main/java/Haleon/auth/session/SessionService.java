package Haleon.auth.session;

import Haleon.auth.user.User;

import java.util.UUID;

public interface SessionService {
    IssuedSession start(User user);
    IssuedSession refresh(String refreshToken);
    void end(String refreshToken);
    void revokeAll(Integer userId);
    boolean isActive(UUID sessionId);
}
