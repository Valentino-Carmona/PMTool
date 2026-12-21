package org.pmtool.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.exception.ActividadNotFoundException;
import org.pmtool.exception.OperacionNoPermitidaException;
import org.pmtool.exception.ProyectoNotFoundException;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.mapper.ActividadMapper;
import org.pmtool.model.Proyecto;
import org.pmtool.repository.InMemoryProyectoRepository;
import org.pmtool.service.impl.ActividadServiceImpl;

class ActividadServiceImplTest {

  private ActividadServiceImpl service;
  private GerenteProyecto gerenteProyecto;
  private Proyecto proyecto;

  @BeforeEach
  void setUp() {
    InMemoryProyectoRepository repo = new InMemoryProyectoRepository();
    GerentePortafolio gerentePortafolio = new GerentePortafolio(repo);
    gerenteProyecto = new GerenteProyecto(repo);
    service = new ActividadServiceImpl(gerentePortafolio, gerenteProyecto, new ActividadMapper());
    proyecto = gerentePortafolio.crearProyecto("Proyecto Test", 100, 5000.0);
  }

  @Test
  void gestionaActividadesSubactividadesDependenciasYEstados() {
    UUID id = proyecto.getId();
    ActividadResponse a1 = service.crearActividad(id, new CrearActividadRequest("Fase 1", 0));
    assertEquals("1", a1.numeroEDT());

    ActividadResponse s1 =
        service.crearSubactividad(id, "1", new CrearActividadRequest("Sub 1", 3));
    ActividadResponse s2 =
        service.crearSubactividad(id, "1", new CrearActividadRequest("Sub 2", 2));
    assertEquals("1.1", s1.numeroEDT());
    assertEquals("1.2", s2.numeroEDT());

    ActividadResponse conDep =
        service.configurarDependencia(id, "1.2", new ConfigurarDependenciaRequest("1.1", 1));
    assertNotNull(conDep.dependencia());
    assertEquals("1.1", conDep.dependencia().predecesoraNumeroEdt());

    assertThrows(
        IllegalArgumentException.class,
        () -> service.configurarDependencia(id, "1.1", new ConfigurarDependenciaRequest("1.2", 0)));

    gerenteProyecto.planificarProyecto(proyecto, LocalDate.of(2025, 8, 1));
    assertEquals(
        LocalDate.of(2025, 8, 6), service.obtenerActividad(id, "1.2").fechaInicioPlanificada());

    assertThrows(OperacionNoPermitidaException.class, () -> service.activarActividad(id, "1.2"));

    assertEquals("EN_EJECUCION", service.activarActividad(id, "1.1").estado());
    assertEquals("COMPLETADA", service.finalizarActividad(id, "1.1").estado());
    assertThrows(
        OperacionNoPermitidaException.class,
        () -> service.crearSubactividad(id, "1.1", new CrearActividadRequest("X", 1)));
    assertThrows(
        OperacionNoPermitidaException.class,
        () -> service.configurarDependencia(id, "1.1", new ConfigurarDependenciaRequest("1.2", 0)));

    ActividadResponse sinDep = service.quitarDependencia(id, "1.2");
    assertNull(sinDep.dependencia());
    assertEquals(LocalDate.of(2025, 8, 1), sinDep.fechaInicioPlanificada());

    assertThrows(OperacionNoPermitidaException.class, () -> service.finalizarActividad(id, "1.2"));
    assertEquals("EN_EJECUCION", service.activarActividad(id, "1.2").estado());
    assertEquals("COMPLETADA", service.finalizarActividad(id, "1.2").estado());

    service.activarActividad(id, "1");
    service.finalizarActividad(id, "1");
    gerenteProyecto.finalizarProyecto(proyecto);

    assertThrows(
        OperacionNoPermitidaException.class,
        () -> service.crearActividad(id, new CrearActividadRequest("Tarde", 1)));
    assertThrows(ActividadNotFoundException.class, () -> service.obtenerActividad(id, "99"));
    assertThrows(
        ProyectoNotFoundException.class, () -> service.obtenerActividad(UUID.randomUUID(), "1"));
  }
}
