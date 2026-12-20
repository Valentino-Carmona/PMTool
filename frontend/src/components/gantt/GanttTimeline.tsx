import { Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ActividadResponse, ProyectoDetalleResponse } from '../../types/pmtool';
import { aplanarActividades } from '../../utils/edtUtils';
import { calcularDiasEntre, formatearFecha, formatearLeadLag } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';

interface GanttTimelineProps {
  proyecto: ProyectoDetalleResponse;
  puedePlanificar: boolean;
  onPlanificarClick?: () => void;
}

const BAR_COLOR: Record<ActividadResponse['estado'], string> = {
  PLANIFICADA: 'bg-[var(--color-bg-muted)] border-[var(--color-text-secondary)]',
  EN_EJECUCION: 'bg-[var(--color-status-warning-dim)] border-[var(--color-status-warning)]',
  COMPLETADA: 'bg-[var(--color-status-success-dim)] border-[var(--color-status-success)]',
};

export function GanttTimeline({
  proyecto,
  puedePlanificar,
  onPlanificarClick,
}: GanttTimelineProps) {
  if (!proyecto.fechaInicioPlanificada || !proyecto.fechaFinPlanificada) {
    return (
      <EmptyState
        title="Cronograma sin planificar"
        description="Este proyecto todavía está en estado PLANIFICADO. Definí una fecha de inicio para calcular recursivamente el cronograma EDT y habilitar la vista Gantt."
        action={
          puedePlanificar && onPlanificarClick ? (
            <Button variant="primary" onClick={onPlanificarClick}>
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Planificar proyecto
            </Button>
          ) : undefined
        }
      />
    );
  }

  const filas = aplanarActividades(proyecto.actividades).filter(
    (item) => item.actividad.fechaInicioPlanificada && item.actividad.fechaFinPlanificada,
  );

  if (filas.length === 0) {
    return (
      <EmptyState
        title="No hay actividades para graficar"
        description="Agregá actividades al proyecto para visualizar sus barras temporales en el cronograma."
      />
    );
  }

  const inicioProyecto = proyecto.fechaInicioPlanificada;
  const finProyecto = proyecto.fechaFinPlanificada;
  const duracionTotalDias = Math.max(1, calcularDiasEntre(inicioProyecto, finProyecto) + 1);

  const marcadores = [
    { label: formatearFecha(inicioProyecto), pos: 0 },
    {
      label: `${Math.round(duracionTotalDias / 2)}d`,
      pos: 50,
    },
    { label: formatearFecha(finProyecto), pos: 100 },
  ];

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-text-tertiary)] bg-[var(--color-bg-muted)] px-4 py-3">
        <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
          Timeline planificado ({duracionTotalDias} días totales)
        </span>
        <div className="flex flex-wrap items-center gap-4 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--color-text-secondary)] bg-[var(--color-bg-muted)]" />
            Planificada
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--color-status-warning)] bg-[var(--color-status-warning-dim)]" />
            En ejecución
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] border border-[var(--color-status-success)] bg-[var(--color-status-success-dim)]" />
            Completada
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="grid grid-cols-[260px_1fr] border-b border-[var(--color-text-tertiary)] px-4 py-2 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
            <span>Actividad (EDT)</span>
            <div className="relative h-4">
              {marcadores.map((m) => (
                <span
                  key={`${m.label}-${m.pos}`}
                  className="absolute top-0 whitespace-nowrap"
                  style={{
                    left: `${m.pos}%`,
                    transform:
                      m.pos === 100
                        ? 'translateX(-100%)'
                        : m.pos === 50
                          ? 'translateX(-50%)'
                          : 'none',
                  }}
                >
                  {m.label}
                </span>
              ))}
            </div>
          </div>

          {filas.map(({ actividad, nivel, esPadre }) => {
            const offset = Math.max(
              0,
              calcularDiasEntre(inicioProyecto, actividad.fechaInicioPlanificada!),
            );
            const span = Math.max(
              1,
              calcularDiasEntre(
                actividad.fechaInicioPlanificada!,
                actividad.fechaFinPlanificada!,
              ) + 1,
            );
            const leftPct = (offset / duracionTotalDias) * 100;
            const widthPct = Math.max(2, (span / duracionTotalDias) * 100);

            return (
              <div
                key={actividad.numeroEDT}
                className="grid grid-cols-[260px_1fr] items-center gap-4 border-b border-[var(--color-text-tertiary)]/50 px-4 py-2.5 last:border-b-0 hover:bg-[var(--color-bg-muted)]/30"
              >
                <div
                  className="flex min-w-0 items-center gap-2"
                  style={{ paddingLeft: `${nivel * 0.85}rem` }}
                >
                  <span className="shrink-0 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                    {actividad.numeroEDT}
                  </span>
                  <Link
                    to={`/proyectos/${proyecto.id}/actividades/${encodeURIComponent(actividad.numeroEDT)}`}
                    className={`truncate text-[var(--text-sm)] no-underline hover:text-[var(--color-accent)] ${
                      esPadre
                        ? 'font-semibold text-[var(--color-text-primary)]'
                        : 'text-[var(--color-text-secondary)]'
                    }`}
                    title={actividad.nombre}
                  >
                    {actividad.nombre}
                  </Link>
                </div>

                <div className="relative h-7 rounded-[var(--radius-sm)] bg-[var(--color-bg-base)]">
                  <div
                    className={`absolute top-1/2 flex -translate-y-1/2 items-center gap-1.5 rounded-[var(--radius-sm)] border px-2 font-[var(--font-mono)] text-[10px] text-[var(--color-text-primary)] ${
                      esPadre ? 'h-3.5 border-[var(--color-accent)] bg-[var(--color-accent-dim)]' : `h-5 ${BAR_COLOR[actividad.estado]}`
                    }`}
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(100 - leftPct, widthPct)}%`,
                    }}
                    title={`${actividad.numeroEDT} ${actividad.nombre}: ${formatearFecha(actividad.fechaInicioPlanificada)} → ${formatearFecha(actividad.fechaFinPlanificada)}${
                      actividad.dependencia
                        ? ` | FS ← ${actividad.dependencia.predecesoraNumeroEdt} (${formatearLeadLag(actividad.dependencia.leadLag)})`
                        : ''
                    }`}
                  >
                    {!esPadre && widthPct > 12 && (
                      <span className="truncate">
                        {actividad.duracionDias}d
                        {actividad.dependencia
                          ? ` · ←${actividad.dependencia.predecesoraNumeroEdt} (${formatearLeadLag(actividad.dependencia.leadLag)})`
                          : ''}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
