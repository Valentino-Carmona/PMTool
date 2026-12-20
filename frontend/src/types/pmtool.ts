export type EstadoProyecto = 'PLANIFICADO' | 'EN_CURSO' | 'FINALIZADO';
export type EstadoActividad = 'PLANIFICADA' | 'EN_EJECUCION' | 'COMPLETADA';

export type RolActivo = 'COMPLETO' | 'GERENTE_PORTAFOLIO' | 'GERENTE_PROYECTO';

export interface DependenciaResponse {
  tipo: 'FS';
  predecesoraNumeroEdt: string;
  predecesoraNombre: string;
  leadLag: number;
}

export interface ActividadResponse {
  numeroEDT: string;
  nombre: string;
  duracionDias: number;
  estado: EstadoActividad;
  fechaInicioPlanificada: string | null;
  fechaFinPlanificada: string | null;
  fechaInicioReal: string | null;
  fechaFinReal: string | null;
  dependencia: DependenciaResponse | null;
  subactividades: ActividadResponse[];
}

export interface ProyectoResumenResponse {
  id: string;
  codigo: string | null;
  nombre: string;
  estado: EstadoProyecto;
  totalHorasEstimadas: number;
  presupuesto: number;
  fechaInicioPlanificada: string | null;
  fechaFinPlanificada: string | null;
  fechaInicioReal: string | null;
  fechaFinReal: string | null;
  totalActividades: number;
  actividadesCompletadas: number;
}

export interface ProyectoDetalleResponse extends ProyectoResumenResponse {
  actividades: ActividadResponse[];
}

export interface PortafolioResumenResponse {
  totalProyectos: number;
  planificados: number;
  enCurso: number;
  finalizados: number;
  presupuestoTotal: number;
  horasEstimadasTotales: number;
  proyectos: ProyectoResumenResponse[];
}

export interface CrearProyectoRequest {
  nombre: string;
  horasEstimadas: number;
  presupuesto: number;
}

export interface PlanificarProyectoRequest {
  fechaInicio: string;
}

export interface CrearActividadRequest {
  nombre: string;
  duracionDias: number;
}

export interface ConfigurarDependenciaRequest {
  predecesoraNumeroEdt: string;
  leadLag: number;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: Record<string, string>;
}
