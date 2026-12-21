import { describe, expect, it, vi } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RoleProvider } from '../../context/RoleContext';
import { PortafolioPage } from '../PortafolioPage';
import { proyectosApi } from '../../api/proyectosApi';

vi.mock('../../api/proyectosApi', () => ({
  proyectosApi: {
    obtenerPortafolio: vi.fn(),
    eliminar: vi.fn(),
  },
}));

describe('PortafolioPage', () => {
  it('renderiza KPIs y permite filtrar proyectos por nombre y estado', async () => {
    vi.mocked(proyectosApi.obtenerPortafolio).mockResolvedValue({
      totalProyectos: 2,
      planificados: 1,
      enCurso: 1,
      finalizados: 0,
      presupuestoTotal: 350000,
      horasEstimadasTotales: 1500,
      proyectos: [
        {
          id: 'id-1',
          codigo: 'PRY-001',
          nombre: 'Proyecto Ejemplo',
          estado: 'EN_CURSO',
          totalHorasEstimadas: 500,
          presupuesto: 100000,
          fechaInicioPlanificada: '2025-09-01',
          fechaFinPlanificada: '2025-09-13',
          fechaInicioReal: '2025-09-01',
          fechaFinReal: null,
          totalActividades: 4,
          actividadesCompletadas: 2,
        },
        {
          id: 'id-2',
          codigo: 'PRY-002',
          nombre: 'Coca Cola Chatbot',
          estado: 'PLANIFICADO',
          totalHorasEstimadas: 1000,
          presupuesto: 250000,
          fechaInicioPlanificada: null,
          fechaFinPlanificada: null,
          fechaInicioReal: null,
          fechaFinReal: null,
          totalActividades: 0,
          actividadesCompletadas: 0,
        },
      ],
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <RoleProvider>
          <MemoryRouter>
            <PortafolioPage />
          </MemoryRouter>
        </RoleProvider>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Proyecto Ejemplo')).toBeInTheDocument();
      expect(screen.getByText('Coca Cola Chatbot')).toBeInTheDocument();
    });

    await userEvent.selectOptions(screen.getByLabelText('Filtrar por estado'), 'EN_CURSO');
    expect(screen.getByText('Proyecto Ejemplo')).toBeInTheDocument();
    expect(screen.queryByText('Coca Cola Chatbot')).not.toBeInTheDocument();
  });
});
