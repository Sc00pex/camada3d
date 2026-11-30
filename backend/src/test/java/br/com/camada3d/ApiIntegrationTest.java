package br.com.camada3d;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.camada3d.repository.UserRepository;
import br.com.camada3d.security.JwtService;
import java.net.URI;
import java.net.http.*;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(
    webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {
        "spring.datasource.url=jdbc:h2:mem:camada3d_test;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "logging.level.root=WARN",
        "logging.level.org.springframework=WARN",
        "logging.level.org.hibernate=WARN",
    }
)
class ApiIntegrationTest {

    @LocalServerPort
    int port;

    @Autowired
    UserRepository users;

    @Autowired
    JwtService jwt;

    final HttpClient http = HttpClient.newBuilder()
        .followRedirects(HttpClient.Redirect.NORMAL)
        .build();
    final JsonMapper json = JsonMapper.builder().build();

    record Reply(int status, JsonNode body) {}

    Reply call(String method, String path, String token, Object body) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path));
        if (token != null) builder.header("Authorization", "Bearer " + token);
        builder.header("Content-Type", "application/json");
        builder.method(
            method,
            body == null
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body))
        );
        var response = http.send(builder.build(), HttpResponse.BodyHandlers.ofString());
        return new Reply(
            response.statusCode(),
            response.body().isBlank() ? json.createObjectNode() : json.readTree(response.body())
        );
    }

    Reply register() throws Exception {
        var response = call(
            "POST",
            "/auth/register",
            null,
            Map.of(
                "name",
                "Loja Teste",
                "email",
                UUID.randomUUID() + "@example.com",
                "password",
                "senha12345"
            )
        );
        assertThat(response.status).isEqualTo(201);
        return response;
    }

    String token(Reply reply) {
        return reply.body.path("token").asText();
    }

    long client(String token) throws Exception {
        var response = call(
            "POST",
            "/api/clients",
            token,
            Map.of(
                "name",
                "Cliente Teste",
                "email",
                "cliente@example.com",
                "phone",
                "35999999999",
                "notes",
                "Peças personalizadas"
            )
        );
        assertThat(response.status).isEqualTo(201);
        return response.body.path("id").asLong();
    }

    Map<String, Object> order(long clientId) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("clientId", clientId);
        body.put("title", "Vaso de teste");
        body.put("description", "Peça de 15 cm");
        body.put("material", "PLA");
        body.put("color", "Terracota");
        body.put("quantity", 2);
        body.put("weightGrams", 150);
        body.put("estimatedHours", 4.5);
        body.put("unitPrice", 49.90);
        body.put("paidAmount", 20);
        body.put("dueDate", "2026-12-04");
        body.put("status", "ORCAMENTO");
        body.put("modelReference", "vaso.stl");
        body.put("notes", "Camada de 0,2 mm");
        return body;
    }

    @Test
    void completeCrudAndFinancialCalculation() throws Exception {
        String token = token(register());
        long clientId = client(token);
        var created = call("POST", "/api/orders", token, order(clientId));
        assertThat(created.status).isEqualTo(201);
        assertThat(created.body.path("total").decimalValue()).isEqualByComparingTo("99.80");
        assertThat(created.body.path("remainingAmount").decimalValue()).isEqualByComparingTo(
            "79.80"
        );
        long id = created.body.path("id").asLong();
        assertThat(
            call("GET", "/api/orders/" + id, token, null)
                .body.path("client")
                .path("id")
                .asLong()
        ).isEqualTo(clientId);
        var update = order(clientId);
        update.put("title", "Vaso atualizado");
        update.put("quantity", 3);
        assertThat(
            call("PUT", "/api/orders/" + id, token, update)
                .body.path("total")
                .decimalValue()
        ).isEqualByComparingTo("149.70");
        assertThat(
            call("PATCH", "/api/orders/" + id + "/status", token, Map.of("status", "EM_PRODUCAO"))
                .body.path("status")
                .asText()
        ).isEqualTo("EM_PRODUCAO");
        assertThat(
            call(
                "GET",
                "/api/orders?search=atualizado&status=EM_PRODUCAO&clientId=" + clientId,
                token,
                null
            ).body.size()
        ).isEqualTo(1);
        assertThat(call("GET", "/api/orders?status=ENTREGUE", token, null).body.size()).isZero();
        assertThat(call("DELETE", "/api/clients/" + clientId, token, null).status).isEqualTo(409);
        assertThat(call("DELETE", "/api/orders/" + id, token, null).status).isEqualTo(204);
        assertThat(call("GET", "/api/orders/" + id, token, null).status).isEqualTo(404);
        assertThat(
            call(
                "PUT",
                "/api/clients/" + clientId,
                token,
                Map.of("name", "Cliente atualizado", "email", "novo@example.com")
            ).status
        ).isEqualTo(200);
        assertThat(call("DELETE", "/api/clients/" + clientId, token, null).status).isEqualTo(204);
    }

    @Test
    void accountsCannotAccessEachOthersData() throws Exception {
        String first = token(register()),
            second = token(register());
        long clientId = client(first);
        long id = call("POST", "/api/orders", first, order(clientId)).body.path("id").asLong();
        for (String method : List.of("GET", "PUT", "DELETE")) {
            assertThat(
                call(
                    method,
                    "/api/orders/" + id,
                    second,
                    method.equals("PUT") ? order(clientId) : null
                ).status
            ).isEqualTo(404);
        }
        assertThat(call("GET", "/api/clients/" + clientId, second, null).status).isEqualTo(404);
        assertThat(call("DELETE", "/api/clients/" + clientId, second, null).status).isEqualTo(404);
        assertThat(call("POST", "/api/orders", second, order(clientId)).status).isEqualTo(404);
        assertThat(call("GET", "/api/orders", second, null).body.size()).isZero();
        assertThat(call("GET", "/api/clients", second, null).body.size()).isZero();
    }

    @Test
    void credentialsAndJwtAreValidated() throws Exception {
        var registration = register();
        String token = token(registration);
        String email = registration.body.path("user").path("email").asText();
        assertThat(users.findByEmail(email).orElseThrow().getPasswordHash())
            .startsWith("$2")
            .isNotEqualTo("senha12345");
        assertThat(
            call(
                "POST",
                "/auth/login",
                null,
                Map.of("email", email.toUpperCase(Locale.ROOT), "password", "senha12345")
            ).status
        ).isEqualTo(200);
        assertThat(
            call(
                "POST",
                "/auth/login",
                null,
                Map.of("email", email, "password", "errada123")
            ).status
        ).isEqualTo(401);
        assertThat(
            call(
                "POST",
                "/auth/register",
                null,
                Map.of("name", "Duplicado", "email", email, "password", "senha12345")
            ).status
        ).isEqualTo(409);
        assertThat(call("GET", "/api/orders", null, null).status).isEqualTo(401);
        assertThat(call("GET", "/api/clients", "token-invalido", null).status).isEqualTo(401);
        String expired = jwt.createToken(
            registration.body.path("user").path("id").asLong(),
            Instant.now().minusSeconds(60)
        );
        assertThat(call("GET", "/api/orders", expired, null).status).isEqualTo(401);
        assertThat(call("GET", "/api/me", token, null).body.path("email").asText()).isEqualTo(
            email
        );
    }

    @Test
    void invalidOrderDataIsRejected() throws Exception {
        String token = token(register());
        long clientId = client(token);
        var invalid = order(clientId);
        invalid.put("quantity", 0);
        assertThat(call("POST", "/api/orders", token, invalid).status).isEqualTo(400);
        invalid = order(clientId);
        invalid.put("paidAmount", 1000);
        assertThat(call("POST", "/api/orders", token, invalid).status).isEqualTo(400);
        invalid = order(clientId);
        invalid.put("material", "MATERIAL_INVALIDO");
        assertThat(call("POST", "/api/orders", token, invalid).status).isEqualTo(400);
        invalid = order(clientId);
        invalid.put("unitPrice", -1);
        assertThat(call("POST", "/api/orders", token, invalid).status).isEqualTo(400);
        assertThat(
            call(
                "POST",
                "/api/clients",
                token,
                Map.of("name", "", "email", "email-invalido")
            ).status
        ).isEqualTo(400);
        assertThat(call("GET", "/api/orders", token, null).body.size()).isZero();
    }

    @Test
    void demoDataIsOptionalAndCannotBeDuplicated() throws Exception {
        String token = token(register());
        assertThat(call("GET", "/api/orders", token, null).body.size()).isZero();
        assertThat(call("POST", "/api/demo", token, null).status).isEqualTo(201);
        assertThat(call("GET", "/api/orders", token, null).body.size()).isEqualTo(6);
        assertThat(call("GET", "/api/clients", token, null).body.size()).isEqualTo(4);
        assertThat(call("POST", "/api/demo", token, null).status).isEqualTo(409);
    }

    @Test
    void swaggerDocumentsAuthenticationAndProtectedCrud() throws Exception {
        var docs = call("GET", "/v3/api-docs", null, null);
        assertThat(docs.status).isEqualTo(200);
        assertThat(docs.body.path("paths").has("/auth/login")).isTrue();
        assertThat(docs.body.path("paths").has("/auth/register")).isTrue();
        assertThat(
            docs.body.path("paths").path("/api/orders").path("post").path("security").isEmpty()
        ).isFalse();
        assertThat(docs.body.path("components").path("securitySchemes").has("bearerAuth")).isTrue();
    }
}
