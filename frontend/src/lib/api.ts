export class ApiError extends Error {
  status: number;
  errors?: unknown;
  constructor(message: string, status = 400, errors?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

let cachedCsrfToken: string | null = null;

export function setCsrfToken(token: string | null): void {
  cachedCsrfToken = token;
}

export function getCsrfToken(): string | null {
  return cachedCsrfToken;
}

export function resolveApiBase(): string {
  if (typeof window !== 'undefined') {
    return '/api';
  }
  const backendOrigin = process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8000';
  return `${backendOrigin.replace(/\/$/, '')}/api`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { skipJsonContentType?: boolean } = {}
): Promise<T> {
  const base = resolveApiBase();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  const headers = new Headers(options.headers || {});
  const method = (options.method || 'GET').toUpperCase();

  if (!options.skipJsonContentType && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && cachedCsrfToken && !headers.has('X-CSRF-Token')) {
    headers.set('X-CSRF-Token', cachedCsrfToken);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
    cache: 'no-store',
  });

  const text = await res.text();
  let parsed: { success?: boolean; message?: string; data?: T; errors?: unknown } | null = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    throw new ApiError(res.ok ? 'Invalid server response' : `HTTP ${res.status}`, res.status);
  }

  if (!res.ok || !parsed?.success) {
    throw new ApiError(parsed?.message || `Request failed (${res.status})`, res.status, parsed?.errors);
  }

  return parsed.data as T;
}
