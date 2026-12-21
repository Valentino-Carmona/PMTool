import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { RolActivo } from '../types/pmtool';

const STORAGE_KEY = 'pmtool_rol_activo';

interface RoleContextValue {
  rol: RolActivo;
  setRol: (rol: RolActivo) => void;
  puedeGestionarPortafolio: boolean;
  puedeGestionarProyecto: boolean;
  etiquetaRol: string;
}

const ETIQUETAS: Record<RolActivo, string> = {
  COMPLETO: 'Vista completa',
  GERENTE_PORTAFOLIO: 'Gerente de Portafolio',
  GERENTE_PROYECTO: 'Gerente de Proyecto',
};

const RoleContext = createContext<RoleContextValue | null>(null);

function leerRolInicial(): RolActivo {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'GERENTE_PORTAFOLIO' || saved === 'GERENTE_PROYECTO' || saved === 'COMPLETO') {
      return saved;
    }
  } catch {
    // Fallback seguro cuando localStorage no está disponible
  }
  return 'COMPLETO';
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [rol, setRolState] = useState<RolActivo>(leerRolInicial);

  const setRol = (nuevoRol: RolActivo) => {
    setRolState(nuevoRol);
    try {
      localStorage.setItem(STORAGE_KEY, nuevoRol);
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  const value = useMemo<RoleContextValue>(
    () => ({
      rol,
      setRol,
      puedeGestionarPortafolio: rol === 'COMPLETO' || rol === 'GERENTE_PORTAFOLIO',
      puedeGestionarProyecto: rol === 'COMPLETO' || rol === 'GERENTE_PROYECTO',
      etiquetaRol: ETIQUETAS[rol],
    }),
    [rol],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleContextValue {
  const ctx = useContext(RoleContext);
  if (!ctx) {
    throw new Error('useRole debe usarse dentro de RoleProvider');
  }
  return ctx;
}
