package Haleon.auth.user;

import Haleon.auth.role.RoleName;

public record UserFilter(
        String search,
        RoleName role,
        Boolean enabled
) {
}
