package org.pmtool.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.exception.ProyectoNotFoundException;
import org.pmtool.exception.RecursoDuplicadoException;
import org.pmtool.service.ProyectoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ProyectoController.class)
class ProyectoControllerTest {

  @Autowired private MockMvc mockMvc;

  @Autowired private ObjectMapper objectMapper;

  @MockitoBean private ProyectoService proyectoService;

  @Test
  void listarProyectosConFiltros() throws Exception {
    UUID id = UUID.randomUUID();
    ProyectoResumenResponse resumen =
        new ProyectoResumenResponse(
            id, "PRY-001", "Alpha", "EN_CURSO", 80, 20000.0, null, null, null, null, 2, 1);
    when(proyectoService.listarProyectos("EN_CURSO", "Alpha")).thenReturn(List.of(resumen));

    mockMvc
        .perform(get("/api/v1/proyectos").param("estado", "EN_CURSO").param("nombre", "Alpha"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id").value(id.toString()))
        .andExpect(jsonPath("$[0].estado").value("EN_CURSO"));
  }

  @Test
  void crearProyectoValidoDevuelve201() throws Exception {
    UUID id = UUID.randomUUID();
    CrearProyectoRequest request = new CrearProyectoRequest("Nuevo", 100, 40000.0);
    ProyectoDetalleResponse detalle =
        new ProyectoDetalleResponse(
            id,
            "PRY-001",
            "Nuevo",
            "PLANIFICADO",
            100,
            40000.0,
            null,
            null,
            null,
            null,
            0,
            0,
            List.of());
    when(proyectoService.crearProyecto(any(CrearProyectoRequest.class))).thenReturn(detalle);

    mockMvc
        .perform(
            post("/api/v1/proyectos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.codigo").value("PRY-001"))
        .andExpect(jsonPath("$.estado").value("PLANIFICADO"));
  }

  @Test
  void crearProyectoInvalidoDevuelve400() throws Exception {
    CrearProyectoRequest request = new CrearProyectoRequest("  ", -5, -10.0);

    mockMvc
        .perform(
            post("/api/v1/proyectos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.validationErrors.nombre").exists())
        .andExpect(jsonPath("$.validationErrors.horasEstimadas").exists())
        .andExpect(jsonPath("$.validationErrors.presupuesto").exists());
  }

  @Test
  void crearProyectoDuplicadoDevuelve409() throws Exception {
    CrearProyectoRequest request = new CrearProyectoRequest("Duplicado", 10, 100.0);
    when(proyectoService.crearProyecto(any(CrearProyectoRequest.class)))
        .thenThrow(new RecursoDuplicadoException("El nombre del proyecto ya existe"));

    mockMvc
        .perform(
            post("/api/v1/proyectos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.message").value("El nombre del proyecto ya existe"));
  }

  @Test
  void obtenerProyectoInexistenteDevuelve404() throws Exception {
    UUID id = UUID.randomUUID();
    when(proyectoService.obtenerProyecto(id))
        .thenThrow(new ProyectoNotFoundException("Proyecto no encontrado: " + id));

    mockMvc
        .perform(get("/api/v1/proyectos/{id}", id))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.status").value(404));
  }

  @Test
  void planificarFinalizarYEliminarProyecto() throws Exception {
    UUID id = UUID.randomUUID();
    LocalDate inicio = LocalDate.of(2025, 9, 1);
    PlanificarProyectoRequest req = new PlanificarProyectoRequest(inicio);
    ProyectoDetalleResponse enCurso =
        new ProyectoDetalleResponse(
            id,
            "PRY-001",
            "Alpha",
            "EN_CURSO",
            50,
            1000.0,
            inicio,
            inicio,
            inicio,
            null,
            0,
            0,
            List.of());
    ProyectoDetalleResponse finalizado =
        new ProyectoDetalleResponse(
            id,
            "PRY-001",
            "Alpha",
            "FINALIZADO",
            50,
            1000.0,
            inicio,
            inicio,
            inicio,
            inicio,
            0,
            0,
            List.of());

    when(proyectoService.planificarProyecto(eq(id), any(PlanificarProyectoRequest.class)))
        .thenReturn(enCurso);
    when(proyectoService.finalizarProyecto(id)).thenReturn(finalizado);
    doNothing().when(proyectoService).eliminarProyecto(id);

    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/planificar", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("EN_CURSO"));

    mockMvc
        .perform(post("/api/v1/proyectos/{id}/finalizar", id))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("FINALIZADO"));

    mockMvc.perform(delete("/api/v1/proyectos/{id}", id)).andExpect(status().isNoContent());
  }
}
