/** Base URL for API calls. Paths in this app are like `/event`, `/admin/login` (they already include leading slash). */
function normalizeApiRoot(raw: string | undefined): string {
  const v = (raw ?? '/api').trim();
  const base = v.replace(/\/+$/, '');
  if (base === '' || base === '/api') return '/api';
  if (base.endsWith('/api')) return base;
  if (/^https?:\/\//i.test(base)) return `${base}/api`;
  return base.startsWith('/') ? base : `/${base}`;
}

const API_ROOT = normalizeApiRoot(import.meta.env.VITE_API_ROOT as string | undefined);

const configuredViteApiRoot = Boolean(
  typeof import.meta.env.VITE_API_ROOT === 'string' && import.meta.env.VITE_API_ROOT.trim()
);

if (import.meta.env.PROD && typeof window !== 'undefined' && !configuredViteApiRoot) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Coffee & Code] VITE_API_ROOT was not set at build time. Requests go to /api on this site (e.g. GitHub Pages) and will fail. ' +
      'Set GitHub Actions secret VITE_API_ROOT to your Render API origin (e.g. https://YOUR-SERVICE.onrender.com), then redeploy.'
  );
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function statusFallbackMessage(status: number): string {
  switch (status) {
    case 400:
      return 'Bad request';
    case 401:
      return 'Unauthorized — sign in again';
    case 403:
      return 'Forbidden';
    case 404:
      return 'Not found — check the API URL (missing /api?)';
    case 409:
      return 'Conflict — request could not be completed';
    case 413:
      return 'Payload too large';
    case 429:
      return 'Too many requests';
    case 502:
    case 503:
    case 504:
      return `Server unavailable (${status}) — try again shortly`;
    default:
      return status ? `HTTP ${status}` : 'Network or server error';
  }
}

/** Best-effort message for failed responses (JSON API, HTML error pages, empty body). */
function extractErrorMessage(res: Response, payload: unknown): string {
  if (typeof payload === 'object' && payload !== null) {
    const o = payload as { message?: unknown; error?: unknown };
    if (typeof o.message === 'string' && o.message.trim()) return o.message.trim();
    if (typeof o.error === 'string' && o.error.trim()) return o.error.trim();
  }
  if (typeof payload === 'string') {
    const t = payload.trim();
    if (!t) return statusFallbackMessage(res.status);
    if (t.startsWith('<')) {
      const relativeApi = !/^https?:\/\//i.test(API_ROOT);
      if (relativeApi && import.meta.env.PROD && !configuredViteApiRoot) {
        return (
          'API calls are going to this website instead of your Render server (missing VITE_API_ROOT at build time). ' +
          'Repository → Settings → Secrets and variables → Actions → set VITE_API_ROOT to https://YOUR-SERVICE.onrender.com ' +
          '(the app adds /api), then run the deploy workflow again.'
        );
      }
      if (relativeApi && import.meta.env.PROD) {
        return (
          `${res.status} — server returned HTML instead of JSON. Your VITE_API_ROOT may be wrong, or the API URL is not reachable. ` +
            'Use the full https origin of your Render service; paths like /event are added under /api automatically.'
        );
      }
      return `${res.status} ${res.statusText || 'Error'} — server returned HTML (wrong API URL or the service returned an error page).`;
    }
    return t.length > 180 ? `${t.slice(0, 180)}…` : t;
  }
  const st = res.statusText?.trim();
  if (st) return `${res.status} ${st}`;
  return statusFallbackMessage(res.status);
}

const REQUEST_TIMEOUT_MS = 12_000;

async function doFetch(url: string, init?: RequestInit): Promise<Response> {
  const callerSignal = init?.signal;
  const timeoutController = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => {
    timeoutController.abort();
  };

  if (callerSignal) {
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
  }

  // A caller that already aborted owns the failure. Otherwise stop a hung socket after 12s.
  const timeoutId = callerSignal?.aborted
    ? undefined
    : setTimeout(() => {
        timedOut = true;
        timeoutController.abort();
      }, REQUEST_TIMEOUT_MS);

  if (callerSignal?.aborted) {
    timeoutController.abort();
  }

  try {
    return await fetch(url, { ...init, signal: timeoutController.signal });
  } catch (e) {
    if (timedOut && !callerSignal?.aborted) {
      throw new ApiError('The registration server did not respond. Try again in a minute.', 0, e);
    }
    if (!(e instanceof TypeError)) {
      throw new ApiError('Request could not be sent.', 0, e);
    }
    const parts: string[] = [
      'Could not reach the API (browser blocked the request before a response). Common causes:'
    ];
    if (typeof window !== 'undefined' && window.location?.protocol === 'https:' && /^http:\/\//i.test(API_ROOT)) {
      parts.push('• Mixed content: this page is https but VITE_API_ROOT uses http — use https:// for your Render URL.');
    }
    parts.push(
      `• CORS on Render: set CORS_ORIGIN to include your site’s origin (${typeof window !== 'undefined' ? window.location.origin : 'your frontend origin'}). You may list https://user.github.io/your-repo; the API matches the host only.`,
      `• Wrong API URL: requests go to ${API_ROOT} (from VITE_API_ROOT at build time).`,
      '• Offline or DNS: confirm the Render service is up (open the same URL in a new tab).'
    );
    throw new ApiError(parts.join(' '), 0, e);
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
    callerSignal?.removeEventListener('abort', onCallerAbort);
  }
}

export async function apiGet<T>(path: string, token?: string): Promise<T> {
  const headers: HeadersInit = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await doFetch(`${API_ROOT}${path}`, { headers });
  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(res, payload), res.status, payload);
  }
  return payload as T;
}

export async function apiPostJson<T>(path: string, body: unknown, token?: string): Promise<T> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await doFetch(`${API_ROOT}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(res, payload), res.status, payload);
  }
  return payload as T;
}

export async function apiPatchJson<T>(path: string, body: unknown, token?: string): Promise<T> {
  const headers: HeadersInit = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await doFetch(`${API_ROOT}${path}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(body)
  });
  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(res, payload), res.status, payload);
  }
  return payload as T;
}

export async function apiDelete<T>(path: string, token?: string): Promise<T> {
  const headers: HeadersInit = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await doFetch(`${API_ROOT}${path}`, { method: 'DELETE', headers });
  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(res, payload), res.status, payload);
  }
  return payload as T;
}

export async function apiPostMultipart<T>(path: string, form: FormData): Promise<T> {
  const res = await doFetch(`${API_ROOT}${path}`, {
    method: 'POST',
    body: form
  });
  const payload = await parseJson(res);
  if (!res.ok) {
    throw new ApiError(extractErrorMessage(res, payload), res.status, payload);
  }
  return payload as T;
}
