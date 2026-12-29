package Haleon.auth.service;

import Haleon.auth.dto.LoginDto;
import Haleon.auth.dto.RegisterRequest;

public interface AuthService {
    AuthenticatedSession register(RegisterRequest request);
    AuthenticatedSession login(LoginDto loginDto);
    AuthenticatedSession refresh(String refreshToken);
    void logout(String refreshToken);
}
