import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  accentTop?: boolean;
}

export function Card({ children, accentTop = false, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)] ${
        accentTop ? 'border-t-[var(--color-accent)]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
