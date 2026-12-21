import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Coins, FolderKanban, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { proyectosApi } from '../api/proyectosApi';
import { ApiError } from '../api/client';
import { useRole } from '../context/RoleContext';
import type { EstadoProyecto, ProyectoResumenResponse } from '../types/pmtool';
import { formatearFecha, formatearHoras, formatearMoneda } from '../utils/formatters';
import { calcularProgresoPorcentaje } from '../utils/edtUtils';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Input, Select } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export function PortafolioPage() {
  const queryClient = useQueryClient();
  const { puedeGestionarPortafolio } = useRole();

  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<'TODOS' | EstadoProyecto>('TODOS');
  const [proyectoAEliminar, setProyectoAEliminar] = useState<ProyectoResumenResponse | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const { data: portafolio, isLoading, isError, error } = useQuery({
    queryKey: ['portafolio'],
    queryFn: () => proyectosApi.obtenerPortafolio(),
  });

  const eliminarMutation = useMutation({
    mutationFn: (id: string) => proyectosApi.eliminar(id),
    onSuccess: () => {
      setProyectoAEliminar(null);
      setFeedbackError(null);
      void queryClient.invalidateQueries({ queryKey: ['portafolio'] });
    },
    onError: (err) => {
      setFeedbackError(err instanceof ApiError ? err.message : 'No se pudo eliminar el proyecto.');
      setProyectoAEliminar(null);
    },
  });

  const proyectosFiltrados = useMemo(() => {
    const lista = portafolio?.proyectos ?? [];
    const term = busqueda.trim().toLowerCase();
    return lista.filter((p) => {
      const matchEstado = estadoFiltro === 'TODOS' || p.estado === estadoFiltro;
      const matchNombre =
        !term ||
        p.nombre.toLowerCase().includes(term) ||
        (p.codigo?.toLowerCase().includes(term) ?? false);
      return matchEstado && matchNombre;
    });
  }, [portafolio, busqueda, estadoFiltro]);

  return (
    <div className="page-container py-8">
      <PageHeader
        kicker="PMTool · Portafolio"
        title="Portafolio de proyectos"
        subtitle="Supervisión centralizada de proyectos, presupuestos, horas estimadas y estado de ejecución."
        actions={
          puedeGestionarPortafolio ? (
            <Link
              to="/proyectos/nuevo"
              className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-dim)] px-4 py-2 font-[var(--font-mono)] text-[var(--text-sm)] font-medium text-[var(--color-accent)] no-underline transition-colors hover:border-[var(--color-accent-hover)] hover:text-[var(--color-accent-hover)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nuevo proyecto
            </Link>
          ) : (
            <span className="rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)] px-3 py-1.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
              Crear proyectos requiere rol Gerente de Portafolio
            </span>
          )
        }
      />

      {(isError || feedbackError) && (
        <div className="mb-6">
          <Alert variant="danger" onDismiss={() => setFeedbackError(null)}>
            {feedbackError ??
              (error instanceof ApiError
                ? error.message
                : 'No se pudo conectar con la API de PMTool.')}
          </Alert>
        </div>
      )}

      {/* KPIs */}
      <section aria-label="Métricas del portafolio" className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card accentTop className="p-5">
          <div className="flex items-center justify-between">
            <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
              Total proyectos
            </span>
            <FolderKanban className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-[var(--font-mono)] text-[var(--text-3xl)] font-medium text-[var(--color-text-primary)]">
            {isLoading ? '—' : (portafolio?.totalProyectos ?? 0)}
          </p>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
            {isLoading
              ? 'Cargando...'
              : `${portafolio?.planificados ?? 0} planif. · ${portafolio?.enCurso ?? 0} en curso · ${portafolio?.finalizados ?? 0} finaliz.`}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
              Presupuesto total
            </span>
            <Coins className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-[var(--font-mono)] text-[var(--text-2xl)] font-medium text-[var(--color-text-primary)]">
            {isLoading ? '—' : formatearMoneda(portafolio?.presupuestoTotal ?? 0)}
          </p>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
            Inversión acumulada del portafolio
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
              Horas estimadas
            </span>
            <Clock className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-[var(--font-mono)] text-[var(--text-2xl)] font-medium text-[var(--color-text-primary)]">
            {isLoading ? '—' : formatearHoras(portafolio?.horasEstimadasTotales ?? 0)}
          </p>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
            Esfuerzo total planificado
          </p>
        </Card>
      </section>

      {/* Filtros */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
            aria-hidden="true"
          />
          <label htmlFor="buscar-proyecto" className="sr-only">
            Buscar proyecto por nombre o código
          </label>
          <Input
            id="buscar-proyecto"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre o código (ej.: PRY-001)..."
            className="pl-9"
          />
        </div>

        <div className="sm:w-56">
          <label htmlFor="filtro-estado" className="sr-only">
            Filtrar por estado
          </label>
          <Select
            id="filtro-estado"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value as 'TODOS' | EstadoProyecto)}
          >
            <option value="TODOS">Todos los estados</option>
            <option value="PLANIFICADO">PLANIFICADO</option>
            <option value="EN_CURSO">EN_CURSO</option>
            <option value="FINALIZADO">FINALIZADO</option>
          </Select>
        </div>
      </div>

      {/* Listado */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-32 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]"
            />
          ))}
        </div>
      ) : proyectosFiltrados.length === 0 ? (
        <EmptyState
          title="No se encontraron proyectos"
          description={
            portafolio?.totalProyectos
              ? 'Probá limpiando los filtros de búsqueda o estado.'
              : 'Todavía no hay proyectos en el portafolio. Creá el primero para comenzar.'
          }
          action={
            puedeGestionarPortafolio && !portafolio?.totalProyectos ? (
              <Link
                to="/proyectos/nuevo"
                className="inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-dim)] px-4 py-2 font-[var(--font-mono)] text-[var(--text-sm)] text-[var(--color-accent)] no-underline"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nuevo proyecto
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {proyectosFiltrados.map((proyecto) => {
            const progreso = calcularProgresoPorcentaje(
              proyecto.actividadesCompletadas,
              proyecto.totalActividades,
            );
            return (
              <Card
                key={proyecto.id}
                className="p-5 transition-colors hover:border-[var(--color-text-secondary)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2.5">
                      <span className="rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-2 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                        {proyecto.codigo ?? 'PRY-—'}
                      </span>
                      <StatusBadge estado={proyecto.estado} />
                    </div>
                    <h2 className="text-[var(--text-xl)]">
                      <Link
                        to={`/proyectos/${proyecto.id}`}
                        className="text-[var(--color-text-primary)] no-underline hover:text-[var(--color-accent)]"
                      >
                        {proyecto.nombre}
                      </Link>
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/proyectos/${proyecto.id}`}
                      className="inline-flex min-h-[34px] items-center rounded-[var(--radius-sm)] border border-[var(--color-text-secondary)] bg-[var(--color-bg-base)] px-3 py-1.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-primary)] no-underline hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
                    >
                      Abrir proyecto
                    </Link>
                    {puedeGestionarPortafolio && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setProyectoAEliminar(proyecto)}
                        aria-label={`Eliminar proyecto ${proyecto.nombre}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[var(--color-text-tertiary)] pt-4 font-[var(--font-mono)] text-[var(--text-xs)] sm:grid-cols-4">
                  <div>
                    <span className="block text-[var(--color-text-secondary)]">Presupuesto</span>
                    <span className="mt-0.5 block text-[var(--color-text-primary)]">
                      {formatearMoneda(proyecto.presupuesto)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[var(--color-text-secondary)]">Horas estimadas</span>
                    <span className="mt-0.5 block text-[var(--color-text-primary)]">
                      {formatearHoras(proyecto.totalHorasEstimadas)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[var(--color-text-secondary)]">
                      <Calendar className="mr-1 inline h-3 w-3" aria-hidden="true" />
                      Planificado
                    </span>
                    <span className="mt-0.5 block text-[var(--color-text-primary)]">
                      {formatearFecha(proyecto.fechaInicioPlanificada)} →{' '}
                      {formatearFecha(proyecto.fechaFinPlanificada)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[var(--color-text-secondary)]">
                      Progreso EDT ({proyecto.actividadesCompletadas}/{proyecto.totalActividades})
                    </span>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-bg-muted)]">
                        <div
                          className="h-full bg-[var(--color-status-success)] transition-all"
                          style={{ width: `${progreso}%` }}
                        />
                      </div>
                      <span className="text-[var(--color-text-primary)]">{progreso}%</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={proyectoAEliminar !== null}
        onClose={() => setProyectoAEliminar(null)}
        title="Eliminar proyecto"
        subtitle="Esta acción elimina el proyecto y toda su estructura EDT asociada."
      >
        <p className="text-[var(--text-sm)] text-[var(--color-text-secondary)]">
          ¿Confirmás eliminar{' '}
          <strong className="text-[var(--color-text-primary)]">{proyectoAEliminar?.nombre}</strong>{' '}
          ({proyectoAEliminar?.codigo})?
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button
            variant="ghost"
            onClick={() => setProyectoAEliminar(null)}
            disabled={eliminarMutation.isPending}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={() => proyectoAEliminar && eliminarMutation.mutate(proyectoAEliminar.id)}
            disabled={eliminarMutation.isPending}
          >
            {eliminarMutation.isPending ? 'Eliminando...' : 'Eliminar'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
