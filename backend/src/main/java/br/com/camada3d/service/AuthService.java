package br.com.camada3d.service;

import br.com.camada3d.dto.AuthDtos.*;
import br.com.camada3d.exception.BusinessException;
import br.com.camada3d.model.AppUser;
import br.com.camada3d.repository.UserRepository;
import br.com.camada3d.security.JwtService;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (
            request.password().getBytes(StandardCharsets.UTF_8).length > 72
        ) throw new BusinessException(
            HttpStatus.BAD_REQUEST,
            "Essa senha ficou muito longa. Escolha uma senha menor."
        );
        String email = normalize(request.email());
        if (users.existsByEmail(email)) throw new BusinessException(
            HttpStatus.CONFLICT,
            "Este e-mail já está cadastrado."
        );
        AppUser user = users.save(
            new AppUser(request.name().trim(), email, encoder.encode(request.password()))
        );
        return response(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        AppUser user = users.findByEmail(normalize(request.email())).orElse(null);
        if (
            user == null || !encoder.matches(request.password(), user.getPasswordHash())
        ) throw new BusinessException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos.");
        return response(user);
    }

    @Transactional(readOnly = true)
    public UserResponse me(Long ownerId) {
        AppUser user = users
            .findById(ownerId)
            .orElseThrow(() -> new BusinessException(HttpStatus.UNAUTHORIZED, "Entre novamente."));
        return new UserResponse(user.getId(), user.getName(), user.getEmail());
    }

    private AuthResponse response(AppUser user) {
        var expiration = jwt.expiration();
        return new AuthResponse(
            jwt.createToken(user.getId(), expiration),
            expiration,
            new UserResponse(user.getId(), user.getName(), user.getEmail())
        );
    }

    private String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
