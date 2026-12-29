package Haleon.auth.user;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;

public interface UserService {
    PageResponse<UserResponse> searchUsers(UserFilter filter, PageQuery pageQuery);
    UserResponse getUser(int id);
    UserResponse createUser(CreateUserRequest request, UserPrincipal actor);
    UserResponse updateUser(int id, UpdateUserRequest request, UserPrincipal actor);
    UserResponse changeStatus(int id, boolean enabled, UserPrincipal actor);
    UserResponse changeRoles(int id, UpdateUserRolesRequest request, UserPrincipal actor);
    void changePassword(ChangePasswordRequest request, UserPrincipal actor);
}
