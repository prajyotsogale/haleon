package Haleon.auth.service;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "auth.lockout")
public record LockoutProperties(
        int maxAttempts,
        Duration duration
) {
}
