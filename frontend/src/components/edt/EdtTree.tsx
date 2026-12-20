import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  GitBranch,
  Play,
  Plus,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ActividadResponse } from '../../types/pmtool';
import { formatearFecha, formatearLeadLag } from '../../utils/formatters';
import { StatusBadge } from '../ui/StatusBadge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

interface EdtTreeProps {
  proyectoId: string;
  actividades: ActividadResponse[];
  puedeEditar: boolean;
  proyectoFinalizado: boolean;
  isActionPending: boolean;
  onAgregarSubactividad: (actividad: ActividadResponse) => void;
  onActivar: (numeroEdt: string) => void;
  onFinalizar: (numeroEdt: string) => void;
  onCrearRaiz?: () => void;
}

export function EdtTree({
  proyectoId,
  actividades,
  puedeEditar,
  proyectoFinalizado,
  isActionPending,
  onAgregarSubactividad,
  onActivar,
  onFinalizar,
  onCrearRaiz,
}: EdtTreeProps) {
  const [colapsadas, setColapsadas] = useState<Set<string>>(() => new Set());

  const toggleNodo = (edt: string) => {
    setColapsadas((prev) => {
      const next = new Set(prev);
      if (next.has(edt)) {
        next.delete(edt);
      } else {
        next.add(edt);
      }
      return next;
    });
  };

  if (actividades.length === 0) {
    return (
      <EmptyState
        title="Sin actividades registradas"
        description="Agregá la primera actividad principal para construir la estructura EDT de este proyecto."
        action={
          puedeEditar && !proyectoFinalizado && onCrearRaiz ? (
            <Button variant="primary" onClick={onCrearRaiz}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nueva actividad
            </Button>
          ) : undefined
        }
      />
    );
  }

  const renderNodo = (actividad: ActividadResponse, nivel: number) => {
    const tieneHijos = actividad.subactividades.length > 0;
    const estaColapsada = colapsadas.has(actividad.numeroEDT);

    return (
      <div key={actividad.numeroEDT} className="border-b border-[var(--color-text-tertiary)] last:border-b-0">
        <div
          className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--color-bg-muted)]/45 lg:flex-row lg:items-center lg:justify-between"
          style={{ paddingLeft: `${1 + nivel * 1.5}rem` }}
        >
          <div className="flex min-w-0 items-start gap-2.5">
            {tieneHijos ? (
              <button
                type="button"
                onClick={() => toggleNodo(actividad.numeroEDT)}
                aria-label={
                  estaColapsada
                    ? `Expandir actividad ${actividad.numeroEDT}`
                    : `Colapsar actividad ${actividad.numeroEDT}`
                }
                aria-expanded={!estaColapsada}
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                {estaColapsada ? (
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            ) : (
              <span
                className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center text-[var(--color-text-tertiary)]"
                aria-hidden="true"
              >
                •
              </span>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-1.5 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                  {actividad.numeroEDT}
                </span>
                <Link
                  to={`/proyectos/${proyectoId}/actividades/${encodeURIComponent(actividad.numeroEDT)}`}
                  className="font-medium text-[var(--color-text-primary)] no-underline hover:text-[var(--color-accent)]"
                >
                  {actividad.nombre}
                </Link>
                <StatusBadge estado={actividad.estado} />
                {actividad.dependencia && (
                  <span
                    className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-2 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]"
                    title={`Depende de ${actividad.dependencia.predecesoraNumeroEdt} (${actividad.dependencia.predecesoraNombre})`}
                  >
                    <GitBranch className="h-3 w-3 text-[var(--color-accent)]" aria-hidden="true" />
                    FS ← {actividad.dependencia.predecesoraNumeroEdt}{' '}
                    {formatearLeadLag(actividad.dependencia.leadLag)}
                  </span>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
                <span>Duración: {actividad.duracionDias}d</span>
                <span>
                  Plan: {formatearFecha(actividad.fechaInicioPlanificada)} →{' '}
                  {formatearFecha(actividad.fechaFinPlanificada)}
                </span>
                <span>
                  Real: {formatearFecha(actividad.fechaInicioReal)} →{' '}
                  {formatearFecha(actividad.fechaFinReal)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pl-8 lg:pl-0">
            {puedeEditar && !proyectoFinalizado && actividad.estado !== 'COMPLETADA' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onAgregarSubactividad(actividad)}
                disabled={isActionPending}
                title="Agregar subactividad"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Sub
              </Button>
            )}
            {puedeEditar && !proyectoFinalizado && actividad.estado === 'PLANIFICADA' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onActivar(actividad.numeroEDT)}
                disabled={isActionPending}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Activar
              </Button>
            )}
            {puedeEditar && !proyectoFinalizado && actividad.estado === 'EN_EJECUCION' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onFinalizar(actividad.numeroEDT)}
                disabled={isActionPending}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Completar
              </Button>
            )}
            <Link
              to={`/proyectos/${proyectoId}/actividades/${encodeURIComponent(actividad.numeroEDT)}`}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] px-2.5 py-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)] no-underline hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            >
              Detalle
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {tieneHijos && !estaColapsada && (
          <div>{actividad.subactividades.map((sub) => renderNodo(sub, nivel + 1))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]">
      <div className="flex items-center justify-between border-b border-[var(--color-text-tertiary)] bg-[var(--color-bg-muted)] px-4 py-2.5 font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
        <span>Jerarquía EDT (código · nombre · estado · fechas)</span>
        <span>Acciones</span>
      </div>
      {actividades.map((act) => renderNodo(act, 0))}
    </div>
  );
}
