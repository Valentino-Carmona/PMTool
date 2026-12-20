package org.pmtool.mapper;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.model.Actividad;
import org.pmtool.model.FinishToStart;
import org.pmtool.model.Proyecto;

class ProyectoMapperTest {

  private final ProyectoMapper mapper = new ProyectoMapper(new ActividadMapper());

  @Test
  void mapeaPortafolioYDetalleConDependenciasYSubactividades() {
    Proyecto p1 = new Proyecto("P1", 100, 1000.0);
    p1.setNumero(1L);
    Actividad a1 = p1.agregarActividad("Fase 1", 0);
    Actividad s1 = a1.agregarSubactividad("Tarea 1", 3);
    Actividad s2 = a1.agregarSubactividad("Tarea 2", 2);
    s2.setDependencia(new FinishToStart(s1, -1));
    p1.planificarProyecto(LocalDate.of(2025, 5, 1));
    s1.activar();
    s1.desactivar();

    Proyecto p2 = new Proyecto("P2", 50, 500.0);
    p2.setNumero(2L);

    Proyecto p3 = new Proyecto("P3", 25, 250.0);
    p3.setNumero(3L);
    p3.planificarProyecto(LocalDate.of(2025, 5, 1));
    p3.finalizar();

    ProyectoDetalleResponse detalle = mapper.toDetalle(p1);
    assertEquals("PRY-001", detalle.codigo());
    assertEquals(3, detalle.totalActividades());
    assertEquals(1, detalle.actividadesCompletadas());
    assertNull(detalle.actividades().get(0).dependencia());
    assertNotNull(detalle.actividades().get(0).subactividades().get(1).dependencia());
    assertEquals("FS", detalle.actividades().get(0).subactividades().get(1).dependencia().tipo());
    assertEquals(-1, detalle.actividades().get(0).subactividades().get(1).dependencia().leadLag());

    PortafolioResumenResponse portafolio = mapper.toPortafolioResumen(List.of(p1, p2, p3));
    assertEquals(3, portafolio.totalProyectos());
    assertEquals(1, portafolio.planificados());
    assertEquals(1, portafolio.enCurso());
    assertEquals(1, portafolio.finalizados());
    assertEquals(1750.0, portafolio.presupuestoTotal());
    assertEquals(175, portafolio.horasEstimadasTotales());
  }
}
