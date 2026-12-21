import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DependenciasPanel } from '../DependenciasPanel';
import type { ActividadResponse } from '../../../types/pmtool';

const actividades: ActividadResponse[] = [
  {
    numeroEDT: '1',
    nombre: 'Diseño',
    duracionDias: 3,
    estado: 'PLANIFICADA',
    fechaInicioPlanificada: null,
    fechaFinPlanificada: null,
    fechaInicioReal: null,
    fechaFinReal: null,
    dependencia: null,
    subactividades: [],
  },
  {
    numeroEDT: '2',
    nombre: 'Implementación',
    duracionDias: 5,
    estado: 'PLANIFICADA',
    fechaInicioPlanificada: null,
    fechaFinPlanificada: null,
    fechaInicioReal: null,
    fechaFinReal: null,
    dependencia: {
      tipo: 'FS',
      predecesoraNumeroEdt: '1',
      predecesoraNombre: 'Diseño',
      leadLag: -1,
    },
    subactividades: [],
  },
];

describe('DependenciasPanel', () => {
  it('muestra dependencias FS, errores de ciclo y permite quitar', async () => {
    const onQuitar = vi.fn();
    render(
      <DependenciasPanel
        actividades={actividades}
        puedeEditar={true}
        proyectoFinalizado={false}
        isLoading={false}
        errorMessage="La dependencia genera un ciclo"
        onConfigurar={vi.fn()}
        onQuitar={onQuitar}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('La dependencia genera un ciclo');
    expect(screen.getByText('-1d (lead)')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Quitar dependencia de 2'));
    expect(onQuitar).toHaveBeenCalledWith('2');
  });
});
