import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PageHeaderProps {
  kicker: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  backLabel?: string;
  badge?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  kicker,
  title,
  subtitle,
  backTo,
  backLabel = 'Volver',
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-8 border-b border-[var(--color-text-tertiary)] pb-6">
      {backTo && (
        <Link
          to={backTo}
          className="mb-4 inline-flex items-center gap-1.5 font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)] no-underline hover:text-[var(--color-accent)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {backLabel}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[var(--tracking-widest)] text-[var(--color-accent)]">
              {kicker}
            </span>
            {badge}
          </div>
          <h1 className="text-[var(--text-3xl)] break-words">{title}</h1>
          {subtitle && (
            <p className="mt-2 max-w-[68ch] text-[var(--text-sm)] text-[var(--color-text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </div>
  );
}
