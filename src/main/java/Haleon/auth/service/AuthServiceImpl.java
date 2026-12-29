package Haleon.auth.service;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.dto.LoginDto;
import Haleon.auth.dto.LoginResponse;
import Haleon.auth.dto.RegisterRequest;
import Haleon.auth.jwt.AccessToken;
import Haleon.auth.jwt.JwtService;
import Haleon.auth.role.RoleName;
import Haleon.auth.session.IssuedSession;
import Haleon.auth.session.SessionService;
import Haleon.auth.user.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final SessionService sessionService;
    private final LoginAttemptService loginAttemptService;
    private final AuditService auditService;
    private final UserAccountFactory userAccountFactory;
    private final UserRepository userRepository;
    private final TransactionTemplate transactionTemplate;

    @Override
    public AuthenticatedSession register(RegisterRequest request) {
        return transactionTemplate.execute(status -> {
            User user = userAccountFactory.create(new CreateUserRequest(request.name(), request.email(),
                    request.password(), request.phoneNumber(), request.dob(), request.address(),
                    Set.of(RoleName.ROLE_CUSTOMER)));
            auditService.record(AuditEvent.success(AuditAction.REGISTER, user.getId(), user.getEmail()));
            return toAuthenticatedSession(user, sessionService.start(user));
        });
    }

    @Override
    public AuthenticatedSession login(LoginDto loginDto) {
        String email = UserAccountFactory.normalizeEmail(loginDto.email());
        try {
            authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, loginDto.password()));
        } catch (AuthenticationException exception) {
            loginAttemptService.recordFailure(email);
            throw exception;
        }
        return transactionTemplate.execute(status -> {
            User user = userRepository.findByEmail(email).orElseThrow();
            loginAttemptService.recordSuccess(user);
            return toAuthenticatedSession(user, sessionService.start(user));
        });
    }

    @Override
    public AuthenticatedSession refresh(String refreshToken) {
        IssuedSession session = sessionService.refresh(refreshToken);
        return transactionTemplate.execute(status -> toAuthenticatedSession(
                userRepository.findByEmail(session.username()).orElseThrow(), session));
    }

    @Override
    public void logout(String refreshToken) {
        sessionService.end(refreshToken);
    }

    private AuthenticatedSession toAuthenticatedSession(User user, IssuedSession session) {
        String token = jwtService.generateToken(new AccessToken(user.getEmail(), session.sessionId()));
        LoginResponse response = new LoginResponse(token, "Bearer", jwtService.getExpirationSeconds(),
                UserResponse.from(user));
        return new AuthenticatedSession(response, session.refreshToken());
    }
}
