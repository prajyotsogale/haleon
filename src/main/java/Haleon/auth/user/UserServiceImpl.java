package Haleon.auth.user;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.role.RoleName;
import Haleon.auth.role.RoleRepository;
import Haleon.auth.session.SessionService;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.ApiException;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import Haleon.common.Specifications;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private static final String ENTITY = "USER";

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserAccountFactory userAccountFactory;
    private final SessionService sessionService;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> searchUsers(UserFilter filter, PageQuery pageQuery) {
        return PageResponse.of(
                userRepository.findAll(matching(filter), pageQuery.newestFirst()),
                UserResponse::from
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUser(int id) {
        return UserResponse.from(findUser(id));
    }

    @Override
    @Transactional
    public UserResponse createUser(CreateUserRequest request, UserPrincipal actor) {
        User user = userAccountFactory.create(request);
        auditService.record(AuditEvent.success(AuditAction.USER_CREATED, actor.getId(), actor.getUsername())
                .on(ENTITY, user.getId())
                .withDetails("Created " + user.getEmail() + " with roles " + request.roles()));
        return UserResponse.from(user);
    }

    @Override
    @Transactional
    public UserResponse updateUser(int id, UpdateUserRequest request, UserPrincipal actor) {
        User user = findUser(id);
        if (request.name() != null) {
            user.setName(request.name().trim());
        }
        if (request.phoneNumber() != null) {
            user.setPhoneNumber(request.phoneNumber());
        }
        if (request.address() != null) {
            user.setAddress(request.address().trim());
        }
        AuditAction action = actor.getId().equals(id) ? AuditAction.PROFILE_UPDATED : AuditAction.USER_UPDATED;
        auditService.record(AuditEvent.success(action, actor.getId(), actor.getUsername()).on(ENTITY, id));
        return UserResponse.from(user);
    }

    @Override
    @Transactional
    public UserResponse changeStatus(int id, boolean enabled, UserPrincipal actor) {
        rejectSelfAdministration(id, actor);
        User user = findUser(id);
        user.setEnabled(enabled);
        if (!enabled) {
            sessionService.revokeAll(id);
        }
        auditService.record(AuditEvent.success(AuditAction.USER_STATUS_CHANGED, actor.getId(), actor.getUsername())
                .on(ENTITY, id)
                .withDetails(user.getEmail() + (enabled ? " enabled" : " disabled")));
        return UserResponse.from(user);
    }

    @Override
    @Transactional
    public UserResponse changeRoles(int id, UpdateUserRolesRequest request, UserPrincipal actor) {
        rejectSelfAdministration(id, actor);
        User user = findUser(id);
        user.setRoles(roleRepository.findByRoleNameIn(request.roles()));
        auditService.record(AuditEvent.success(AuditAction.USER_ROLES_CHANGED, actor.getId(), actor.getUsername())
                .on(ENTITY, id)
                .withDetails(user.getEmail() + " now has roles " + request.roles().stream().sorted().toList()));
        return UserResponse.from(user);
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request, UserPrincipal actor) {
        User user = findUser(actor.getId());
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw ApiException.unprocessable("INCORRECT_PASSWORD", "The current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        sessionService.revokeAll(user.getId());
        auditService.record(AuditEvent.success(AuditAction.PASSWORD_CHANGED, actor.getId(), actor.getUsername())
                .on(ENTITY, user.getId()));
    }

    private User findUser(int id) {
        return userRepository.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }

    private void rejectSelfAdministration(int id, UserPrincipal actor) {
        if (actor.getId().equals(id)) {
            throw ApiException.unprocessable("SELF_ADMINISTRATION",
                    "Administrators cannot change their own status or roles");
        }
    }

    private Specification<User> matching(UserFilter filter) {
        Specification<User> specification = Specifications.always();
        if (StringUtils.hasText(filter.search())) {
            specification = specification.and((root, query, builder) -> builder.or(
                    Specifications.containsIgnoreCase(builder, root.get("name"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("email"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("cifNumber"), filter.search())));
        }
        if (filter.role() != null) {
            RoleName role = filter.role();
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.join("roles").get("roleName"), role));
        }
        if (filter.enabled() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("enabled"), filter.enabled()));
        }
        return specification;
    }
}
