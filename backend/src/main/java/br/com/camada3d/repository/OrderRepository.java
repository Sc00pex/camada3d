package br.com.camada3d.repository;

import br.com.camada3d.model.PrintOrder;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<PrintOrder, Long> {
    @EntityGraph(attributePaths = "client")
    List<PrintOrder> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @EntityGraph(attributePaths = "client")
    Optional<PrintOrder> findByIdAndOwnerId(Long id, Long ownerId);

    boolean existsByClientId(Long clientId);
    boolean existsByOwnerId(Long ownerId);
}
