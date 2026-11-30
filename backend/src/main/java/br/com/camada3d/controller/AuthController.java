package br.com.camada3d.controller;

import br.com.camada3d.dto.AuthDtos.*;
import br.com.camada3d.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Autenticação", description = "Cadastro, login e identificação da conta")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Criar uma conta e receber seu token JWT")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return service.register(request);
    }

    @PostMapping("/auth/login")
    @Operation(summary = "Autenticar com e-mail e senha")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return service.login(request);
    }

    @GetMapping("/api/me")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Consultar os dados da conta autenticada")
    public UserResponse me(@AuthenticationPrincipal Long ownerId) {
        return service.me(ownerId);
    }
}
