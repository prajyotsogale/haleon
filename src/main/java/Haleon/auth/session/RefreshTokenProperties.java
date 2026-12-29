package Haleon.auth.session;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "auth.refresh-token")
public record RefreshTokenProperties(
        Duration validity,
        Duration reuseGrace,
        String cookiePath,
        boolean cookieSecure
) {
}
