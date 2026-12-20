package org.pmtool.service;

import java.util.List;
import java.util.UUID;
import org.pmtool.dto.request.CrearProyectoRequest;
import org.pmtool.dto.request.PlanificarProyectoRequest;
import org.pmtool.dto.response.PortafolioResumenResponse;
import org.pmtool.dto.response.ProyectoDetalleResponse;
import org.pmtool.dto.response.ProyectoResumenResponse;

public interface ProyectoService {

  PortafolioResumenResponse obtenerPortafolio();

  List<ProyectoResumenResponse> listarProyectos(String estado, String nombre);

  ProyectoDetalleResponse crearProyecto(CrearProyectoRequest request);

  ProyectoDetalleResponse obtenerProyecto(UUID id);

  ProyectoDetalleResponse planificarProyecto(UUID id, PlanificarProyectoRequest request);

  ProyectoDetalleResponse finalizarProyecto(UUID id);

  void eliminarProyecto(UUID id);
}
