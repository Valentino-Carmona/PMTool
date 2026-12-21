package org.pmtool.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.repository.InMemoryProyectoRepository;

class DominioEdgeCasesTest {

  @Test
  void rechazaNombreDeActividadVacioOBlanco() {
    assertThrows(IllegalArgumentException.class, () -> new Actividad("1", "   ", 2));
    assertThrows(IllegalArgumentException.class, () -> new Actividad("1", "", 2));
  }

  @Test
  void resuelveDependenciasFueraDeOrdenYRecalculaEnCurso() {
    InMemoryProyectoRepository repo = new InMemoryProyectoRepository();
    GerentePortafolio gp = new GerentePortafolio(repo);
    GerenteProyecto gpr = new GerenteProyecto(repo);

    Proyecto proyecto = gp.crearProyecto("Topológico", 50, 10000.0);
    Actividad a1 = gpr.crearActividad(proyecto, "Primera creada", 4);
    Actividad a2 = gpr.crearActividad(proyecto, "Predecesora creada después", 3);
    gpr.configurarDependencia(proyecto, a1, a2, 1);

    gpr.planificarProyecto(proyecto, LocalDate.of(2025, 10, 1));
    assertEquals(LocalDate.of(2025, 10, 1), a2.getFechaInicioPlanificada());
    assertEquals(LocalDate.of(2025, 10, 6), a1.getFechaInicioPlanificada());
    assertEquals(LocalDate.of(2025, 10, 10), proyecto.getFechaFinPlanificada());

    // Agregar subactividad en curso recalcula cronograma
    Actividad sub = gpr.crearSubActividad(proyecto, a1, "Subactividad nueva", 6);
    assertEquals(LocalDate.of(2025, 10, 7), sub.getFechaFinPlanificada());
    assertTrue(proyecto.buscarActividadPorEDT("1.1").isPresent());
    assertNull(a1.buscarPorNumeroEDT("  "));
  }
}
