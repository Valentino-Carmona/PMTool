package org.pmtool.dto.response;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record ProyectoDetalleResponse(
    UUID id,
    String codigo,
    String nombre,
    String estado,
    int totalHorasEstimadas,
    double presupuesto,
    LocalDate fechaInicioPlanificada,
    LocalDate fechaFinPlanificada,
    LocalDate fechaInicioReal,
    LocalDate fechaFinReal,
    int totalActividades,
    int actividadesCompletadas,
    List<ActividadResponse> actividades) {}
