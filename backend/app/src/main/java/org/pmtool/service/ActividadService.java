package org.pmtool.service;

import java.util.UUID;
import org.pmtool.dto.request.ConfigurarDependenciaRequest;
import org.pmtool.dto.request.CrearActividadRequest;
import org.pmtool.dto.response.ActividadResponse;

public interface ActividadService {

  ActividadResponse crearActividad(UUID proyectoId, CrearActividadRequest request);

  ActividadResponse obtenerActividad(UUID proyectoId, String numeroEdt);

  ActividadResponse crearSubactividad(
      UUID proyectoId, String parentNumeroEdt, CrearActividadRequest request);

  ActividadResponse activarActividad(UUID proyectoId, String numeroEdt);

  ActividadResponse finalizarActividad(UUID proyectoId, String numeroEdt);

  ActividadResponse configurarDependencia(
      UUID proyectoId, String numeroEdt, ConfigurarDependenciaRequest request);

  ActividadResponse quitarDependencia(UUID proyectoId, String numeroEdt);
}
