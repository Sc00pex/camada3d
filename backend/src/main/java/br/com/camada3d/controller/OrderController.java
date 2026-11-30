package br.com.camada3d.controller;

import br.com.camada3d.dto.OrderDtos.*;
import br.com.camada3d.model.OrderStatus;
import br.com.camada3d.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Encomendas", description = "Pedidos de impressão 3D e acompanhamento da produção")
@SecurityRequirement(name = "bearerAuth")
public class OrderController {

    private final OrderService service;

    public OrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(
        summary = "Listar encomendas",
        description = "Permite filtrar por texto, status e cliente. Retorna apenas os dados da conta autenticada."
    )
    public List<OrderResponse> list(
        @AuthenticationPrincipal Long ownerId,
        @RequestParam(required = false) String search,
        @RequestParam(required = false) OrderStatus status,
        @RequestParam(required = false) Long clientId
    ) {
        return service.list(ownerId, search, status, clientId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Consultar os detalhes de uma encomenda")
    public OrderResponse get(@AuthenticationPrincipal Long ownerId, @PathVariable Long id) {
        return service.get(ownerId, id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Criar uma encomenda vinculada a um cliente")
    public OrderResponse create(
        @AuthenticationPrincipal Long ownerId,
        @Valid @RequestBody OrderRequest request
    ) {
        return service.save(ownerId, null, request);
    }

    @PutMapping("/{id}")
    @Operation(
        summary = "Atualizar uma encomenda",
        description = "O valor recebido deve ser menor ou igual ao total, calculado como quantidade × valor unitário."
    )
    public OrderResponse update(
        @AuthenticationPrincipal Long ownerId,
        @PathVariable Long id,
        @Valid @RequestBody OrderRequest request
    ) {
        return service.save(ownerId, id, request);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Alterar a etapa de produção de uma encomenda")
    public OrderResponse status(
        @AuthenticationPrincipal Long ownerId,
        @PathVariable Long id,
        @Valid @RequestBody StatusRequest request
    ) {
        return service.updateStatus(ownerId, id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Excluir uma encomenda")
    public void delete(@AuthenticationPrincipal Long ownerId, @PathVariable Long id) {
        service.delete(ownerId, id);
    }
}
