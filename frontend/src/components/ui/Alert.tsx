import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';

type AlertVariant = 'danger' | 'success' | 'warning' | 'info';

interface AlertProps {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  onDismiss?: () => void;
}

const ALERT_META: Record<AlertVariant, { classes: string; Icon: typeof AlertCircle }> = {
  danger: {
    classes:
      'border-[var(--color-status-danger)] bg-[var(--color-status-danger-dim)] text-[var(--color-status-danger)]',
    Icon: AlertCircle,
  },
  success: {
    classes:
      'border-[var(--color-status-success)] bg-[var(--color-status-success-dim)] text-[var(--color-status-success)]',
    Icon: CheckCircle2,
  },
  warning: {
    classes:
      'border-[var(--color-status-warning)] bg-[var(--color-status-warning-dim)] text-[var(--color-status-warning)]',
    Icon: AlertCircle,
  },
  info: {
    classes:
      'border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-text-primary)]',
    Icon: Info,
  },
};

export function Alert({ variant = 'info', title, children, onDismiss }: AlertProps) {
  const { classes, Icon } = ALERT_META[variant];
  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      aria-live={variant === 'danger' ? 'assertive' : 'polite'}
      className={`flex items-start justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-[var(--text-sm)] ${classes}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          {title && <p className="mb-0.5 font-semibold">{title}</p>}
          <div className="text-[var(--color-text-primary)]">{children}</div>
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="cursor-pointer rounded-[var(--radius-sm)] p-1 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
