import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { proyectosApi } from '../api/proyectosApi';
import { ApiError } from '../api/client';
import { useRole } from '../context/RoleContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Field, Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { StatusBadge } from '../components/ui/StatusBadge';

export function CrearProyectoPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { puedeGestionarPortafolio } = useRole();

  const [nombre, setNombre] = useState('');
  const [horasEstimadas, setHorasEstimadas] = useState('400');
  const [presupuesto, setPresupuesto] = useState('120000');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const crearMutation = useMutation({
    mutationFn: () =>
      proyectosApi.crear({
        nombre: nombre.trim(),
        horasEstimadas: Number(horasEstimadas),
        presupuesto: Number(presupuesto),
      }),
    onSuccess: (proyecto) => {
      void queryClient.invalidateQueries({ queryKey: ['portafolio'] });
      navigate(`/proyectos/${proyecto.id}`);
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setErrorMsg(err.message);
        setFieldErrors(err.validationErrors ?? {});
      } else {
        setErrorMsg('No se pudo crear el proyecto.');
      }
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (!nombre.trim()) {
      nextFieldErrors.nombre = 'El nombre del proyecto es obligatorio.';
    }
    const horas = Number(horasEstimadas);
    if (!Number.isInteger(horas) || horas <= 0) {
      nextFieldErrors.horasEstimadas = 'Debe ser un entero mayor a cero.';
    }
    const monto = Number(presupuesto);
    if (Number.isNaN(monto) || monto < 0) {
      nextFieldErrors.presupuesto = 'El presupuesto no puede ser negativo.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    crearMutation.mutate();
  };

  return (
    <div className="page-container py-8">
      <PageHeader
        kicker="Gerente de Portafolio · Alta"
        title="Crear nuevo proyecto"
        subtitle="Registrá un proyecto único en el portafolio. La fecha de inicio se define luego al planificar su estructura EDT."
        backTo="/"
        backLabel="Volver al portafolio"
      />

      {!puedeGestionarPortafolio && (
        <div className="mb-6">
          <Alert variant="warning" title="Acción restringida por rol">
            Para crear proyectos cambiá el rol activo a <strong>Gerente de Portafolio</strong> o{' '}
            <strong>Vista completa</strong> en la barra superior.
          </Alert>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6">
          <Alert variant="danger">{errorMsg}</Alert>
        </div>
      )}

      <Card accentTop className="max-w-2xl p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field id="proyecto-nombre" label="Nombre del proyecto *" error={fieldErrors.nombre}>
              <Input
                id="proyecto-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej.: Plataforma Analítica 2026"
                disabled={!puedeGestionarPortafolio || crearMutation.isPending}
                required
              />
            </Field>

            <Field
              id="proyecto-codigo-preview"
              label="Código asignado"
              hint="Se genera automáticamente al persistir."
            >
              <Input id="proyecto-codigo-preview" value="PRY-Auto" disabled readOnly />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="proyecto-horas"
              label="Horas estimadas *"
              error={fieldErrors.horasEstimadas}
            >
              <Input
                id="proyecto-horas"
                type="number"
                min={1}
                step={1}
                value={horasEstimadas}
                onChange={(e) => setHorasEstimadas(e.target.value)}
                disabled={!puedeGestionarPortafolio || crearMutation.isPending}
                required
              />
            </Field>

            <Field
              id="proyecto-presupuesto"
              label="Presupuesto (ARS) *"
              error={fieldErrors.presupuesto}
            >
              <Input
                id="proyecto-presupuesto"
                type="number"
                min={0}
                step="any"
                value={presupuesto}
                onChange={(e) => setPresupuesto(e.target.value)}
                disabled={!puedeGestionarPortafolio || crearMutation.isPending}
                required
              />
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] px-4 py-3">
            <div className="flex items-start gap-2.5 text-[var(--text-sm)] text-[var(--color-text-secondary)]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" aria-hidden="true" />
              <span>
                El proyecto se crea en estado inicial <strong>PLANIFICADO</strong> y sin fecha de
                inicio. Luego se planifica desde su vista de detalle.
              </span>
            </div>
            <StatusBadge estado="PLANIFICADO" />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[var(--color-text-tertiary)] pt-4">
            <Button variant="ghost" onClick={() => navigate('/')}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={!puedeGestionarPortafolio || crearMutation.isPending}
            >
              {crearMutation.isPending ? 'Creando...' : 'Crear proyecto'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
