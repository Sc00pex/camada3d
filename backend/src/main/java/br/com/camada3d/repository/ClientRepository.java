package br.com.camada3d.repository;

import br.com.camada3d.model.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ClientRepository extends JpaRepository<Client, Long> {
    List<Client> findByOwnerIdOrderByNameAsc(Long ownerId);
    Optional<Client> findByIdAndOwnerId(Long id, Long ownerId);
    boolean existsByOwnerId(Long ownerId);
}
