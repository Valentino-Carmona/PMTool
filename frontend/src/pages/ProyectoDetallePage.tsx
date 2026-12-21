import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, GanttChart, GitBranch, ListTree, Plus } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { proyectosApi } from '../api/proyectosApi';
import { actividadesApi } from '../api/actividadesApi';
import { ApiError } from '../api/client';
import { useRole } from '../context/RoleContext';
import type { ActividadResponse } from '../types/pmtool';
import { calcularProgresoPorcentaje } from '../utils/edtUtils';
import { formatearFecha, formatearHoras, formatearMoneda } from '../utils/formatters';
import { PageHeader } from '../components/layout/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { Field, Input } from '../components/ui/Input';
import { EdtTree } from '../components/edt/EdtTree';
import { CrearActividadModal } from '../components/edt/CrearActividadModal';
import { GanttTimeline } from '../components/gantt/GanttTimeline';
import { DependenciasPanel } from '../components/dependencias/DependenciasPanel';

type TabKey = 'edt' | 'gantt' | 'dependencias';

export function ProyectoDetallePage() {
  const { id = '' } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { puedeGestionarProyecto } = useRole();

  const [tab, setTab] = useState<TabKey>('edt');
  const [modalPlanificar, setModalPlanificar] = useState(false);
  const [fechaInicio, setFechaInicio] = useState('2025-10-01');
  const [modalNuevaActividad, setModalNuevaActividad] = useState(false);
  const [actividadPadre, setActividadPadre] = useState<ActividadResponse | null>(null);
  const [feedback, setFeedback] = useState<{ variant: 'success' | 'danger'; msg: string } | null>(
    null,
  );
  const [modalError, setModalError] = useState<string | null>(null);

  const {
    data: proyecto,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['proyecto', id],
    queryFn: () => proyectosApi.obtenerPorId(id),
    enabled: Boolean(id),
  });

  const refrescar = () => {
    void queryClient.invalidateQueries({ queryKey: ['proyecto', id] });
    void queryClient.invalidateQueries({ queryKey: ['portafolio'] });
  };

  const planificarMutation = useMutation({
    mutationFn: (fecha: string) => proyectosApi.planificar(id, { fechaInicio: fecha }),
    onSuccess: () => {
      setModalPlanificar(false);
      setModalError(null);
      setFeedback({
        variant: 'success',
        msg: 'Proyecto planificado correctamente. Fechas EDT calculadas.',
      });
      refrescar();
    },
    onError: (err) => setModalError(err instanceof ApiError ? err.message : 'Error al planificar.'),
  });

  const finalizarProyectoMutation = useMutation({
    mutationFn: () => proyectosApi.finalizar(id),
    onSuccess: () => {
      setFeedback({ variant: 'success', msg: 'Proyecto marcado como FINALIZADO.' });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo finalizar el proyecto.',
      }),
  });

  const crearActividadMutation = useMutation({
    mutationFn: (data: { nombre: string; duracionDias: number }) =>
      actividadPadre
        ? actividadesApi.crearSubactividad(id, actividadPadre.numeroEDT, data)
        : actividadesApi.crear(id, data),
    onSuccess: (act) => {
      setModalNuevaActividad(false);
      setActividadPadre(null);
      setModalError(null);
      setFeedback({
        variant: 'success',
        msg: `Actividad ${act.numeroEDT} — "${act.nombre}" creada.`,
      });
      refrescar();
    },
    onError: (err) =>
      setModalError(err instanceof ApiError ? err.message : 'No se pudo crear la actividad.'),
  });

  const activarMutation = useMutation({
    mutationFn: (numeroEdt: string) => actividadesApi.activar(id, numeroEdt),
    onSuccess: (act) => {
      setFeedback({ variant: 'success', msg: `Actividad ${act.numeroEDT} ahora EN_EJECUCION.` });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo activar la actividad.',
      }),
  });

  const completarMutation = useMutation({
    mutationFn: (numeroEdt: string) => actividadesApi.finalizar(id, numeroEdt),
    onSuccess: (act) => {
      setFeedback({ variant: 'success', msg: `Actividad ${act.numeroEDT} COMPLETADA.` });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo completar la actividad.',
      }),
  });

  const configurarDepMutation = useMutation({
    mutationFn: (data: { dependienteEdt: string; predecesoraEdt: string; leadLag: number }) =>
      actividadesApi.configurarDependencia(id, data.dependienteEdt, {
        predecesoraNumeroEdt: data.predecesoraEdt,
        leadLag: data.leadLag,
      }),
    onSuccess: () => {
      setModalError(null);
      setFeedback({
        variant: 'success',
        msg: 'Dependencia Finish-to-Start configurada y cronograma actualizado.',
      });
      refrescar();
    },
    onError: (err) => {
      const msg = err instanceof ApiError ? err.message : 'No se pudo configurar la dependencia.';
      setModalError(msg);
      setFeedback({ variant: 'danger', msg });
    },
  });

  const quitarDepMutation = useMutation({
    mutationFn: (dependienteEdt: string) => actividadesApi.quitarDependencia(id, dependienteEdt),
    onSuccess: () => {
      setModalError(null);
      setFeedback({ variant: 'success', msg: 'Dependencia eliminada.' });
      refrescar();
    },
    onError: (err) =>
      setFeedback({
        variant: 'danger',
        msg: err instanceof ApiError ? err.message : 'No se pudo quitar la dependencia.',
      }),
  });

  if (isLoading) {
    return (
      <div className="page-container py-8">
        <div className="h-40 animate-pulse rounded-[var(--radius-md)] border border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)]" />
      </div>
    );
  }

  if (isError || !proyecto) {
    return (
      <div className="page-container py-8">
        <Alert variant="danger">
          {error instanceof ApiError ? error.message : 'Proyecto no encontrado.'}
        </Alert>
      </div>
    );
  }

  const progreso = calcularProgresoPorcentaje(
    proyecto.actividadesCompletadas,
    proyecto.totalActividades,
  );
  const proyectoFinalizado = proyecto.estado === 'FINALIZADO';
  const hayOperacionPendiente =
    activarMutation.isPending ||
    completarMutation.isPending ||
    finalizarProyectoMutation.isPending ||
    configurarDepMutation.isPending ||
    quitarDepMutation.isPending;

  const handlePlanificarSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!fechaInicio) {
      setModalError('La fecha de inicio es obligatoria.');
      return;
    }
    planificarMutation.mutate(fechaInicio);
  };

  return (
    <div className="page-container py-8">
      <PageHeader
        kicker={`Proyecto · ${proyecto.codigo ?? 'SIN CÓDIGO'}`}
        title={proyecto.nombre}
        subtitle="Estructura jerárquica EDT, cronograma planificado y dependencias Finish-to-Start."
        backTo="/"
        backLabel="Volver al portafolio"
        badge={<StatusBadge estado={proyecto.estado} />}
        actions={
          puedeGestionarProyecto ? (
            <>
              {proyecto.estado === 'PLANIFICADO' && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setModalError(null);
                    setModalPlanificar(true);
                  }}
                >
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  Planificar proyecto
                </Button>
              )}
              {proyecto.estado === 'EN_CURSO' && (
                <Button
                  variant="secondary"
                  onClick={() => finalizarProyectoMutation.mutate()}
                  disabled={finalizarProyectoMutation.isPending}
                >
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-status-success)]" aria-hidden="true" />
                  {finalizarProyectoMutation.isPending ? 'Finalizando...' : 'Finalizar proyecto'}
                </Button>
              )}
              {!proyectoFinalizado && (
                <Button
                  variant="primary"
                  onClick={() => {
                    setActividadPadre(null);
                    setModalError(null);
                    setModalNuevaActividad(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Nueva actividad
                </Button>
              )}
            </>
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

      {/* Métricas del proyecto */}
      <section aria-label="Resumen del proyecto" className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card className="p-4">
          <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Actividades
          </span>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xl)] font-medium">
            {proyecto.actividadesCompletadas}/{proyecto.totalActividades} ({progreso}%)
          </p>
        </Card>
        <Card className="p-4">
          <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Presupuesto
          </span>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xl)] font-medium">
            {formatearMoneda(proyecto.presupuesto)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Horas estimadas
          </span>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-xl)] font-medium">
            {formatearHoras(proyecto.totalHorasEstimadas)}
          </p>
        </Card>
        <Card className="p-4">
          <span className="font-[var(--font-mono)] text-[var(--text-xs)] uppercase tracking-[0.06em] text-[var(--color-text-secondary)]">
            Ventana planificada
          </span>
          <p className="mt-1 font-[var(--font-mono)] text-[var(--text-sm)] font-medium">
            {formatearFecha(proyecto.fechaInicioPlanificada)} →{' '}
            {formatearFecha(proyecto.fechaFinPlanificada)}
          </p>
        </Card>
      </section>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Vistas del proyecto"
        className="mb-6 flex flex-wrap gap-2 border-b border-[var(--color-text-tertiary)] pb-3"
      >
        {(
          [
            { key: 'edt', label: 'Estructura EDT', Icon: ListTree },
            { key: 'gantt', label: 'Cronograma (Gantt)', Icon: GanttChart },
            { key: 'dependencias', label: 'Dependencias FS', Icon: GitBranch },
          ] as const
        ).map(({ key, label, Icon }) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => {
              setModalError(null);
              setTab(key);
            }}
            className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border px-3.5 py-1.5 font-[var(--font-mono)] text-[var(--text-xs)] font-medium transition-colors ${
              tab === key
                ? 'border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)]'
                : 'border-[var(--color-text-tertiary)] bg-[var(--color-bg-raised)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {/* Contenido del tab */}
      {tab === 'edt' && (
        <EdtTree
          proyectoId={proyecto.id}
          actividades={proyecto.actividades}
          puedeEditar={puedeGestionarProyecto}
          proyectoFinalizado={proyectoFinalizado}
          isActionPending={hayOperacionPendiente}
          onAgregarSubactividad={(act) => {
            setActividadPadre(act);
            setModalError(null);
            setModalNuevaActividad(true);
          }}
          onActivar={(edt) => activarMutation.mutate(edt)}
          onFinalizar={(edt) => completarMutation.mutate(edt)}
          onCrearRaiz={() => {
            setActividadPadre(null);
            setModalError(null);
            setModalNuevaActividad(true);
          }}
        />
      )}

      {tab === 'gantt' && (
        <GanttTimeline
          proyecto={proyecto}
          puedePlanificar={puedeGestionarProyecto && proyecto.estado === 'PLANIFICADO'}
          onPlanificarClick={() => {
            setModalError(null);
            setModalPlanificar(true);
          }}
        />
      )}

      {tab === 'dependencias' && (
        <DependenciasPanel
          actividades={proyecto.actividades}
          puedeEditar={puedeGestionarProyecto}
          proyectoFinalizado={proyectoFinalizado}
          isLoading={configurarDepMutation.isPending || quitarDepMutation.isPending}
          errorMessage={modalError}
          onConfigurar={(data) => configurarDepMutation.mutate(data)}
          onQuitar={(edt) => quitarDepMutation.mutate(edt)}
        />
      )}

      {/* Modal planificar */}
      <Modal
        open={modalPlanificar}
        onClose={() => setModalPlanificar(false)}
        title="Planificar proyecto"
        subtitle="Definí la fecha de inicio para calcular recursivamente las fechas EDT y pasar a EN_CURSO."
      >
        <form onSubmit={handlePlanificarSubmit} className="flex flex-col gap-4">
          {modalError && <Alert variant="danger">{modalError}</Alert>}
          <Field id="plan-fecha-inicio" label="Fecha de inicio planificada *">
            <Input
              id="plan-fecha-inicio"
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setModalPlanificar(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={planificarMutation.isPending}>
              {planificarMutation.isPending ? 'Planificando...' : 'Confirmar planificación'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal nueva actividad / subactividad */}
      <CrearActividadModal
        open={modalNuevaActividad}
        onClose={() => {
          setModalNuevaActividad(false);
          setActividadPadre(null);
          setModalError(null);
        }}
        title={
          actividadPadre
            ? `Nueva subactividad de ${actividadPadre.numeroEDT}`
            : 'Nueva actividad principal'
        }
        subtitle={
          actividadPadre
            ? `Padre: ${actividadPadre.nombre}`
            : `Proyecto: ${proyecto.nombre}`
        }
        submitLabel={actividadPadre ? 'Crear subactividad' : 'Crear actividad'}
        isLoading={crearActividadMutation.isPending}
        errorMessage={modalError}
        onSubmit={(data) => crearActividadMutation.mutate(data)}
      />
    </div>
  );
}
