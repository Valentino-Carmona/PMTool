import { describe, expect, it } from 'vitest';
import {
  calcularDiasEntre,
  describirLeadLag,
  formatearFecha,
  formatearHoras,
  formatearLeadLag,
} from '../formatters';

describe('formatters', () => {
  it('formatea fechas ISO a DD/MM/YYYY', () => {
    expect(formatearFecha('2025-10-01')).toBe('01/10/2025');
    expect(formatearFecha(null)).toBe('—');
    expect(formatearFecha(undefined)).toBe('—');
  });

  it('formatea horas y lead/lag correctamente', () => {
    expect(formatearHoras(1200)).toContain('1.200');
    expect(formatearLeadLag(0)).toBe('0d');
    expect(formatearLeadLag(2)).toBe('+2d (lag)');
    expect(formatearLeadLag(-1)).toBe('-1d (lead)');
    expect(describirLeadLag(0)).toBe('Sin adelanto ni retraso');
    expect(describirLeadLag(1)).toBe('Retraso (lag) de 1 día');
    expect(describirLeadLag(-2)).toBe('Adelanto (lead) de 2 días');
  });

  it('calcula días entre fechas ISO', () => {
    expect(calcularDiasEntre('2025-09-01', '2025-09-06')).toBe(5);
  });
});
