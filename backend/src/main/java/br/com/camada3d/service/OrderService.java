package br.com.camada3d.service;

import br.com.camada3d.dto.OrderDtos.*;
import br.com.camada3d.exception.BusinessException;
import br.com.camada3d.model.*;
import br.com.camada3d.repository.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orders;
    private final UserRepository users;
    private final ClientService clients;

    public OrderService(OrderRepository orders, UserRepository users, ClientService clients) {
        this.orders = orders;
        this.users = users;
        this.clients = clients;
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> list(
        Long ownerId,
        String search,
        OrderStatus status,
        Long clientId
    ) {
        String query = search == null ? "" : search.strip().toLowerCase(Locale.ROOT);
        return orders
            .findByOwnerIdOrderByCreatedAtDesc(ownerId)
            .stream()
            .filter(o -> status == null || o.getStatus() == status)
            .filter(o -> clientId == null || o.getClient().getId().equals(clientId))
            .filter(o ->
                (o.getTitle() + " " + o.getClient().getName() + " " + o.getId())
                    .toLowerCase(Locale.ROOT)
                    .contains(query)
            )
            .map(OrderResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse get(Long ownerId, Long id) {
        return OrderResponse.from(find(ownerId, id));
    }

    public OrderResponse save(Long ownerId, Long id, OrderRequest request) {
        BigDecimal total = request.unitPrice().multiply(BigDecimal.valueOf(request.quantity()));
        if (request.paidAmount().compareTo(total) > 0) throw new BusinessException(
            HttpStatus.BAD_REQUEST,
            "O valor recebido não pode ser maior que o total da encomenda."
        );
        PrintOrder order = id == null ? new PrintOrder() : find(ownerId, id);
        if (id == null) order.setOwner(users.getReferenceById(ownerId));
        order.setClient(clients.find(ownerId, request.clientId()));
        order.setTitle(request.title().strip());
        order.setDescription(ClientService.clean(request.description()));
        order.setMaterial(request.material());
        order.setColor(request.color().strip());
        order.setQuantity(request.quantity());
        order.setWeightGrams(request.weightGrams());
        order.setEstimatedHours(request.estimatedHours());
        order.setUnitPrice(request.unitPrice());
        order.setPaidAmount(request.paidAmount());
        order.setDueDate(request.dueDate());
        order.setStatus(request.status());
        order.setModelReference(ClientService.clean(request.modelReference()));
        order.setNotes(ClientService.clean(request.notes()));
        return OrderResponse.from(orders.saveAndFlush(order));
    }

    public OrderResponse updateStatus(Long ownerId, Long id, OrderStatus status) {
        PrintOrder order = find(ownerId, id);
        order.setStatus(status);
        return OrderResponse.from(orders.saveAndFlush(order));
    }

    public void delete(Long ownerId, Long id) {
        orders.delete(find(ownerId, id));
    }

    private PrintOrder find(Long ownerId, Long id) {
        return orders
            .findByIdAndOwnerId(id, ownerId)
            .orElseThrow(() ->
                new BusinessException(HttpStatus.NOT_FOUND, "Encomenda não encontrada.")
            );
    }
}
