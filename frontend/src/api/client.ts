import type { ErrorResponse } from '../types/pmtool';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1';

export class ApiError extends Error {
  public readonly status: number;
  public readonly validationErrors?: Record<string, string>;

  constructor(message: string, status: number, validationErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let errorMessage = `Error HTTP ${response.status}`;
    let validationErrors: Record<string, string> | undefined;

    try {
      const data = (await response.json()) as Partial<ErrorResponse>;
      if (data.message) {
        errorMessage = data.message;
      }
      if (data.validationErrors) {
        validationErrors = data.validationErrors;
      }
    } catch {
      // Mantiene el mensaje genérico cuando la respuesta no trae JSON
    }

    throw new ApiError(errorMessage, response.status, validationErrors);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
