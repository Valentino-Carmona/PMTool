import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EdtTree } from '../EdtTree';
import type { ActividadResponse } from '../../../types/pmtool';

const actividades: ActividadResponse[] = [
  {
    numeroEDT: '1',
    nombre: 'Planificación',
    duracionDias: 0,
    estado: 'PLANIFICADA',
    fechaInicioPlanificada: '2025-09-01',
    fechaFinPlanificada: '2025-09-04',
    fechaInicioReal: null,
    fechaFinReal: null,
    dependencia: null,
    subactividades: [
      {
        numeroEDT: '1.1',
        nombre: 'Definir requisitos',
        duracionDias: 3,
        estado: 'PLANIFICADA',
        fechaInicioPlanificada: '2025-09-01',
        fechaFinPlanificada: '2025-09-04',
        fechaInicioReal: null,
        fechaFinReal: null,
        dependencia: null,
        subactividades: [],
      },
    ],
  },
];

describe('EdtTree', () => {
  it('permite colapsar/expandir subactividades y disparar acciones', async () => {
    const onActivar = vi.fn();
    render(
      <MemoryRouter>
        <EdtTree
          proyectoId="p-1"
          actividades={actividades}
          puedeEditar={true}
          proyectoFinalizado={false}
          isActionPending={false}
          onAgregarSubactividad={vi.fn()}
          onActivar={onActivar}
          onFinalizar={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Definir requisitos')).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Colapsar actividad 1'));
    expect(screen.queryByText('Definir requisitos')).not.toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Expandir actividad 1'));
    expect(screen.getByText('Definir requisitos')).toBeInTheDocument();

    const activarButtons = screen.getAllByRole('button', { name: 'Activar' });
    await userEvent.click(activarButtons[1]);
    expect(onActivar).toHaveBeenCalledWith('1.1');
  });
});
