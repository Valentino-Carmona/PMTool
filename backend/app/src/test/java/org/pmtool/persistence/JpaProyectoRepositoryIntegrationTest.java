package org.pmtool.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.pmtool.config.DataSeeder;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.model.Actividad;
import org.pmtool.model.FinishToStart;
import org.pmtool.model.Proyecto;
import org.pmtool.persistence.repository.JpaProyectoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.InvalidDataAccessApiUsageException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class JpaProyectoRepositoryIntegrationTest {

  @Autowired private JpaProyectoRepository jpaRepo;
  @Autowired private GerentePortafolio gerentePortafolio;
  @Autowired private GerenteProyecto gerenteProyecto;

  @Test
  void persisteYRehidrataJerarquiaEdtYDependenciasConLeadLag() {
    assertThrows(InvalidDataAccessApiUsageException.class, () -> jpaRepo.save(null));

    Proyecto proyecto = new Proyecto("JPA Test", 200, 75000.0);
    Actividad f1 = proyecto.agregarActividad("Fase 1", 0);
    Actividad a1 = f1.agregarSubactividad("Diseño", 3);
    Actividad f2 = proyecto.agregarActividad("Fase 2", 0);
    Actividad a2 = f2.agregarSubactividad("Desarrollo", 5);
    // Dependencia cross-branch declarada antes de planificar
    a2.setDependencia(new FinishToStart(a1, 1));
    proyecto.planificarProyecto(LocalDate.of(2025, 10, 1));

    jpaRepo.save(proyecto);
    assertNotNull(proyecto.getNumero());
    assertTrue(proyecto.getCodigo().startsWith("PRY-"));

    Optional<Proyecto> recuperadoOpt = jpaRepo.findById(proyecto.getId());
    assertTrue(recuperadoOpt.isPresent());
    Proyecto recuperado = recuperadoOpt.get();
    assertEquals(proyecto.getCodigo(), recuperado.getCodigo());
    assertEquals(2, recuperado.getActividades().size());

    Actividad a2Rec = recuperado.buscarActividadPorEDT("2.1").orElseThrow();
    assertNotNull(a2Rec.getDependencia());
    assertEquals("1.1", a2Rec.getDependencia().getPredecesora().getNumeroEDT());
    assertEquals(1, a2Rec.getDependencia().getLeadLag());
    assertEquals(LocalDate.of(2025, 10, 6), a2Rec.getFechaInicioPlanificada());

    assertTrue(jpaRepo.findByNombre("JPA Test").isPresent());
    jpaRepo.delete(proyecto.getId());
    assertTrue(jpaRepo.findById(proyecto.getId()).isEmpty());
  }

  @Test
  void dataSeederCargaTresProyectosUnaSolaVez() {
    assertFalse(jpaRepo.existsAny());
    DataSeeder seeder = new DataSeeder(gerentePortafolio, gerenteProyecto);
    seeder.run(null);
    assertTrue(jpaRepo.existsAny());
    assertEquals(3, gerentePortafolio.getProyectos().size());
    // Segunda ejecución es idempotente
    seeder.run(null);
    assertEquals(3, gerentePortafolio.getProyectos().size());
  }
}
