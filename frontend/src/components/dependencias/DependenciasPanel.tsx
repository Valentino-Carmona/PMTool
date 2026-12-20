import { useState, type FormEvent } from 'react';
import { ArrowRight, GitBranch, Trash2 } from 'lucide-react';
import type { ActividadResponse } from '../../types/pmtool';
import { aplanarActividades, extraerDependencias } from '../../utils/edtUtils';
import { describirLeadLag, formatearLeadLag } from '../../utils/formatters';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Field, Input, Select } from '../ui/Input';
import { EmptyState } from '../ui/EmptyState';

interface DependenciasPanelProps {
  actividades: ActividadResponse[];
  puedeEditar: boolean;
  proyectoFinalizado: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  onConfigurar: (data: {
    dependienteEdt: string;
    predecesoraEdt: string;
    leadLag: number;
  }) => void;
  onQuitar: (dependienteEdt: string) => void;
}

export function DependenciasPanel({
  actividades,
  puedeEditar,
  proyectoFinalizado,
  isLoading,
  errorMessage,
  onConfigurar,
  onQuitar,
}: DependenciasPanelProps) {
  const planas = aplanarActividades(actividades);
  const dependencias = extraerDependencias(actividades);

  const [dependienteEdt, setDependienteEdt] = useState(planas[1]?.actividad.numeroEDT ?? '');
  const [predecesoraEdt, setPredecesoraEdt] = useState(planas[0]?.actividad.numeroEDT ?? '');
  const [leadLag, setLeadLag] = useState('0');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!dependienteEdt || !predecesoraEdt) {
      setLocalError('Seleccioná tanto la actividad dependiente como la predecesora.');
      return;
    }
    const offset = Number(leadLag);
    if (!Number.isInteger(offset)) {
      setLocalError('El valor de lead/lag debe ser un número entero.');
      return;
    }
    setLocalError(null);
    onConfigurar({ dependienteEdt, predecesoraEdt, leadLag: offset });
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[var(--text-lg)]">Tipo de dependencia soportado</h2>
            <p className="mt-1 text-[var(--text-sm)] text-[var(--color-text-secondary)]">
              El dominio de PMTool implementa relaciones <strong>Finish-to-Start (FS)</strong>: cada
              actividad admite como máximo una predecesora directa, con validación automática de
              ciclos.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-dim)] px-2.5 py-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            Finish-to-Start (FS)
          </span>
        </div>

        {(localError || errorMessage) && (
          <div className="mb-4">
            <Alert variant="danger">{localError ?? errorMessage}</Alert>
          </div>
        )}

        {puedeEditar && !proyectoFinalizado && planas.length >= 2 && (
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-4 border-t border-[var(--color-text-tertiary)] pt-4 md:grid-cols-4 md:items-end"
          >
            <Field id="dep-predecesora" label="Actividad predecesora (A)">
              <Select
                id="dep-predecesora"
                value={predecesoraEdt}
                onChange={(e) => setPredecesoraEdt(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {planas.map(({ actividad }) => (
                  <option key={actividad.numeroEDT} value={actividad.numeroEDT}>
                    {actividad.numeroEDT} — {actividad.nombre}
                  </option>
                ))}
              </Select>
            </Field>

            <Field id="dep-dependiente" label="Actividad dependiente (B)">
              <Select
                id="dep-dependiente"
                value={dependienteEdt}
                onChange={(e) => setDependienteEdt(e.target.value)}
              >
                <option value="">Seleccionar...</option>
                {planas.map(({ actividad }) => (
                  <option key={actividad.numeroEDT} value={actividad.numeroEDT}>
                    {actividad.numeroEDT} — {actividad.nombre}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              id="dep-leadlag"
              label="Lead / Lag (días)"
              hint="Negativo = adelanto · Positivo = retraso"
            >
              <Input
                id="dep-leadlag"
                type="number"
                step={1}
                value={leadLag}
                onChange={(e) => setLeadLag(e.target.value)}
              />
            </Field>

            <Button type="submit" variant="primary" disabled={isLoading} className="w-full md:w-auto">
              {isLoading ? 'Guardando...' : 'Asignar / Reemplazar'}
            </Button>
          </form>
        )}
      </Card>

      {dependencias.length === 0 ? (
        <EmptyState
          title="Sin dependencias configuradas"
          description="Definí relaciones Finish-to-Start entre actividades para encadenar sus fechas planificadas y controlar el orden de ejecución."
        />
      ) : (
        <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]">
          <div className="border-b border-[var(--color-text-tertiary)] bg-[var(--color-bg-muted)] px-4 py-2.5 font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Dependencias existentes ({dependencias.length})
          </div>
          {dependencias.map((dep) => (
            <div
              key={`${dep.predecesoraNumeroEdt}-${dep.dependienteNumeroEdt}`}
              className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-text-tertiary)] px-4 py-3.5 last:border-b-0"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-[var(--radius-sm)] border border-[var(--color-accent)] bg-[var(--color-accent-dim)] px-1.5 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                  FS
                </span>
                <span className="font-[var(--font-mono)] text-[var(--text-sm)] text-[var(--color-text-primary)]">
                  {dep.predecesoraNumeroEdt}
                </span>
                <span className="text-[var(--text-sm)] text-[var(--color-text-secondary)]">
                  {dep.predecesoraNombre}
                </span>
                <ArrowRight className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
                <span className="font-[var(--font-mono)] text-[var(--text-sm)] text-[var(--color-text-primary)]">
                  {dep.dependienteNumeroEdt}
                </span>
                <span className="text-[var(--text-sm)] text-[var(--color-text-secondary)]">
                  {dep.dependienteNombre}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className="rounded-[var(--radius-sm)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-2 py-0.5 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]"
                  title={describirLeadLag(dep.leadLag)}
                >
                  {formatearLeadLag(dep.leadLag)}
                </span>
                {puedeEditar && !proyectoFinalizado && dep.dependienteEstado !== 'COMPLETADA' && (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => onQuitar(dep.dependienteNumeroEdt)}
                    disabled={isLoading}
                    aria-label={`Quitar dependencia de ${dep.dependienteNumeroEdt}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Quitar
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
