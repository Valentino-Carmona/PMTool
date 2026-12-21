package org.pmtool.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.dto.response.DependenciaResponse;
import org.pmtool.service.ActividadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ActividadController.class)
class ActividadControllerTest {

  @Autowired private MockMvc mockMvc;

  @Autowired private ObjectMapper objectMapper;

  @MockitoBean private ActividadService actividadService;

  @Test
  void operacionesCrudYCicloDeVidaDeActividad() throws Exception {
    UUID proyectoId = UUID.randomUUID();
    ActividadResponse base =
        new ActividadResponse(
            "1", "Análisis", 3, "PLANIFICADA", null, null, null, null, null, List.of());
    ActividadResponse sub =
        new ActividadResponse(
            "1.1", "Requisitos", 2, "PLANIFICADA", null, null, null, null, null, List.of());
    ActividadResponse enEjecucion =
        new ActividadResponse(
            "1.1", "Requisitos", 2, "EN_EJECUCION", null, null, null, null, null, List.of());
    ActividadResponse completada =
        new ActividadResponse(
            "1.1", "Requisitos", 2, "COMPLETADA", null, null, null, null, null, List.of());
    ActividadResponse conDep =
        new ActividadResponse(
            "1.1",
            "Requisitos",
            2,
            "PLANIFICADA",
            null,
            null,
            null,
            null,
            new DependenciaResponse("FS", "1", "Análisis", 1),
            List.of());

    when(actividadService.crearActividad(eq(proyectoId), any(CrearActividadRequest.class)))
        .thenReturn(base);
    when(actividadService.obtenerActividad(proyectoId, "1")).thenReturn(base);
    when(actividadService.crearSubactividad(
            eq(proyectoId), eq("1"), any(CrearActividadRequest.class)))
        .thenReturn(sub);
    when(actividadService.activarActividad(proyectoId, "1.1")).thenReturn(enEjecucion);
    when(actividadService.finalizarActividad(proyectoId, "1.1")).thenReturn(completada);
    when(actividadService.configurarDependencia(
            eq(proyectoId), eq("1.1"), any(ConfigurarDependenciaRequest.class)))
        .thenReturn(conDep);
    when(actividadService.quitarDependencia(proyectoId, "1.1")).thenReturn(sub);

    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/actividades", proyectoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CrearActividadRequest("Análisis", 3))))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.numeroEDT").value("1"));

    mockMvc
        .perform(get("/api/v1/proyectos/{id}/actividades/{edt}", proyectoId, "1"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.nombre").value("Análisis"));

    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/actividades/{edt}/subactividades", proyectoId, "1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    objectMapper.writeValueAsString(new CrearActividadRequest("Requisitos", 2))))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.numeroEDT").value("1.1"));

    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/activar", proyectoId, "1.1"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("EN_EJECUCION"));

    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/finalizar", proyectoId, "1.1"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("COMPLETADA"));

    mockMvc
        .perform(
            put("/api/v1/proyectos/{id}/actividades/{edt}/dependencia", proyectoId, "1.1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new ConfigurarDependenciaRequest("1", 1))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.dependencia.tipo").value("FS"))
        .andExpect(jsonPath("$.dependencia.leadLag").value(1));

    mockMvc
        .perform(delete("/api/v1/proyectos/{id}/actividades/{edt}/dependencia", proyectoId, "1.1"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.dependencia").doesNotExist());
  }
}
