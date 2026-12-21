import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, GitBranch, Play, Plus, Trash2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { proyectosApi } from '../api/proyectosApi';
import { actividadesApi } from '../api/actividadesApi';
import { ApiError } from '../api/client';
import { useRole } from '../context/RoleContext';
import { aplanarActividades, buscarActividadPorEdt } from '../utils/edtUtils';
import { describirLeadLag, formatearFecha, formatearLeadLag } from '../utils/formatters';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Alert } from '../components/ui/Alert';
import { Field, Input, Select } from '../components/ui/Input';
import { CrearActividadModal } from '../components/edt/CrearActividadModal';

export function ActividadDetallePage() {
  const { id = '', edt = '' } = useParams<{ id: string; edt: string }>();
  const numeroEdt = decodeURIComponent(edt);
  const queryClient = useQueryClient();
  const { puedeGestionarProyecto } = useRole();

  const [predecesoraEdt, setPredecesoraEdt] = useState('');
  const [leadLag, setLeadLag] = useState('0');
  const [modalSub, setModalSub] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'danger'; msg: string } | null>(
    null,
  );

  const { data: proyecto, isLoading, isError } = useQuery({
    queryKey: ['proyecto', id],
    queryFn: () => proyectosApi.obtenerPorId(id),
    enabled: Boolean(id),
  });

  const refrescar = () => {
    void queryClient.invalidateQueries({ queryKey: ['proyecto', id] });
    void queryClient.invalidateQueries({ queryKey: ['portafolio'] });
  };

  const activarMutation = useMutation({
    mutationFn: () => actividadesApi.activar(id, numeroEdt),
    onSuccess: () => {
      setFeedback({ variant: 'success', msg: 'Actividad activada (EN_EJECUCION).' });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo activar la actividad.',
      }),
  });

  const finalizarMutation = useMutation({
    mutationFn: () => actividadesApi.finalizar(id, numeroEdt),
    onSuccess: () => {
      setFeedback({ variant: 'success', msg: 'Actividad completada (COMPLETADA).' });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo completar la actividad.',
      }),
  });

  const configurarDepMutation = useMutation({
    mutationFn: () =>
      actividadesApi.configurarDependencia(id, numeroEdt, {
        predecesoraNumeroEdt: predecesoraEdt,
        leadLag: Number(leadLag),
      }),
    onSuccess: () => {
      setFeedback({
        variant: 'success',
        msg: 'Dependencia Finish-to-Start actualizada.',
      });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'Error al configurar la dependencia.',
      }),
  });

  const quitarDepMutation = useMutation({
    mutationFn: () => actividadesApi.quitarDependencia(id, numeroEdt),
    onSuccess: () => {
      setFeedback({ variant: 'success', msg: 'Dependencia eliminada.' });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'Error al quitar la dependencia.',
      }),
  });

  const crearSubMutation = useMutation({
    mutationFn: (data: { nombre: string; duracionDias: number }) =>
      actividadesApi.crearSubactividad(id, numeroEdt, data),
    onSuccess: (sub) => {
      setModalSub(false);
      setModalError(null);
      setFeedback({ variant: 'success', msg: `Subactividad ${sub.numeroEDT} creada.` });
      refrescar();
    },
    onError: (err) =>
      setModalError(err instanceof ApiError ? err.message : 'Error al crear subactividad.'),
  });

  if (isLoading) {
    return (
      <div className="page-container py-8">
        <div className="h-40 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]" />
      </div>
    );
  }

  const actividad = proyecto ? buscarActividadPorEdt(proyecto.actividades, numeroEdt) : null;

  if (isError || !proyecto || !actividad) {
    return (
      <div className="page-container py-8">
        <Alert variant="danger">No se encontró la actividad solicitada.</Alert>
      </div>
    );
  }

  const opcionesPredecesora = aplanarActividades(proyecto.actividades).filter(
    (item) => item.actividad.numeroEDT !== actividad.numeroEDT,
  );
  const proyectoFinalizado = proyecto.estado === 'FINALIZADO';

  const handleDepSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!predecesoraEdt) {
      setFeedback({ variant: 'danger', msg: 'Seleccioná una actividad predecesora.' });
      return;
    }
    configurarDepMutation.mutate();
  };

  return (
    <div className="page-container py-8">
      <PageHeader
        kicker={`${proyecto.codigo ?? 'PRY'} · EDT ${actividad.numeroEDT}`}
        title={actividad.nombre}
        subtitle={`Proyecto: ${proyecto.nombre}`}
        backTo={`/proyectos/${proyecto.id}`}
        backLabel="Volver al proyecto"
        badge={<StatusBadge estado={actividad.estado} />}
        actions={
          puedeGestionarProyecto && !proyectoFinalizado && actividad.estado !== 'COMPLETADA' ? (
            <Button
              variant="secondary"
              onClick={() => {
                setModalError(null);
                setModalSub(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nueva subactividad
            </Button>
          ) : undefined
        }
      />

      {feedback && (
        <div className="mb-6">
          <Alert variant={feedback.variant} onDismiss={() => setFeedback(null)}>
            {feedback.msg}
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Datos y fechas */}
        <Card className="p-5">
          <h2 className="mb-4 text-[var(--text-lg)]">Planificación y ejecución</h2>
          <dl className="grid grid-cols-2 gap-4 font-[var(--font-mono)] text-[var(--text-xs)]">
            <div>
              <dt className="text-[var(--color-text-secondary)]">Número EDT</dt>
              <dd className="mt-0.5 text-[var(--text-base)] text-[var(--color-accent)]">
                {actividad.numeroEDT}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Duración estimada</dt>
              <dd className="mt-0.5 text-[var(--text-base)] text-[var(--color-text-primary)]">
                {actividad.duracionDias} días
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Inicio planificado</dt>
              <dd className="mt-0.5 text-[var(--color-text-primary)]">
                {formatearFecha(actividad.fechaInicioPlanificada)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Fin planificado</dt>
              <dd className="mt-0.5 text-[var(--color-text-primary)]">
                {formatearFecha(actividad.fechaFinPlanificada)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Inicio real</dt>
              <dd className="mt-0.5 text-[var(--color-text-primary)]">
                {formatearFecha(actividad.fechaInicioReal)}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--color-text-secondary)]">Fin real</dt>
              <dd className="mt-0.5 text-[var(--color-text-primary)]">
                {formatearFecha(actividad.fechaFinReal)}
              </dd>
            </div>
          </dl>

          {puedeGestionarProyecto && !proyectoFinalizado && (
            <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[var(--color-text-tertiary)] pt-4">
              {actividad.estado === 'PLANIFICADA' && (
                <Button
                  variant="primary"
                  onClick={() => activarMutation.mutate()}
                  disabled={activarMutation.isPending}
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {activarMutation.isPending ? 'Activando...' : 'Activar actividad'}
                </Button>
              )}
              {actividad.estado === 'EN_EJECUCION' && (
                <Button
                  variant="primary"
                  onClick={() => finalizarMutation.mutate()}
                  disabled={finalizarMutation.isPending}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {finalizarMutation.isPending ? 'Completando...' : 'Completar actividad'}
                </Button>
              )}
              {actividad.estado === 'COMPLETADA' && (
                <span className="font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-status-success)]">
                  Actividad completada con fecha real registrada.
                </span>
              )}
            </div>
          )}
        </Card>

        {/* Dependencia FS */}
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[var(--text-lg)]">Dependencia Finish-to-Start</h2>
            <GitBranch className="h-4 w-4 text-[var(--color-accent)]" aria-hidden="true" />
          </div>

          {actividad.dependencia ? (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-base)] p-3.5">
              <div>
                <p className="font-[var(--font-mono)] text-[var(--text-sm)] text-[var(--color-text-primary)]">
                  FS ← {actividad.dependencia.predecesoraNumeroEdt}{' '}
                  <span className="text-[var(--color-text-secondary)]">
                    ({actividad.dependencia.predecesoraNombre})
                  </span>
                </p>
                <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                  {formatearLeadLag(actividad.dependencia.leadLag)} —{' '}
                  {describirLeadLag(actividad.dependencia.leadLag)}
                </p>
              </div>
              {puedeGestionarProyecto && !proyectoFinalizado && actividad.estado !== 'COMPLETADA' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => quitarDepMutation.mutate()}
                  disabled={quitarDepMutation.isPending}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Quitar
                </Button>
              )}
            </div>
          ) : (
            <p className="mb-5 text-[var(--text-sm)] text-[var(--color-text-secondary)]">
              Esta actividad no tiene predecesora configurada.
            </p>
          )}

          {puedeGestionarProyecto && !proyectoFinalizado && actividad.estado !== 'COMPLETADA' && (
            <form onSubmit={handleDepSubmit} className="flex flex-col gap-3.5 border-t border-[var(--color-text-tertiary)] pt-4">
              <Field id="act-pred" label="Asignar / reemplazar predecesora">
                <Select
                  id="act-pred"
                  value={predecesoraEdt}
                  onChange={(e) => setPredecesoraEdt(e.target.value)}
                >
                  <option value="">Seleccionar actividad...</option>
                  {opcionesPredecesora.map((item) => (
                    <option key={item.actividad.numeroEDT} value={item.actividad.numeroEDT}>
                      {item.actividad.numeroEDT} — {item.actividad.nombre}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                id="act-leadlag"
                label="Lead / Lag (días)"
                hint="Negativo = adelanto · Positivo = retraso"
              >
                <Input
                  id="act-leadlag"
                  type="number"
                  step={1}
                  value={leadLag}
                  onChange={(e) => setLeadLag(e.target.value)}
                />
              </Field>
              <Button
                type="submit"
                variant="primary"
                disabled={configurarDepMutation.isPending}
              >
                {configurarDepMutation.isPending ? 'Guardando...' : 'Guardar dependencia'}
              </Button>
            </form>
          )}
        </Card>
      </div>

      {/* Subactividades directas */}
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-[var(--color-text-tertiary)] bg-[var(--color-bg-muted)] px-5 py-3 font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
          Subactividades directas ({actividad.subactividades.length})
        </div>
        {actividad.subactividades.length === 0 ? (
          <p className="px-5 py-6 text-[var(--text-sm)] text-[var(--color-text-secondary)]">
            No tiene subactividades registradas.
          </p>
        ) : (
          <div>
            {actividad.subactividades.map((sub) => (
              <div
                key={sub.numeroEDT}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-text-tertiary)] px-5 py-3 last:border-b-0"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-accent)]">
                    {sub.numeroEDT}
                  </span>
                  <Link
                    to={`/proyectos/${proyecto.id}/actividades/${encodeURIComponent(sub.numeroEDT)}`}
                    className="text-[var(--text-sm)] text-[var(--color-text-primary)] no-underline hover:text-[var(--color-accent)]"
                  >
                    {sub.nombre}
                  </Link>
                  <StatusBadge estado={sub.estado} />
                </div>
                <span className="font-[var(--font-mono)] text-[var(--text-xs)] text-[var(--color-text-secondary)]">
                  {sub.duracionDias}d · {formatearFecha(sub.fechaInicioPlanificada)} →{' '}
                  {formatearFecha(sub.fechaFinPlanificada)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <CrearActividadModal
        open={modalSub}
        onClose={() => {
          setModalSub(false);
          setModalError(null);
        }}
        title={`Nueva subactividad de ${actividad.numeroEDT}`}
        subtitle={actividad.nombre}
        submitLabel="Crear subactividad"
        isLoading={crearSubMutation.isPending}
        errorMessage={modalError}
        onSubmit={(data) => crearSubMutation.mutate(data)}
      />
    </div>
  );
}
