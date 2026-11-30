package br.com.camada3d.controller;

import br.com.camada3d.service.DemoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Exemplos")
@SecurityRequirement(name = "bearerAuth")
public class DemoController {

    private final DemoService service;

    public DemoController(DemoService service) {
        this.service = service;
    }

    @PostMapping("/api/demo")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(
        summary = "Carregar clientes e encomendas fictícios",
        description = "Opcional. Disponível apenas para contas sem dados; permite conhecer o painel e a fila de produção."
    )
    public void load(@AuthenticationPrincipal Long ownerId) {
        service.load(ownerId);
    }
}
