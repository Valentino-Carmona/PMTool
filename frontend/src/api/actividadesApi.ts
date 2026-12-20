import { apiRequest } from './client';
import type {
  ActividadResponse,
  ConfigurarDependenciaRequest,
  CrearActividadRequest,
} from '../types/pmtool';

export const actividadesApi = {
  obtener(proyectoId: string, numeroEdt: string): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(numeroEdt)}`,
    );
  },

  crear(proyectoId: string, request: CrearActividadRequest): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(`/proyectos/${proyectoId}/actividades`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  crearSubactividad(
    proyectoId: string,
    parentNumeroEdt: string,
    request: CrearActividadRequest,
  ): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(parentNumeroEdt)}/subactividades`,
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );
  },

  activar(proyectoId: string, numeroEdt: string): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(numeroEdt)}/activar`,
      { method: 'POST' },
    );
  },

  finalizar(proyectoId: string, numeroEdt: string): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(numeroEdt)}/finalizar`,
      { method: 'POST' },
    );
  },

  configurarDependencia(
    proyectoId: string,
    numeroEdt: string,
    request: ConfigurarDependenciaRequest,
  ): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(numeroEdt)}/dependencia`,
      {
        method: 'PUT',
        body: JSON.stringify(request),
      },
    );
  },

  quitarDependencia(proyectoId: string, numeroEdt: string): Promise<ActividadResponse> {
    return apiRequest<ActividadResponse>(
      `/proyectos/${proyectoId}/actividades/${encodeURIComponent(numeroEdt)}/dependencia`,
      { method: 'DELETE' },
    );
  },
};
