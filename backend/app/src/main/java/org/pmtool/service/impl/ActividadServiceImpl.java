package org.pmtool.service.impl;

import java.util.UUID;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.response.ActividadResponse;
import org.pmtool.exception.ActividadNotFoundException;
import org.pmtool.exception.OperacionNoPermitidaException;
import org.pmtool.exception.ProyectoNotFoundException;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.mapper.ActividadMapper;
import org.pmtool.model.Actividad;
import org.pmtool.model.Proyecto;
import org.pmtool.service.ActividadService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ActividadServiceImpl implements ActividadService {

  private final GerentePortafolio gerentePortafolio;
  private final GerenteProyecto gerenteProyecto;
  private final ActividadMapper actividadMapper;

  public ActividadServiceImpl(
      GerentePortafolio gerentePortafolio,
      GerenteProyecto gerenteProyecto,
      ActividadMapper actividadMapper) {
    this.gerentePortafolio = gerentePortafolio;
    this.gerenteProyecto = gerenteProyecto;
    this.actividadMapper = actividadMapper;
  }

  @Override
  public ActividadResponse crearActividad(UUID proyectoId, CrearActividadRequest request) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    try {
      Actividad creada =
          gerenteProyecto.crearActividad(proyecto, request.nombre().trim(), request.duracionDias());
      return actividadMapper.toResponse(creada);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  @Override
  @Transactional(readOnly = true)
  public ActividadResponse obtenerActividad(UUID proyectoId, String numeroEdt) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad actividad = buscarActividadOFallar(proyecto, numeroEdt);
    return actividadMapper.toResponse(actividad);
  }

  @Override
  public ActividadResponse crearSubactividad(
      UUID proyectoId, String parentNumeroEdt, CrearActividadRequest request) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad padre = buscarActividadOFallar(proyecto, parentNumeroEdt);
    try {
      Actividad sub =
          gerenteProyecto.crearSubActividad(
              proyecto, padre, request.nombre().trim(), request.duracionDias());
      return actividadMapper.toResponse(sub);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  @Override
  public ActividadResponse activarActividad(UUID proyectoId, String numeroEdt) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad actividad = buscarActividadOFallar(proyecto, numeroEdt);
    try {
      gerenteProyecto.activarActividad(proyecto, actividad);
      return actividadMapper.toResponse(actividad);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  @Override
  public ActividadResponse finalizarActividad(UUID proyectoId, String numeroEdt) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad actividad = buscarActividadOFallar(proyecto, numeroEdt);
    try {
      gerenteProyecto.desactivarActividad(proyecto, actividad);
      return actividadMapper.toResponse(actividad);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  @Override
  public ActividadResponse configurarDependencia(
      UUID proyectoId, String numeroEdt, ConfigurarDependenciaRequest request) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad actividad = buscarActividadOFallar(proyecto, numeroEdt);
    Actividad predecesora = buscarActividadOFallar(proyecto, request.predecesoraNumeroEdt().trim());
    try {
      gerenteProyecto.configurarDependencia(proyecto, actividad, predecesora, request.leadLag());
      return actividadMapper.toResponse(actividad);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  @Override
  public ActividadResponse quitarDependencia(UUID proyectoId, String numeroEdt) {
    Proyecto proyecto = buscarProyectoOFallar(proyectoId);
    Actividad actividad = buscarActividadOFallar(proyecto, numeroEdt);
    try {
      gerenteProyecto.quitarDependencia(proyecto, actividad);
      return actividadMapper.toResponse(actividad);
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
  }

  private Proyecto buscarProyectoOFallar(UUID proyectoId) {
    return gerentePortafolio
        .buscarPorId(proyectoId)
        .orElseThrow(() -> new ProyectoNotFoundException("Proyecto no encontrado: " + proyectoId));
  }

  private Actividad buscarActividadOFallar(Proyecto proyecto, String numeroEdt) {
    return proyecto
        .buscarActividadPorEDT(numeroEdt)
        .orElseThrow(
            () ->
                new ActividadNotFoundException(
                    "Actividad con número EDT '" + numeroEdt + "' no encontrada"));
  }
}
