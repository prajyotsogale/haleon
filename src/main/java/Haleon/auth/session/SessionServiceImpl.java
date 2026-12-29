package Haleon.auth.session;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.user.User;
import Haleon.common.ApiException;
import Haleon.common.Hashing;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SessionServiceImpl implements SessionService {

    private static final int TOKEN_BYTES = 32;

    private final RefreshTokenRepository refreshTokenRepository;
    private final RefreshTokenProperties properties;
    private final AuditService auditService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    @Transactional
    public IssuedSession start(User user) {
        return issue(user, UUID.randomUUID());
    }

    // The revocation triggered by a replayed token must survive the rejection it is reported with.
    @Override
    @Transactional(noRollbackFor = ApiException.class)
    public IssuedSession refresh(String refreshToken) {
        RefreshToken current = refreshTokenRepository.findByTokenHashForUpdate(Hashing.sha256(refreshToken))
                .orElseThrow(this::invalidSession);
        Instant now = Instant.now();
        User user = current.getUser();
        if (current.getRevokedAt() != null || current.getExpiresAt().isBefore(now) || !user.isEnabled()) {
            throw invalidSession();
        }
        if (current.getRotatedAt() == null) {
            current.setRotatedAt(now);
        } else if (current.getRotatedAt().plus(properties.reuseGrace()).isBefore(now)) {
            refreshTokenRepository.revokeSession(current.getSessionId(), now);
            auditService.record(AuditEvent.failure(AuditAction.REFRESH_TOKEN_REUSED, user.getId(), user.getEmail()));
            throw invalidSession();
        }
        return issue(user, current.getSessionId());
    }

    @Override
    @Transactional
    public void end(String refreshToken) {
        refreshTokenRepository.findByTokenHashForUpdate(Hashing.sha256(refreshToken))
                .filter(token -> token.getRevokedAt() == null)
                .ifPresent(token -> {
                    User user = token.getUser();
                    auditService.record(AuditEvent.success(AuditAction.LOGOUT, user.getId(), user.getEmail()));
                    refreshTokenRepository.revokeSession(token.getSessionId(), Instant.now());
                });
    }

    @Override
    @Transactional
    public void revokeAll(Integer userId) {
        refreshTokenRepository.revokeAllForUser(userId, Instant.now());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isActive(UUID sessionId) {
        return refreshTokenRepository.existsBySessionIdAndRevokedAtIsNull(sessionId);
    }

    @Transactional
    @Scheduled(cron = "0 0 3 * * *")
    public void purgeExpired() {
        refreshTokenRepository.deleteExpiredBefore(Instant.now());
    }

    private IssuedSession issue(User user, UUID sessionId) {
        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        String value = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken token = new RefreshToken();
        token.setUser(user);
        token.setSessionId(sessionId);
        token.setTokenHash(Hashing.sha256(value));
        token.setCreatedAt(Instant.now());
        token.setExpiresAt(token.getCreatedAt().plus(properties.validity()));
        refreshTokenRepository.save(token);
        return new IssuedSession(sessionId, value, user.getEmail());
    }

    private ApiException invalidSession() {
        return ApiException.unauthorized("INVALID_SESSION", "Your session has expired. Please sign in again.");
    }
}
