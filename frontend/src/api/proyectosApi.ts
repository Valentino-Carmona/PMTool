import { apiRequest } from './client';
import type {
  CrearProyectoRequest,
  PlanificarProyectoRequest,
  PortafolioResumenResponse,
  ProyectoDetalleResponse,
  ProyectoResumenResponse,
} from '../types/pmtool';

export const proyectosApi = {
  obtenerPortafolio(): Promise<PortafolioResumenResponse> {
    return apiRequest<PortafolioResumenResponse>('/portafolio');
  },

  listar(params?: { estado?: string; nombre?: string }): Promise<ProyectoResumenResponse[]> {
    const search = new URLSearchParams();
    if (params?.estado && params.estado !== 'TODOS') {
      search.set('estado', params.estado);
    }
    if (params?.nombre?.trim()) {
      search.set('nombre', params.nombre.trim());
    }
    const qs = search.toString();
    return apiRequest<ProyectoResumenResponse[]>(`/proyectos${qs ? `?${qs}` : ''}`);
  },

  obtenerPorId(id: string): Promise<ProyectoDetalleResponse> {
    return apiRequest<ProyectoDetalleResponse>(`/proyectos/${id}`);
  },

  crear(request: CrearProyectoRequest): Promise<ProyectoDetalleResponse> {
    return apiRequest<ProyectoDetalleResponse>('/proyectos', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  planificar(id: string, request: PlanificarProyectoRequest): Promise<ProyectoDetalleResponse> {
    return apiRequest<ProyectoDetalleResponse>(`/proyectos/${id}/planificar`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  },

  finalizar(id: string): Promise<ProyectoDetalleResponse> {
    return apiRequest<ProyectoDetalleResponse>(`/proyectos/${id}/finalizar`, {
      method: 'POST',
    });
  },

  eliminar(id: string): Promise<void> {
    return apiRequest<void>(`/proyectos/${id}`, {
      method: 'DELETE',
    });
  },
};
