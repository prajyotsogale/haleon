package Haleon.auth.session;

import Haleon.audit.AuditService;
import Haleon.auth.user.User;
import Haleon.common.ApiException;
import Haleon.common.Hashing;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SessionServiceImplTest {

    private static final RefreshTokenProperties PROPERTIES =
            new RefreshTokenProperties(Duration.ofDays(7), Duration.ofSeconds(10), "/api/auth", true);

    @Mock
    private RefreshTokenRepository refreshTokenRepository;
    @Mock
    private AuditService auditService;

    private SessionServiceImpl sessionService;
    private RefreshToken token;

    @BeforeEach
    void setUp() {
        sessionService = new SessionServiceImpl(refreshTokenRepository, PROPERTIES, auditService);
        User user = new User();
        user.setEnabled(true);
        token = new RefreshToken();
        token.setUser(user);
        token.setSessionId(UUID.randomUUID());
        token.setExpiresAt(Instant.now().plusSeconds(60));
        when(refreshTokenRepository.findByTokenHashForUpdate(Hashing.sha256("token"))).thenReturn(Optional.of(token));
    }

    @Test
    void refresh_justRotatedToken_continuesTheSession() {
        token.setRotatedAt(Instant.now().minusSeconds(2));

        assertThat(sessionService.refresh("token").sessionId()).isEqualTo(token.getSessionId());

        verify(refreshTokenRepository, never()).revokeSession(any(), any());
    }

    @Test
    void refresh_tokenRotatedLongAgo_revokesTheSession() {
        token.setRotatedAt(Instant.now().minusSeconds(60));

        assertThatThrownBy(() -> sessionService.refresh("token")).isInstanceOf(ApiException.class);

        verify(refreshTokenRepository).revokeSession(eq(token.getSessionId()), any());
    }

    @Test
    void refresh_expiredToken_isRejected() {
        token.setExpiresAt(Instant.now().minusSeconds(1));

        assertThatThrownBy(() -> sessionService.refresh("token")).isInstanceOf(ApiException.class);

        verify(refreshTokenRepository, never()).save(any());
    }
}
