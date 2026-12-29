package Haleon.common;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.ZoneId;

@ConfigurationProperties(prefix = "banking")
public record BankingProperties(
        String currency,
        ZoneId timeZone
) {
}
