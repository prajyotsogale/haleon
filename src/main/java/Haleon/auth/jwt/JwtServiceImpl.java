package Haleon.auth.jwt;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtServiceImpl implements JwtService {

    private static final String SESSION_CLAIM = "sid";

    private final JwtProperties jwtProperties;
    private final SecretKey signingKey;

    public JwtServiceImpl(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
        this.signingKey = Keys.hmacShaKeyFor(
                jwtProperties.secret().getBytes(StandardCharsets.UTF_8)
        );
    }

    @Override
    public String generateToken(AccessToken accessToken) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(accessToken.username())
                .claim(SESSION_CLAIM, accessToken.sessionId().toString())
                .issuedAt(new Date(now))
                .expiration(new Date(now + jwtProperties.expiration()))
                .signWith(signingKey)
                .compact();
    }

    @Override
    public AccessToken parse(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
        String sessionId = claims.get(SESSION_CLAIM, String.class);
        if (sessionId == null) {
            throw new JwtException("Missing session claim");
        }
        return new AccessToken(claims.getSubject(), UUID.fromString(sessionId));
    }

    @Override
    public long getExpirationSeconds() {
        return Duration.ofMillis(jwtProperties.expiration()).toSeconds();
    }
}
