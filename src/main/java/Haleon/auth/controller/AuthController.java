package Haleon.auth.controller;

import Haleon.auth.dto.LoginDto;
import Haleon.auth.dto.LoginResponse;
import Haleon.auth.dto.RegisterRequest;
import Haleon.auth.service.AuthService;
import Haleon.auth.service.AuthenticatedSession;
import Haleon.auth.session.RefreshTokenProperties;
import Haleon.common.ApiException;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@SecurityRequirements
public class AuthController {

    public static final String REFRESH_COOKIE = "haleon_refresh";

    /**
     * Endpoints that read the refresh cookie require this header. Browsers only send a custom header
     * cross-origin after a CORS preflight, so another site cannot forge the request.
     */
    public static final String CLIENT_HEADER = "X-Haleon-Client";

    private final AuthService authService;
    private final RefreshTokenProperties refreshTokenProperties;

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterRequest request) {
        return withRefreshCookie(HttpStatus.CREATED, authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginDto loginDto) {
        return withRefreshCookie(HttpStatus.OK, authService.login(loginDto));
    }

    @PostMapping("/refresh")
    public ResponseEntity<LoginResponse> refresh(
            @RequestHeader(CLIENT_HEADER) String client,
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken
    ) {
        if (refreshToken == null) {
            throw ApiException.unauthorized("NO_SESSION", "No active session");
        }
        return withRefreshCookie(HttpStatus.OK, authService.refresh(refreshToken));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @RequestHeader(CLIENT_HEADER) String client,
            @CookieValue(name = REFRESH_COOKIE, required = false) String refreshToken
    ) {
        if (refreshToken != null) {
            authService.logout(refreshToken);
        }
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, refreshCookie("", Duration.ZERO))
                .build();
    }

    private ResponseEntity<LoginResponse> withRefreshCookie(HttpStatus status, AuthenticatedSession session) {
        return ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE,
                        refreshCookie(session.refreshToken(), refreshTokenProperties.validity()))
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .body(session.response());
    }

    private String refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(REFRESH_COOKIE, value)
                .httpOnly(true)
                .secure(refreshTokenProperties.cookieSecure())
                .sameSite("Strict")
                .path(refreshTokenProperties.cookiePath())
                .maxAge(maxAge)
                .build()
                .toString();
    }
}
