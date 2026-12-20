package org.pmtool.dto.response;

import java.time.LocalDate;
import java.util.List;

public record ActividadResponse(
    String numeroEDT,
    String nombre,
    int duracionDias,
    String estado,
    LocalDate fechaInicioPlanificada,
    LocalDate fechaFinPlanificada,
    LocalDate fechaInicioReal,
    LocalDate fechaFinReal,
    DependenciaResponse dependencia,
    List<ActividadResponse> subactividades) {}
