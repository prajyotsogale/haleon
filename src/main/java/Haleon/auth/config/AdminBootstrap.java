package Haleon.auth.config;

import Haleon.auth.role.RoleName;
import Haleon.auth.user.CreateUserRequest;
import Haleon.auth.user.UserAccountFactory;
import Haleon.auth.user.UserRepository;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.util.Set;

@Slf4j
@Component
@RequiredArgsConstructor
public class AdminBootstrap implements ApplicationRunner {

    private final AdminBootstrapProperties properties;
    private final UserRepository userRepository;
    private final UserAccountFactory userAccountFactory;
    private final Validator validator;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!StringUtils.hasText(properties.email()) || userRepository.existsByRolesRoleName(RoleName.ROLE_ADMIN)) {
            return;
        }
        CreateUserRequest request = new CreateUserRequest("Administrator", properties.email(), properties.password(),
                "0000000000", LocalDate.EPOCH, null, Set.of(RoleName.ROLE_ADMIN));
        var violations = validator.validate(request);
        if (!violations.isEmpty()) {
            throw new ConstraintViolationException("Invalid bootstrap administrator", violations);
        }
        userAccountFactory.create(request);
        log.info("Created the initial administrator");
    }
}
