package org.pmtool.service.impl;

import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;
import org.pmtool.exception.OperacionNoPermitidaException;
import org.pmtool.exception.ProyectoNotFoundException;
import org.pmtool.exception.RecursoDuplicadoException;
import org.pmtool.manager.GerentePortafolio;
import org.pmtool.manager.GerenteProyecto;
import org.pmtool.mapper.ProyectoMapper;
import org.pmtool.model.Proyecto;
import org.pmtool.model.Proyecto.EstadoProyecto;
import org.pmtool.service.ProyectoService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProyectoServiceImpl implements ProyectoService {

  private final GerentePortafolio gerentePortafolio;
  private final GerenteProyecto gerenteProyecto;
  private final ProyectoMapper proyectoMapper;

  public ProyectoServiceImpl(
      GerentePortafolio gerentePortafolio,
      GerenteProyecto gerenteProyecto,
      ProyectoMapper proyectoMapper) {
    this.gerentePortafolio = gerentePortafolio;
    this.gerenteProyecto = gerenteProyecto;
    this.proyectoMapper = proyectoMapper;
  }

  @Override
  @Transactional(readOnly = true)
  public PortafolioResumenResponse obtenerPortafolio() {
    List<Proyecto> proyectos = gerentePortafolio.getProyectos();
    return proyectoMapper.toPortafolioResumen(proyectos);
  }

  @Override
  @Transactional(readOnly = true)
  public List<ProyectoResumenResponse> listarProyectos(String estado, String nombre) {
    EstadoProyecto estadoFiltro = parseEstado(estado);
    String nombreFiltro = nombre != null ? nombre.trim().toLowerCase(Locale.ROOT) : null;

    return gerentePortafolio.getProyectos().stream()
        .filter(p -> estadoFiltro == null || p.getEstado() == estadoFiltro)
        .filter(
            p ->
                nombreFiltro == null
                    || nombreFiltro.isEmpty()
                    || p.getNombre().toLowerCase(Locale.ROOT).contains(nombreFiltro))
        .map(proyectoMapper::toResumen)
        .toList();
  }

  @Override
  public ProyectoDetalleResponse crearProyecto(CrearProyectoRequest request) {
    try {
      Proyecto proyecto =
          gerentePortafolio.crearProyecto(
              request.nombre().trim(), request.horasEstimadas(), request.presupuesto());
      return proyectoMapper.toDetalle(proyecto);
    } catch (IllegalArgumentException ex) {
      if (ex.getMessage() != null && ex.getMessage().contains("ya existe")) {
        throw new RecursoDuplicadoException(ex.getMessage());
      }
      throw ex;
    }
  }

  @Override
  @Transactional(readOnly = true)
  public ProyectoDetalleResponse obtenerProyecto(UUID id) {
    return proyectoMapper.toDetalle(buscarProyectoOFallar(id));
  }

  @Override
  public ProyectoDetalleResponse planificarProyecto(UUID id, PlanificarProyectoRequest request) {
    Proyecto proyecto = buscarProyectoOFallar(id);
    try {
      gerenteProyecto.planificarProyecto(proyecto, request.fechaInicio());
    } catch (IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
    return proyectoMapper.toDetalle(proyecto);
  }

  @Override
  public ProyectoDetalleResponse finalizarProyecto(UUID id) {
    Proyecto proyecto = buscarProyectoOFallar(id);
    try {
      gerenteProyecto.finalizarProyecto(proyecto);
    } catch (IllegalArgumentException | IllegalStateException ex) {
      throw new OperacionNoPermitidaException(ex.getMessage());
    }
    return proyectoMapper.toDetalle(proyecto);
  }

  @Override
  public void eliminarProyecto(UUID id) {
    buscarProyectoOFallar(id);
    gerentePortafolio.eliminarProyecto(id);
  }

  private Proyecto buscarProyectoOFallar(UUID id) {
    return gerentePortafolio
        .buscarPorId(id)
        .orElseThrow(() -> new ProyectoNotFoundException("Proyecto no encontrado: " + id));
  }

  private EstadoProyecto parseEstado(String estado) {
    if (estado == null || estado.trim().isEmpty()) {
      return null;
    }
    try {
      return EstadoProyecto.valueOf(estado.trim().toUpperCase(Locale.ROOT));
    } catch (IllegalArgumentException ex) {
      throw new IllegalArgumentException("Estado de proyecto inválido: " + estado);
    }
  }
}
