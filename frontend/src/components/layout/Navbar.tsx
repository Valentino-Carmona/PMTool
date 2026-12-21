import { Layers, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useRole } from '../../context/RoleContext';
import type { RolActivo } from '../../types/pmtool';

const ROLE_OPTIONS: { value: RolActivo; label: string }[] = [
  { value: 'COMPLETO', label: 'Vista completa' },
  { value: 'GERENTE_PORTAFOLIO', label: 'Gerente de Portafolio' },
  { value: 'GERENTE_PROYECTO', label: 'Gerente de Proyecto' },
];

export function Navbar() {
  const { pathname } = useLocation();
  const { rol, setRol } = useRole();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)]">
      <div className="page-container flex min-h-[60px] flex-wrap items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-[var(--font-sans)] text-[var(--text-lg)] font-semibold tracking-[var(--tracking-tight)] text-[var(--color-text-primary)] no-underline"
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)]">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            PMTool
          </Link>

          <nav aria-label="Navegación principal" className="flex items-center gap-1">
            <Link
              to="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`rounded-[var(--radius-sm)] px-3 py-1.5 font-[var(--font-mono)] text-[var(--text-sm)] no-underline transition-colors ${
                pathname === '/'
                  ? 'border border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)]'
                  : 'border border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              Portafolio
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)] sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-accent)]" aria-hidden="true" />
            Rol activo
          </span>
          <label htmlFor="role-selector" className="sr-only">
            Seleccionar rol activo
          </label>
          <select
            id="role-selector"
            value={rol}
            onChange={(e) => setRol(e.target.value as RolActivo)}
            className="min-h-[34px] cursor-pointer rounded-[var(--radius-sm)] border border-[var(--color-text-secondary)] bg-[var(--color-bg-raised)] px-2.5 py-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-primary)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
