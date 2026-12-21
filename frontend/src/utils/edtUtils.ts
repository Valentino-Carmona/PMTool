import type { ActividadResponse } from '../types/pmtool';

export interface ActividadPlana {
  actividad: ActividadResponse;
  nivel: number;
  esPadre: boolean;
  parentNumeroEdt: string | null;
}

export interface DependenciaItem {
  dependienteNumeroEdt: string;
  dependienteNombre: string;
  dependienteEstado: ActividadResponse['estado'];
  predecesoraNumeroEdt: string;
  predecesoraNombre: string;
  leadLag: number;
}

export function aplanarActividades(
  actividades: ActividadResponse[],
  nivel = 0,
  parentNumeroEdt: string | null = null,
): ActividadPlana[] {
  const resultado: ActividadPlana[] = [];
  for (const act of actividades) {
    const esPadre = act.subactividades.length > 0;
    resultado.push({ actividad: act, nivel, esPadre, parentNumeroEdt });
    if (esPadre) {
      resultado.push(...aplanarActividades(act.subactividades, nivel + 1, act.numeroEDT));
    }
  }
  return resultado;
}

export function buscarActividadPorEdt(
  actividades: ActividadResponse[],
  numeroEdt: string,
): ActividadResponse | null {
  for (const act of actividades) {
    if (act.numeroEDT === numeroEdt) {
      return act;
    }
    const found = buscarActividadPorEdt(act.subactividades, numeroEdt);
    if (found) {
      return found;
    }
  }
  return null;
}

export function extraerDependencias(actividades: ActividadResponse[]): DependenciaItem[] {
  const planas = aplanarActividades(actividades);
  const dependencias: DependenciaItem[] = [];
  for (const item of planas) {
    const dep = item.actividad.dependencia;
    if (dep) {
      dependencias.push({
        dependienteNumeroEdt: item.actividad.numeroEDT,
        dependienteNombre: item.actividad.nombre,
        dependienteEstado: item.actividad.estado,
        predecesoraNumeroEdt: dep.predecesoraNumeroEdt,
        predecesoraNombre: dep.predecesoraNombre,
        leadLag: dep.leadLag,
      });
    }
  }
  return dependencias;
}

export function calcularProgresoPorcentaje(completadas: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.round((completadas / total) * 100);
}
