package br.com.camada3d.service;

import br.com.camada3d.dto.ClientDtos.*;
import br.com.camada3d.exception.BusinessException;
import br.com.camada3d.model.Client;
import br.com.camada3d.repository.*;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ClientService {

    private final ClientRepository clients;
    private final UserRepository users;
    private final OrderRepository orders;

    public ClientService(ClientRepository clients, UserRepository users, OrderRepository orders) {
        this.clients = clients;
        this.users = users;
        this.orders = orders;
    }

    @Transactional(readOnly = true)
    public List<ClientResponse> list(Long ownerId, String search) {
        String query = search == null ? "" : search.strip().toLowerCase(Locale.ROOT);
        return clients
            .findByOwnerIdOrderByNameAsc(ownerId)
            .stream()
            .filter(c ->
                (c.getName() + " " + c.getEmail() + " " + c.getPhone())
                    .toLowerCase(Locale.ROOT)
                    .contains(query)
            )
            .map(ClientResponse::from)
            .toList();
    }

    public ClientResponse save(Long ownerId, Long id, ClientRequest request) {
        Client client = id == null ? new Client() : find(ownerId, id);
        if (id == null) client.setOwner(users.getReferenceById(ownerId));
        client.setName(request.name().strip());
        client.setEmail(clean(request.email()));
        client.setPhone(clean(request.phone()));
        client.setNotes(clean(request.notes()));
        return ClientResponse.from(clients.save(client));
    }

    public void delete(Long ownerId, Long id) {
        Client client = find(ownerId, id);
        if (orders.existsByClientId(id)) throw new BusinessException(
            HttpStatus.CONFLICT,
            "Este cliente possui encomendas. Exclua as encomendas vinculadas antes de remover o cliente."
        );
        clients.delete(client);
    }

    @Transactional(readOnly = true)
    public Client find(Long ownerId, Long id) {
        return clients
            .findByIdAndOwnerId(id, ownerId)
            .orElseThrow(() ->
                new BusinessException(HttpStatus.NOT_FOUND, "Cliente não encontrado.")
            );
    }

    static String clean(String text) {
        return text == null ? "" : text.strip();
    }
}
