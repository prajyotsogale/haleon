package Haleon.auth.service;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.user.User;
import Haleon.auth.user.UserAccountFactory;
import Haleon.auth.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LoginAttemptService {

    private static final int EMAIL_COLUMN_LENGTH = 255;

    private final UserRepository userRepository;
    private final AuditService auditService;
    private final LockoutProperties lockoutProperties;

    @Transactional
    public void recordFailure(String submittedEmail) {
        String email = UserAccountFactory.normalizeEmail(submittedEmail);
        Optional<User> user = userRepository.findByEmailForUpdate(email);
        user.ifPresent(this::countFailure);
        String auditedEmail = email.substring(0, Math.min(email.length(), EMAIL_COLUMN_LENGTH));
        auditService.record(AuditEvent.failure(AuditAction.LOGIN, user.map(User::getId).orElse(null), auditedEmail));
    }

    @Transactional
    public void recordSuccess(User user) {
        user.setFailedLoginAttempts(0);
        user.setLockedUntil(null);
        auditService.record(AuditEvent.success(AuditAction.LOGIN, user.getId(), user.getEmail()));
    }

    private void countFailure(User user) {
        Instant now = Instant.now();
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(now)) {
            return;
        }
        user.setFailedLoginAttempts(user.getFailedLoginAttempts() + 1);
        if (user.getFailedLoginAttempts() >= lockoutProperties.maxAttempts()) {
            user.setLockedUntil(now.plus(lockoutProperties.duration()));
            user.setFailedLoginAttempts(0);
        }
    }
}
