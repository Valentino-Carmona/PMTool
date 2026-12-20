import type { ReactNode } from 'react';
import { FolderKanban } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)] px-6 py-12 text-center">
      <div className="mb-3 rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-muted)] p-2.5 text-[var(--color-accent)]">
        <FolderKanban className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-[var(--text-lg)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-[var(--text-sm)] text-[var(--color-text-secondary)]">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
