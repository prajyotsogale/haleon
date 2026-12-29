package Haleon.auth.controller;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditLogRepository;
import Haleon.audit.AuditOutcome;
import Haleon.auth.jwt.JwtProperties;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.User;
import Haleon.support.IntegrationTest;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AuthenticationSecurityTest extends IntegrationTest {

    @Autowired
    private JwtProperties jwtProperties;
    @Autowired
    private AuditLogRepository auditLogRepository;

    @Test
    void login_validCredentials_returnsJwtAndProtectedCookie() throws Exception {
        User user = createCustomer();

        login(user.getEmail(), PASSWORD)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(300))
                .andExpect(jsonPath("$.user.email").value(user.getEmail()))
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(cookie().httpOnly(AuthController.REFRESH_COOKIE, true))
                .andExpect(cookie().secure(AuthController.REFRESH_COOKIE, true))
                .andExpect(cookie().sameSite(AuthController.REFRESH_COOKIE, "Strict"));
    }

    @Test
    void login_emailIsCaseInsensitive() throws Exception {
        login(createCustomer().getEmail().toUpperCase(), PASSWORD).andExpect(status().isOk());
    }

    @Test
    void login_invalidPassword_returns401AndIsAudited() throws Exception {
        User user = createCustomer();

        login(user.getEmail(), "wrong-password-1").andExpect(status().isUnauthorized());

        assertThat(auditLogRepository.findByActorIdAndAction(user.getId(), AuditAction.LOGIN, Pageable.unpaged()))
                .singleElement()
                .satisfies(log -> assertThat(log.getOutcome()).isEqualTo(AuditOutcome.FAILURE));
    }

    @Test
    void login_nonexistentUser_returnsSameErrorAsWrongPassword() throws Exception {
        JsonNode unknown = json(login("nobody@test.example", PASSWORD)
                .andExpect(status().isUnauthorized()).andReturn());
        JsonNode wrong = json(login(createCustomer().getEmail(), "wrong-password-1")
                .andExpect(status().isUnauthorized()).andReturn());

        assertThat(unknown.get("message")).isEqualTo(wrong.get("message"));
        assertThat(unknown.get("code")).isEqualTo(wrong.get("code"));
    }

    @Test
    void login_disabledUser_returns401() throws Exception {
        User user = createCustomer();
        disable(user);

        login(user.getEmail(), PASSWORD).andExpect(status().isUnauthorized());
    }

    @Test
    void login_emptyBody_returns401() throws Exception {
        mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_repeatedFailures_lockTheAccount() throws Exception {
        User user = createCustomer();
        for (int attempt = 0; attempt < 5; attempt++) {
            login(user.getEmail(), "wrong-password-1").andExpect(status().isUnauthorized());
        }

        login(user.getEmail(), PASSWORD).andExpect(status().isUnauthorized());
    }

    @Test
    void register_createsCustomerAndSignsIn() throws Exception {
        String email = UUID.randomUUID() + "@test.example";

        MvcResult result = register(email, PASSWORD)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.roles[0]").value("ROLE_CUSTOMER"))
                .andExpect(jsonPath("$.user.cifNumber", containsString("CIF")))
                .andReturn();

        getAs(json(result).get("token").asString(), "/users/me")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
        assertThat(userRepository.findByEmail(email).orElseThrow().getPassword()).startsWith("$2");
    }

    @Test
    void register_duplicateEmail_returns409() throws Exception {
        register(createCustomer().getEmail(), PASSWORD)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_IN_USE"));
    }

    @Test
    void register_weakPassword_reportsTheField() throws Exception {
        register(UUID.randomUUID() + "@test.example", "short")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors[0].field").value("password"));
    }

    @Test
    void refresh_rotatesTheToken() throws Exception {
        Cookie original = refreshCookie(login(createCustomer().getEmail(), PASSWORD));

        Cookie rotated = refreshCookie(refresh(original).andExpect(status().isOk()));

        assertThat(rotated.getValue()).isNotEqualTo(original.getValue());
        refresh(rotated).andExpect(status().isOk());
    }

    @Test
    void refresh_replayedToken_revokesTheWholeSession() throws Exception {
        Cookie stolen = refreshCookie(login(createCustomer().getEmail(), PASSWORD));
        Cookie current = refreshCookie(refresh(stolen).andExpect(status().isOk()));

        refresh(stolen).andExpect(status().isUnauthorized());

        refresh(current).andExpect(status().isUnauthorized());
    }

    @Test
    void refresh_withoutClientHeader_isRejected() throws Exception {
        Cookie cookie = refreshCookie(login(createCustomer().getEmail(), PASSWORD));

        mockMvc.perform(post("/auth/refresh").cookie(cookie)).andExpect(status().isBadRequest());
    }

    @Test
    void refresh_withoutCookie_returns401() throws Exception {
        mockMvc.perform(post("/auth/refresh").header(AuthController.CLIENT_HEADER, "web"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logout_revokesAccessAndRefreshTokens() throws Exception {
        MvcResult session = login(createCustomer().getEmail(), PASSWORD).andReturn();
        Cookie cookie = session.getResponse().getCookie(AuthController.REFRESH_COOKIE);
        String token = json(session).get("token").asString();
        getAs(token, "/users/me").andExpect(status().isOk());

        mockMvc.perform(post("/auth/logout").cookie(cookie).header(AuthController.CLIENT_HEADER, "web"))
                .andExpect(status().isNoContent())
                .andExpect(cookie().maxAge(AuthController.REFRESH_COOKIE, 0));

        getAs(token, "/users/me").andExpect(status().isUnauthorized());
        refresh(cookie).andExpect(status().isUnauthorized());
    }

    @Test
    void changePassword_endsExistingSessions() throws Exception {
        User user = createCustomer();
        String token = login(user);

        performAs(token, withBody(put("/users/me/password"),
                Map.of("currentPassword", PASSWORD, "newPassword", "another-password-2")))
                .andExpect(status().isNoContent());

        getAs(token, "/users/me").andExpect(status().isUnauthorized());
        login(user.getEmail(), PASSWORD).andExpect(status().isUnauthorized());
        login(user.getEmail(), "another-password-2").andExpect(status().isOk());
    }

    @Test
    void changePassword_wrongCurrentPassword_returns422() throws Exception {
        performAs(login(createCustomer()), withBody(put("/users/me/password"),
                Map.of("currentPassword", "wrong-password-1", "newPassword", "another-password-2")))
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void jwt_disabledUserToken_returns401() throws Exception {
        User employee = createUser(RoleName.ROLE_EMPLOYEE);
        String token = login(employee);
        getAs(token, "/users").andExpect(status().isOk());

        disable(employee);

        getAs(token, "/users").andExpect(status().isUnauthorized());
    }

    @Test
    void jwt_missingToken_returns401WithErrorBody() throws Exception {
        mockMvc.perform(get("/users"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.message").isNotEmpty())
                .andExpect(jsonPath("$.path").value("/users"));
    }

    @Test
    void jwt_malformedOrEmptyToken_returns401() throws Exception {
        getAs("not.a.valid.jwt", "/users").andExpect(status().isUnauthorized());
        getAs("", "/users").andExpect(status().isUnauthorized());
    }

    @Test
    void jwt_tamperedToken_returns401() throws Exception {
        String token = login(createUser(RoleName.ROLE_ADMIN));

        getAs(token.substring(0, token.length() - 4) + "XXXX", "/users").andExpect(status().isUnauthorized());
    }

    @Test
    void jwt_nonBearerAuthorizationHeader_returns401() throws Exception {
        mockMvc.perform(get("/users").header(HttpHeaders.AUTHORIZATION, "Basic dXNlcjpwYXNz"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void jwt_expiredToken_returns401() throws Exception {
        String expired = Jwts.builder()
                .subject(createUser(RoleName.ROLE_ADMIN).getEmail())
                .claim("sid", UUID.randomUUID().toString())
                .expiration(new Date(System.currentTimeMillis() - 30_000))
                .signWith(Keys.hmacShaKeyFor(jwtProperties.secret().getBytes(StandardCharsets.UTF_8)))
                .compact();

        getAs(expired, "/users").andExpect(status().isUnauthorized());
    }

    private void disable(User user) {
        transactionTemplate.executeWithoutResult(status ->
                userRepository.findById(user.getId()).orElseThrow().setEnabled(false));
    }

    private ResultActions register(String email, String password) throws Exception {
        return mockMvc.perform(withBody(post("/auth/register"), Map.of("name", "New Customer", "email", email,
                "password", password, "phoneNumber", "9000000000", "dob", "1995-04-12")));
    }

    private ResultActions refresh(Cookie cookie) throws Exception {
        return mockMvc.perform(post("/auth/refresh").cookie(cookie).header(AuthController.CLIENT_HEADER, "web"));
    }

    private Cookie refreshCookie(ResultActions result) {
        return result.andReturn().getResponse().getCookie(AuthController.REFRESH_COOKIE);
    }
}
