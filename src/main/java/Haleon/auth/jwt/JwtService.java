package Haleon.auth.jwt;

public interface JwtService {
    String generateToken(AccessToken accessToken);
    AccessToken parse(String token);
    long getExpirationSeconds();
}
