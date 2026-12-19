import axios from 'axios';

export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

/**
 * Shared Axios instance for the NestJS + PostgreSQL API.
 * - Base URL and 4-second timeout for every request.
 * - JSON content type by default.
 */
export const api = axios.create({
  baseURL: API_BASE,
  timeout: 4000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Thin Axios wrapper for the NestJS API.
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
    headers,
  } = options;

  const userId = user?.id ?? 1;
  const token = user?.token ?? `demo-${userId}`;

  try {
    const response = await api.request({
      url: path,
      method,
      data: body,
      timeout,
      signal,
      headers: {
        Authorization: `Bearer ${token}`,
        'x-user-id': String(userId),
        ...(headers || {}),
      },
    });

    const json = response.data;

    if (json?.success === false) {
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

    if (axios.isAxiosError(error)) {
      if (error.response) {
        const payload = error.response.data;
        const raw = payload?.message;
        const message = Array.isArray(raw)
          ? raw.join(', ')
          : raw || `Request failed (${error.response.status})`;
        const apiError = new Error(message);
        apiError.isApiError = true;
        apiError.status = error.response.status;
        throw apiError;
      }

      const timedOut =
        error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT';
      const networkError = new Error(
        timedOut
          ? 'The API request timed out.'
          : 'Could not reach the NestJS API.',
      );
      networkError.isNetworkError = true;
      networkError.cause = error;
      throw networkError;
    }

    throw error;
  }
}
