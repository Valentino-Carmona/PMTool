package org.pmtool.dto.response;

import java.util.List;

public record PortafolioResumenResponse(
    int totalProyectos,
    int planificados,
    int enCurso,
    int finalizados,
    double presupuestoTotal,
    int horasEstimadasTotales,
    List<ProyectoResumenResponse> proyectos) {}
