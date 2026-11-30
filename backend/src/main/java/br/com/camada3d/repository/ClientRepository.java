package br.com.camada3d.repository;

import br.com.camada3d.model.Client;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {
    List<Client> findByOwnerIdOrderByNameAsc(Long ownerId);
    Optional<Client> findByIdAndOwnerId(Long id, Long ownerId);
    boolean existsByOwnerId(Long ownerId);
}
