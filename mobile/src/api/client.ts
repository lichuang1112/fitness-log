import axios, { AxiosError, type AxiosInstance } from 'axios';

/**
 * Shared HTTP client.
 *
 * Base URL comes from EXPO_PUBLIC_API_URL so the same build works against
 * localhost (emulator), a LAN IP (Expo Go on a phone) or the deployed API.
 * The contract lives in docs/api.md: every request is JSON, every failure has
 * the shape { error: { code, message, details? } }.
 */

const DEFAULT_BASE_URL = 'http://localhost:4000';

export const apiBaseUrl = (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_BASE_URL).replace(/\/+$/, '');

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'INVALID_CREDENTIALS'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'EMAIL_TAKEN'
  | 'RATE_LIMITED'
  | 'INTERNAL'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export type FieldError = { field: string; message: string };

export class ApiError extends Error {
  status: number;
  code: ApiErrorCode;
  details: FieldError[];

  constructor(params: {
    status?: number;
    code?: ApiErrorCode;
    message: string;
    details?: FieldError[];
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status ?? 0;
    this.code = params.code ?? 'UNKNOWN';
    this.details = params.details ?? [];
  }

  /** True when a field-level error exists, so forms can show it inline. */
  hasField(field: string): boolean {
    return this.details.some((detail) => detail.field === field);
  }

  fieldError(field: string): string | undefined {
    return this.details.find((detail) => detail.field === field)?.message;
  }
}

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

/** The session store owns the token; the client only reads the in-memory copy. */
export function setAuthToken(token: string | null): void {
  authToken = token;
}

export function getAuthToken(): string | null {
  return authToken;
}

/**
 * Registered by the session store: a 401 means the token is gone or expired, so
 * the app must drop the session and return to the auth screen (MO-02 criterion).
 */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  const axiosError = error as AxiosError<{ error?: { code?: string; message?: string; details?: FieldError[] } }>;

  if (!axiosError.response) {
    return new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Cannot reach the server. Check your connection and try again.',
    });
  }

  const payload = axiosError.response.data?.error;
  const status = axiosError.response.status;

  return new ApiError({
    status,
    code: (payload?.code as ApiErrorCode) ?? (status === 401 ? 'UNAUTHORIZED' : 'UNKNOWN'),
    message: payload?.message ?? 'Something went wrong. Please try again.',
    details: Array.isArray(payload?.details) ? payload.details : [],
  });
}

export const api: AxiosInstance = axios.create({
  baseURL: `${apiBaseUrl}/api`,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const apiError = toApiError(error);

    // A 401 on an authenticated call means the session is dead: clear it once.
    if (apiError.status === 401 && authToken && onUnauthorized) {
      onUnauthorized();
    }

    return Promise.reject(apiError);
  },
);
