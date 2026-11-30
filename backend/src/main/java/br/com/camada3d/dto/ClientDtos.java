package br.com.camada3d.dto;

import br.com.camada3d.model.Client;
import jakarta.validation.constraints.*;

public final class ClientDtos {

    private ClientDtos() {}

    public record ClientRequest(
        @NotBlank @Size(min = 2, max = 120) String name,
        @Email @Size(max = 180) String email,
        @Size(max = 30) String phone,
        @Size(max = 1000) String notes
    ) {}

    public record ClientResponse(Long id, String name, String email, String phone, String notes) {
        public static ClientResponse from(Client client) {
            return new ClientResponse(
                client.getId(),
                client.getName(),
                client.getEmail(),
                client.getPhone(),
                client.getNotes()
            );
        }
    }
}
