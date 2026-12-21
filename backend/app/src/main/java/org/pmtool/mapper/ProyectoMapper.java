package org.pmtool.mapper;

import java.util.List;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.model.Actividad;
import org.pmtool.model.Proyecto;
import org.springframework.stereotype.Component;

@Component
public class ProyectoMapper {

  private final ActividadMapper actividadMapper;

  public ProyectoMapper(ActividadMapper actividadMapper) {
    this.actividadMapper = actividadMapper;
  }

  public ProyectoResumenResponse toResumen(Proyecto proyecto) {
    int[] conteo = contarActividades(proyecto.getActividades());
    return new ProyectoResumenResponse(
        proyecto.getId(),
        proyecto.getCodigo(),
        proyecto.getNombre(),
        proyecto.getEstado().name(),
        proyecto.getTotalHorasEstimadas(),
        proyecto.getPresupuesto(),
        proyecto.getFechaInicioPlanificada(),
        proyecto.getFechaFinPlanificada(),
        proyecto.getFechaInicioReal(),
        proyecto.getFechaFinReal(),
        conteo[0],
        conteo[1]);
  }

  public ProyectoDetalleResponse toDetalle(Proyecto proyecto) {
    int[] conteo = contarActividades(proyecto.getActividades());
    List<ActividadResponse> actividades =
        proyecto.getActividades().stream().map(actividadMapper::toResponse).toList();
    return new ProyectoDetalleResponse(
        proyecto.getId(),
        proyecto.getCodigo(),
        proyecto.getNombre(),
        proyecto.getEstado().name(),
        proyecto.getTotalHorasEstimadas(),
        proyecto.getPresupuesto(),
        proyecto.getFechaInicioPlanificada(),
        proyecto.getFechaFinPlanificada(),
        proyecto.getFechaInicioReal(),
        proyecto.getFechaFinReal(),
        conteo[0],
        conteo[1],
        actividades);
  }

  public PortafolioResumenResponse toPortafolioResumen(List<Proyecto> proyectos) {
    int planificados = 0;
    int enCurso = 0;
    int finalizados = 0;
    double presupuestoTotal = 0.0;
    int horasTotales = 0;

    for (Proyecto proyecto : proyectos) {
      presupuestoTotal += proyecto.getPresupuesto();
      horasTotales += proyecto.getTotalHorasEstimadas();
      if (proyecto.isPlanificado()) {
        planificados++;
      } else if (proyecto.isEnCurso()) {
        enCurso++;
      } else if (proyecto.isFinalizado()) {
        finalizados++;
      }
    }

    List<ProyectoResumenResponse> resumenes = proyectos.stream().map(this::toResumen).toList();
    return new PortafolioResumenResponse(
        proyectos.size(),
        planificados,
        enCurso,
        finalizados,
        presupuestoTotal,
        horasTotales,
        resumenes);
  }

  private int[] contarActividades(List<Actividad> actividades) {
    int total = 0;
    int completadas = 0;
    for (Actividad actividad : actividades) {
      total++;
      if (actividad.isCompletada()) {
        completadas++;
      }
      int[] subConteo = contarActividades(actividad.getSubactividades());
      total += subConteo[0];
      completadas += subConteo[1];
    }
    return new int[] {total, completadas};
  }
}
