package Haleon.account;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record OpenAccountRequest(
        @NotNull AccountType accountType,
        @Size(max = 60) String nickname
) {
}
