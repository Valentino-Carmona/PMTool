import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react';

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]"
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[var(--text-xs)] text-[var(--color-text-secondary)]">{hint}</p>
      )}
      {error && (
        <p className="text-[var(--text-xs)] text-[var(--color-status-danger)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const controlBaseClasses =
  'w-full rounded-[var(--radius-sm)] border border-[var(--color-text-secondary)] bg-[var(--color-bg-base)] px-3 py-2 text-[var(--text-sm)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)]/70 transition-colors focus:border-[var(--color-accent)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50';

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${controlBaseClasses} ${className}`} {...props} />;
}

export function Select({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${controlBaseClasses} ${className}`} {...props}>
      {children}
    </select>
  );
}
