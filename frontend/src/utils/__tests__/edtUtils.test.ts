import { describe, expect, it } from 'vitest';
import type { ActividadResponse } from '../../types/pmtool';
import {
  aplanarActividades,
  buscarActividadPorEdt,
  calcularProgresoPorcentaje,
  extraerDependencias,
} from '../edtUtils';

const arbol: ActividadResponse[] = [
  {
    numeroEDT: '1',
    nombre: 'Fase 1',
    duracionDias: 0,
    estado: 'EN_EJECUCION',
    fechaInicioPlanificada: '2025-09-01',
    fechaFinPlanificada: '2025-09-08',
    fechaInicioReal: null,
    fechaFinReal: null,
    dependencia: null,
    subactividades: [
      {
        numeroEDT: '1.1',
        nombre: 'Requisitos',
        duracionDias: 3,
        estado: 'COMPLETADA',
        fechaInicioPlanificada: '2025-09-01',
        fechaFinPlanificada: '2025-09-04',
        fechaInicioReal: '2025-09-01',
        fechaFinReal: '2025-09-04',
        dependencia: null,
        subactividades: [],
      },
      {
        numeroEDT: '1.2',
        nombre: 'Diseño',
        duracionDias: 3,
        estado: 'PLANIFICADA',
        fechaInicioPlanificada: '2025-09-05',
        fechaFinPlanificada: '2025-09-08',
        fechaInicioReal: null,
        fechaFinReal: null,
        dependencia: {
          tipo: 'FS',
          predecesoraNumeroEdt: '1.1',
          predecesoraNombre: 'Requisitos',
          leadLag: 1,
        },
        subactividades: [],
      },
    ],
  },
];

describe('edtUtils', () => {
  it('aplana y busca nodos por número EDT', () => {
    const planas = aplanarActividades(arbol);
    expect(planas.map((p) => p.actividad.numeroEDT)).toEqual(['1', '1.1', '1.2']);
    expect(planas[0].esPadre).toBe(true);
    expect(planas[1].nivel).toBe(1);
    expect(buscarActividadPorEdt(arbol, '1.2')?.nombre).toBe('Diseño');
    expect(buscarActividadPorEdt(arbol, '9.9')).toBeNull();
  });

  it('extrae dependencias y calcula progreso', () => {
    const deps = extraerDependencias(arbol);
    expect(deps).toHaveLength(1);
    expect(deps[0]).toMatchObject({
      predecesoraNumeroEdt: '1.1',
      dependienteNumeroEdt: '1.2',
      leadLag: 1,
    });
    expect(calcularProgresoPorcentaje(1, 3)).toBe(33);
    expect(calcularProgresoPorcentaje(0, 0)).toBe(0);
  });
});
