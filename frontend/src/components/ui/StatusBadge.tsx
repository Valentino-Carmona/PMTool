import { CheckCircle2, CircleDashed, PlayCircle } from 'lucide-react';
import type { EstadoActividad, EstadoProyecto } from '../../types/pmtool';

type StatusValue = EstadoProyecto | EstadoActividad;

interface StatusBadgeProps {
  estado: StatusValue;
}

const STATUS_META: Record<
  StatusValue,
  { label: string; colorClass: string; Icon: typeof CircleDashed }
> = {
  PLANIFICADO: {
    label: 'PLANIFICADO',
    colorClass:
      'border-[var(--color-text-secondary)] bg-[var(--color-bg-muted)] text-[var(--color-text-primary)]',
    Icon: CircleDashed,
  },
  PLANIFICADA: {
    label: 'PLANIFICADA',
    colorClass:
      'border-[var(--color-text-secondary)] bg-[var(--color-bg-muted)] text-[var(--color-text-primary)]',
    Icon: CircleDashed,
  },
  EN_CURSO: {
    label: 'EN_CURSO',
    colorClass:
      'border-[var(--color-status-warning)] bg-[var(--color-status-warning-dim)] text-[var(--color-status-warning)]',
    Icon: PlayCircle,
  },
  EN_EJECUCION: {
    label: 'EN_EJECUCION',
    colorClass:
      'border-[var(--color-status-warning)] bg-[var(--color-status-warning-dim)] text-[var(--color-status-warning)]',
    Icon: PlayCircle,
  },
  FINALIZADO: {
    label: 'FINALIZADO',
    colorClass:
      'border-[var(--color-status-success)] bg-[var(--color-status-success-dim)] text-[var(--color-status-success)]',
    Icon: CheckCircle2,
  },
  COMPLETADA: {
    label: 'COMPLETADA',
    colorClass:
      'border-[var(--color-status-success)] bg-[var(--color-status-success-dim)] text-[var(--color-status-success)]',
    Icon: CheckCircle2,
  },
};

export function StatusBadge({ estado }: StatusBadgeProps) {
  const { label, colorClass, Icon } = STATUS_META[estado];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] font-medium tracking-[0.04em] ${colorClass}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
