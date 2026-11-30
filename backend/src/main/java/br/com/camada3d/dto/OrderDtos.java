package br.com.camada3d.dto;

import br.com.camada3d.model.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class OrderDtos {

    private OrderDtos() {}

    public record OrderRequest(
        @NotNull Long clientId,
        @NotBlank @Size(min = 2, max = 140) String title,
        @Size(max = 2000) String description,
        @NotNull Material material,
        @NotBlank @Size(max = 60) String color,
        @NotNull @Min(1) @Max(10000) Integer quantity,
        @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal weightGrams,
        @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal estimatedHours,
        @NotNull @DecimalMin("0.00") @Digits(integer = 6, fraction = 2) BigDecimal unitPrice,
        @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal paidAmount,
        @NotNull LocalDate dueDate,
        @NotNull OrderStatus status,
        @Size(max = 300) String modelReference,
        @Size(max = 2000) String notes
    ) {}

    public record StatusRequest(@NotNull OrderStatus status) {}

    public record OrderResponse(
        Long id,
        ClientDtos.ClientResponse client,
        String title,
        String description,
        Material material,
        String color,
        Integer quantity,
        BigDecimal weightGrams,
        BigDecimal estimatedHours,
        BigDecimal unitPrice,
        BigDecimal total,
        BigDecimal paidAmount,
        BigDecimal remainingAmount,
        LocalDate dueDate,
        OrderStatus status,
        String modelReference,
        String notes,
        Instant createdAt,
        Instant updatedAt
    ) {
        public static OrderResponse from(PrintOrder order) {
            return new OrderResponse(
                order.getId(),
                ClientDtos.ClientResponse.from(order.getClient()),
                order.getTitle(),
                order.getDescription(),
                order.getMaterial(),
                order.getColor(),
                order.getQuantity(),
                order.getWeightGrams(),
                order.getEstimatedHours(),
                order.getUnitPrice(),
                order.getTotal(),
                order.getPaidAmount(),
                order.getTotal().subtract(order.getPaidAmount()),
                order.getDueDate(),
                order.getStatus(),
                order.getModelReference(),
                order.getNotes(),
                order.getCreatedAt(),
                order.getUpdatedAt()
            );
        }
    }
}
