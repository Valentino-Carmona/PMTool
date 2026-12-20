package org.pmtool.mapper;

import java.util.List;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.dto.response.DependenciaResponse;
import org.pmtool.model.Actividad;
import org.pmtool.model.IDependencia;
import org.springframework.stereotype.Component;

@Component
public class ActividadMapper {

  public ActividadResponse toResponse(Actividad actividad) {
    DependenciaResponse dependenciaResponse = toDependenciaResponse(actividad.getDependencia());
    List<ActividadResponse> subactividades =
        actividad.getSubactividades().stream().map(this::toResponse).toList();

    return new ActividadResponse(
        actividad.getNumeroEDT(),
        actividad.getNombre(),
        actividad.getDuracionDias(),
        actividad.getEstado().name(),
        actividad.getFechaInicioPlanificada(),
        actividad.getFechaFinPlanificada(),
        actividad.getFechaInicioReal(),
        actividad.getFechaFinReal(),
        dependenciaResponse,
        subactividades);
  }

  private DependenciaResponse toDependenciaResponse(IDependencia dependencia) {
    if (dependencia == null) {
      return null;
    }
    return new DependenciaResponse(
        "FS",
        dependencia.getPredecesora().getNumeroEDT(),
        dependencia.getPredecesora().getNombre(),
        dependencia.getLeadLag());
  }
}
