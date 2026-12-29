package Haleon.account;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateAccountRequest(@NotNull @Size(max = 60) String nickname) {
}
