import { useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Alert } from '../ui/Alert';
import { Field, Input } from '../ui/Input';
import { Modal } from '../ui/Modal';

interface CrearActividadModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  submitLabel: string;
  isLoading: boolean;
  errorMessage: string | null;
  onSubmit: (data: { nombre: string; duracionDias: number }) => void;
}

export function CrearActividadModal({
  open,
  onClose,
  title,
  subtitle,
  submitLabel,
  isLoading,
  errorMessage,
  onSubmit,
}: CrearActividadModalProps) {
  const [nombre, setNombre] = useState('');
  const [duracionDias, setDuracionDias] = useState('3');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nombreLimpio = nombre.trim();
    const duracion = Number(duracionDias);

    if (!nombreLimpio) {
      setLocalError('El nombre de la actividad es obligatorio.');
      return;
    }
    if (!Number.isInteger(duracion) || duracion < 0) {
      setLocalError('La duración debe ser un número entero mayor o igual a cero.');
      return;
    }

    setLocalError(null);
    onSubmit({ nombre: nombreLimpio, duracionDias: duracion });
  };

  const handleClose = () => {
    setNombre('');
    setDuracionDias('3');
    setLocalError(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {(localError || errorMessage) && (
          <Alert variant="danger">{localError ?? errorMessage}</Alert>
        )}

        <Field
          id="actividad-nombre"
          label="Nombre de la actividad"
          hint="El número EDT y el estado inicial PLANIFICADA se asignan automáticamente."
        >
          <Input
            id="actividad-nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej.: Diseño de API REST"
            autoFocus
            required
          />
        </Field>

        <Field
          id="actividad-duracion"
          label="Duración estimada (días)"
          hint="Usá 0 si se trata de una actividad agrupadora (fase) o hito."
        >
          <Input
            id="actividad-duracion"
            type="number"
            min={0}
            step={1}
            value={duracionDias}
            onChange={(e) => setDuracionDias(e.target.value)}
            required
          />
        </Field>

        <div className="mt-2 flex items-center justify-end gap-2.5">
          <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Guardando...' : submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
