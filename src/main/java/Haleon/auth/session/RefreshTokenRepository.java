package Haleon.auth.session;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select token from RefreshToken token where token.tokenHash = :tokenHash")
    Optional<RefreshToken> findByTokenHashForUpdate(String tokenHash);

    boolean existsBySessionIdAndRevokedAtIsNull(UUID sessionId);

    @Modifying(flushAutomatically = true)
    @Query("update RefreshToken token set token.revokedAt = :now "
            + "where token.sessionId = :sessionId and token.revokedAt is null")
    void revokeSession(UUID sessionId, Instant now);

    @Modifying(flushAutomatically = true)
    @Query("update RefreshToken token set token.revokedAt = :now "
            + "where token.user.id = :userId and token.revokedAt is null")
    void revokeAllForUser(Integer userId, Instant now);

    @Modifying
    @Query("delete from RefreshToken token where token.expiresAt < :cutoff")
    int deleteExpiredBefore(Instant cutoff);
}
