package br.com.camada3d.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.*;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI openAPI() {
        return new OpenAPI()
            .info(
                new Info()
                    .title("Camada 3D — API de encomendas")
                    .version("1.0")
                    .description(
                        "Crie uma conta em /auth/register ou entre em /auth/login. Copie o token retornado para o botão Authorize. Cada conta acessa seus próprios clientes e encomendas."
                    )
            )
            .components(
                new Components().addSecuritySchemes(
                    "bearerAuth",
                    new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                )
            );
    }
}
