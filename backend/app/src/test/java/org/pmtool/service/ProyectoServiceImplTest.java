package org.pmtool.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.exception.OperacionNoPermitidaException;
import org.pmtool.exception.ProyectoNotFoundException;
import org.pmtool.exception.RecursoDuplicadoException;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.mapper.ActividadMapper;
import org.pmtool.mapper.ProyectoMapper;
import org.pmtool.repository.InMemoryProyectoRepository;
import org.pmtool.service.impl.ProyectoServiceImpl;

class ProyectoServiceImplTest {

  private ProyectoServiceImpl service;

  @BeforeEach
  void setUp() {
    InMemoryProyectoRepository repo = new InMemoryProyectoRepository();
    service =
        new ProyectoServiceImpl(
            new GerentePortafolio(repo),
            new GerenteProyecto(repo),
            new ProyectoMapper(new ActividadMapper()));
  }

  @Test
  void cicloCompletoYFiltrosDeProyecto() {
    ProyectoDetalleResponse creado =
        service.crearProyecto(new CrearProyectoRequest("Sistema ERP", 300, 120000.0));
    assertEquals("PLANIFICADO", creado.estado());

    assertThrows(
        RecursoDuplicadoException.class,
        () -> service.crearProyecto(new CrearProyectoRequest("Sistema ERP", 10, 100.0)));

    ProyectoDetalleResponse planificado =
        service.planificarProyecto(
            creado.id(), new PlanificarProyectoRequest(LocalDate.of(2025, 6, 1)));
    assertEquals("EN_CURSO", planificado.estado());

    assertThrows(
        OperacionNoPermitidaException.class,
        () ->
            service.planificarProyecto(
                creado.id(), new PlanificarProyectoRequest(LocalDate.of(2025, 6, 2))));

    List<ProyectoResumenResponse> filtrados = service.listarProyectos("EN_CURSO", "erp");
    assertEquals(1, filtrados.size());
    assertEquals(1, service.obtenerPortafolio().enCurso());

    assertThrows(
        IllegalArgumentException.class, () -> service.listarProyectos("DESCONOCIDO", null));

    ProyectoDetalleResponse finalizado = service.finalizarProyecto(creado.id());
    assertEquals("FINALIZADO", finalizado.estado());

    assertThrows(OperacionNoPermitidaException.class, () -> service.finalizarProyecto(creado.id()));

    service.eliminarProyecto(creado.id());
    assertThrows(ProyectoNotFoundException.class, () -> service.obtenerProyecto(creado.id()));
    assertThrows(
        ProyectoNotFoundException.class, () -> service.eliminarProyecto(UUID.randomUUID()));
  }
}
