package br.com.camada3d.dto;

import jakarta.validation.constraints.*;
import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @NotBlank @Email @Size(max = 180) String email,
        @NotBlank @Size(min = 8, max = 72) String password
    ) {}

    public record LoginRequest(
        @NotBlank @Email @Size(max = 180) String email,
        @NotBlank @Size(max = 72) String password
    ) {}

    public record UserResponse(Long id, String name, String email) {}

    public record AuthResponse(String token, Instant expiresAt, UserResponse user) {}
}
