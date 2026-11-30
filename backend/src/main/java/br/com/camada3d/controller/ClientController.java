package br.com.camada3d.controller;

import br.com.camada3d.dto.ClientDtos.*;
import br.com.camada3d.service.ClientService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/clients")
@Tag(name = "Clientes", description = "Clientes e contatos da loja")
@SecurityRequirement(name = "bearerAuth")
public class ClientController {

    private final ClientService service;

    public ClientController(ClientService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Listar clientes, com busca opcional por nome, e-mail ou telefone")
    public List<ClientResponse> list(
        @AuthenticationPrincipal Long ownerId,
        @RequestParam(required = false) String search
    ) {
        return service.list(ownerId, search);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar um cliente")
    public ClientResponse get(@AuthenticationPrincipal Long ownerId, @PathVariable Long id) {
        return ClientResponse.from(service.find(ownerId, id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Cadastrar um cliente")
    public ClientResponse create(
        @AuthenticationPrincipal Long ownerId,
        @Valid @RequestBody ClientRequest request
    ) {
        return service.save(ownerId, null, request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Atualizar os dados de um cliente")
    public ClientResponse update(
        @AuthenticationPrincipal Long ownerId,
        @PathVariable Long id,
        @Valid @RequestBody ClientRequest request
    ) {
        return service.save(ownerId, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(
        summary = "Excluir um cliente sem encomendas vinculadas",
        description = "Retorna 409 se houver encomendas vinculadas ao cliente."
    )
    public void delete(@AuthenticationPrincipal Long ownerId, @PathVariable Long id) {
        service.delete(ownerId, id);
    }
}
