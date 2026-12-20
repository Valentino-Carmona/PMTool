package org.pmtool.integration;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class PmtoolApiIntegrationTest {

  @Autowired private MockMvc mockMvc;

  @Autowired private ObjectMapper objectMapper;

  @Test
  void flujoCompletoEndToEndConDependenciasTopologicasYRecalculo() throws Exception {
    // 1. Crear proyecto
    MvcResult crearRes =
        mockMvc
            .perform(
                post("/api/v1/proyectos")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        objectMapper.writeValueAsString(
                            new CrearProyectoRequest("E2E Integración", 160, 80000.0))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.estado").value("PLANIFICADO"))
            .andExpect(jsonPath("$.codigo").exists())
            .andReturn();

    JsonNode proyectoJson = objectMapper.readTree(crearRes.getResponse().getContentAsString());
    String proyectoId = proyectoJson.get("id").asText();

    // 2. Crear actividades 1 y 2 (1 dependerá de 2 para probar orden topológico)
    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/actividades", proyectoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    objectMapper.writeValueAsString(new CrearActividadRequest("Implementar", 4))))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.numeroEDT").value("1"));

    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/actividades", proyectoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new CrearActividadRequest("Diseñar", 3))))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.numeroEDT").value("2"));

    // 3. Configurar dependencia 1 -> 2 con lag +1 y rechazar ciclo 2 -> 1
    mockMvc
        .perform(
            put("/api/v1/proyectos/{id}/actividades/{edt}/dependencia", proyectoId, "1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new ConfigurarDependenciaRequest("2", 1))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.dependencia.predecesoraNumeroEdt").value("2"));

    mockMvc
        .perform(
            put("/api/v1/proyectos/{id}/actividades/{edt}/dependencia", proyectoId, "2")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(new ConfigurarDependenciaRequest("1", 0))))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.message").value("La dependencia genera un ciclo"));

    // 4. Planificar el proyecto (resuelve 2 antes de 1 automáticamente)
    mockMvc
        .perform(
            post("/api/v1/proyectos/{id}/planificar", proyectoId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    objectMapper.writeValueAsString(
                        new PlanificarProyectoRequest(LocalDate.of(2025, 11, 1)))))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("EN_CURSO"))
        .andExpect(jsonPath("$.fechaInicioPlanificada").value("2025-11-01"))
        .andExpect(jsonPath("$.fechaFinPlanificada").value("2025-11-10"));

    // 5. Intentar activar 1 antes que 2 falle con 409
    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/activar", proyectoId, "1"))
        .andExpect(status().isConflict());

    // 6. Completar 2 y luego 1, y finalizar el proyecto
    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/activar", proyectoId, "2"))
        .andExpect(status().isOk());
    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/finalizar", proyectoId, "2"))
        .andExpect(status().isOk());
    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/activar", proyectoId, "1"))
        .andExpect(status().isOk());
    mockMvc
        .perform(post("/api/v1/proyectos/{id}/actividades/{edt}/finalizar", proyectoId, "1"))
        .andExpect(status().isOk());

    mockMvc
        .perform(post("/api/v1/proyectos/{id}/finalizar", proyectoId))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.estado").value("FINALIZADO"));

    // 7. Consultar portafolio y eliminar proyecto
    mockMvc
        .perform(get("/api/v1/portafolio"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.finalizados").value(1));

    mockMvc.perform(delete("/api/v1/proyectos/{id}", proyectoId)).andExpect(status().isNoContent());
  }
}
