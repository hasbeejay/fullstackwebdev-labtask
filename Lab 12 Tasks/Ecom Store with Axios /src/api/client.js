export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

/**
 * Thin fetch wrapper for the NestJS API.
 * - Unwraps the `{ success, data, meta }` response envelope.
 * - Adds demo-friendly auth headers (`Bearer demo-<id>` + `x-user-id`).
 * - Throws errors with `isNetworkError` or `isApiError` flags so callers can
 *   decide between falling back to local demo data or showing an API message.
 */
export async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    user,
    signal,
    timeout = 4000,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const forwardAbort = () => controller.abort();

  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', forwardAbort, { once: true });
  }

  const userId = user?.id ?? 1;
  const token = user?.token ?? `demo-${userId}`;

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-user-id': String(userId),
        ...(options.headers || {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }

    if (!response.ok || json?.success === false) {
      const raw = json?.message;
      const message = Array.isArray(raw)
        ? raw.join(', ')
        : raw || `Request failed (${response.status})`;
      const error = new Error(message);
      error.isApiError = true;
      error.status = response.status;
      throw error;
    }

    return json?.data !== undefined ? json.data : json;
  } catch (error) {
    if (error?.isApiError) throw error;
    const isAbort = error?.name === 'AbortError';
    const wrapped = new Error(
      isAbort ? 'The API request timed out.' : 'Could not reach the NestJS API.',
    );
    wrapped.isNetworkError = true;
    wrapped.cause = error;
    throw wrapped;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', forwardAbort);
  }
}
