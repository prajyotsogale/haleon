package Haleon.auth.user;

import Haleon.auth.role.RoleName;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record UserResponse(
        Integer id,
        String name,
        String email,
        String phoneNumber,
        LocalDate dob,
        String address,
        String cifNumber,
        boolean enabled,
        List<RoleName> roles,
        Instant createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getPhoneNumber(), user.getDob(),
                user.getAddress(), user.getCifNumber(), user.isEnabled(),
                user.getRoles().stream().map(role -> role.getRoleName()).sorted().toList(), user.getCreatedAt());
    }
}
