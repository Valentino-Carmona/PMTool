package org.pmtool.controller;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.service.ProyectoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(PortafolioController.class)
class PortafolioControllerTest {

  @Autowired private MockMvc mockMvc;

  @MockitoBean private ProyectoService proyectoService;

  @Test
  void obtenerPortafolioDevuelveResumenYProyectos() throws Exception {
    UUID id = UUID.randomUUID();
    ProyectoResumenResponse proyecto =
        new ProyectoResumenResponse(
            id, "PRY-001", "PMTool Web", "PLANIFICADO", 120, 50000.0, null, null, null, null, 0, 0);
    PortafolioResumenResponse resumen =
        new PortafolioResumenResponse(1, 1, 0, 0, 50000.0, 120, List.of(proyecto));

    when(proyectoService.obtenerPortafolio()).thenReturn(resumen);

    mockMvc
        .perform(get("/api/v1/portafolio"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalProyectos").value(1))
        .andExpect(jsonPath("$.planificados").value(1))
        .andExpect(jsonPath("$.presupuestoTotal").value(50000.0))
        .andExpect(jsonPath("$.proyectos[0].codigo").value("PRY-001"))
        .andExpect(jsonPath("$.proyectos[0].nombre").value("PMTool Web"));
  }
}
