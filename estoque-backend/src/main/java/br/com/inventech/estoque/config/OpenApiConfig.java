package br.com.inventech.estoque.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Título e descrição exibidos no Swagger. Para testar as rotas protegidas: faça o POST /auth/login,
 * copie o "token" e cole no botão "Authorize".
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI inventechOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Inventech — API de Controle de Estoque")
                        .description("API REST do sistema de estoque da DDA Metalúrgica (Projeto Aplicado III — UniSENAI)")
                        .version("0.1.0"))
                .components(new Components().addSecuritySchemes("token",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer")))
                .addSecurityItem(new SecurityRequirement().addList("token"));
    }
}
