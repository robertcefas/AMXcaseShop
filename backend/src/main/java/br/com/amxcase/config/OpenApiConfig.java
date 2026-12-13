package br.com.amxcase.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI amxCaseOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("AMXcaseShop API")
                        .description("API para venda de capas, celulares, assistência técnica e acompanhamento de estoque.")
                        .version("0.1.0"));
    }
}
