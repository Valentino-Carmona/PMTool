package org.pmtool.config;

import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.repository.ProyectoRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DomainConfig {

  @Bean
  public GerentePortafolio gerentePortafolio(ProyectoRepository proyectoRepository) {
    return new GerentePortafolio(proyectoRepository);
  }

  @Bean
  public GerenteProyecto gerenteProyecto(ProyectoRepository proyectoRepository) {
    return new GerenteProyecto(proyectoRepository);
  }
}
