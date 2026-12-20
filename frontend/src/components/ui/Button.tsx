import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)] hover:border-[var(--color-accent-hover)] hover:text-[var(--color-accent-hover)] hover:bg-[rgba(201,169,110,0.26)]',
  secondary:
    'border border-[var(--color-text-secondary)] bg-[var(--color-bg-raised)] text-[var(--color-text-primary)] hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-muted)]',
  danger:
    'border border-[var(--color-status-danger)] bg-[var(--color-status-danger-dim)] text-[var(--color-status-danger)] hover:bg-[rgba(224,117,117,0.24)]',
  ghost:
    'border border-transparent bg-transparent text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[32px] px-3 py-1.5 text-[var(--text-xs)]',
  md: 'min-h-[38px] px-4 py-2 text-[var(--text-sm)]',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] font-[var(--font-mono)] font-medium transition-colors duration-[var(--duration-fast)] disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    />
  );
}
