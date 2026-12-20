export function formatearFecha(isoDate: string | null | undefined): string {
  if (!isoDate) {
    return '—';
  }
  const [year, month, day] = isoDate.split('T')[0].split('-');
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}/${month}/${year}`;
}

export function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(monto);
}

export function formatearHoras(horas: number): string {
  return `${new Intl.NumberFormat('es-AR').format(horas)} hs`;
}

export function formatearLeadLag(leadLag: number): string {
  if (leadLag === 0) {
    return '0d';
  }
  return leadLag > 0 ? `+${leadLag}d (lag)` : `${leadLag}d (lead)`;
}

export function describirLeadLag(leadLag: number): string {
  if (leadLag === 0) {
    return 'Sin adelanto ni retraso';
  }
  if (leadLag > 0) {
    return `Retraso (lag) de ${leadLag} ${leadLag === 1 ? 'día' : 'días'}`;
  }
  const abs = Math.abs(leadLag);
  return `Adelanto (lead) de ${abs} ${abs === 1 ? 'día' : 'días'}`;
}

export function calcularDiasEntre(inicioIso: string, finIso: string): number {
  const start = new Date(`${inicioIso.split('T')[0]}T00:00:00Z`).getTime();
  const end = new Date(`${finIso.split('T')[0]}T00:00:00Z`).getTime();
  return Math.round((end - start) / 86_400_000);
}
