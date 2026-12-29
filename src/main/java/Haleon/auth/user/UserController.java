package Haleon.auth.user;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    @GetMapping
    public PageResponse<UserResponse> getUsers(UserFilter filter, @Valid PageQuery pageQuery) {
        return userService.searchUsers(filter, pageQuery);
    }

    @PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
    @GetMapping("/{id}")
    public UserResponse getUser(@PathVariable int id) {
        return userService.getUser(id);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        return userService.createUser(request, principal);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}")
    public UserResponse updateUser(@PathVariable int id,
                                   @Valid @RequestBody UpdateUserRequest request,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        return userService.updateUser(id, request, principal);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PatchMapping("/{id}/status")
    public UserResponse changeStatus(@PathVariable int id,
                                     @Valid @RequestBody UpdateUserStatusRequest request,
                                     @AuthenticationPrincipal UserPrincipal principal) {
        return userService.changeStatus(id, request.enabled(), principal);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/roles")
    public UserResponse changeRoles(@PathVariable int id,
                                    @Valid @RequestBody UpdateUserRolesRequest request,
                                    @AuthenticationPrincipal UserPrincipal principal) {
        return userService.changeRoles(id, request, principal);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivateUser(@PathVariable int id, @AuthenticationPrincipal UserPrincipal principal) {
        userService.changeStatus(id, false, principal);
    }
}
