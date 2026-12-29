package Haleon.auth.user;

import Haleon.audit.AuditService;
import Haleon.audit.LoginRecordResponse;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users/me")
@RequiredArgsConstructor
public class ProfileController {

    private final UserService userService;
    private final AuditService auditService;

    @GetMapping
    public UserResponse getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return userService.getUser(principal.getId());
    }

    @PatchMapping
    public UserResponse updateProfile(@Valid @RequestBody UpdateUserRequest request,
                                      @AuthenticationPrincipal UserPrincipal principal) {
        return userService.updateUser(principal.getId(), request, principal);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request,
                               @AuthenticationPrincipal UserPrincipal principal) {
        userService.changePassword(request, principal);
    }

    @GetMapping("/login-history")
    public PageResponse<LoginRecordResponse> getLoginHistory(@Valid PageQuery pageQuery,
                                                             @AuthenticationPrincipal UserPrincipal principal) {
        return auditService.getLoginHistory(principal.getId(), pageQuery);
    }
}
