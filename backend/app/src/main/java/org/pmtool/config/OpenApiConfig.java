package org.pmtool.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

  @Bean
  public OpenAPI pmtoolOpenApi() {
    return new OpenAPI()
        .info(
            new Info()
                .title("PMTool API")
                .version("1.0.0")
                .description(
                    "API REST para gestión de portafolios, proyectos, estructura EDT y "
                        + "dependencias Finish-to-Start con lead/lag."));
  }
}
