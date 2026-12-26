const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_STORAGE_KEY = 'venuora_token';

/**
 * Send an HTTP request to the Venuora REST API with optional JSON body and JWT token.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const authToken = token ?? localStorage.getItem(TOKEN_STORAGE_KEY);
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const fetchError = new Error('Unable to fetch data from the Venuora server. Please try again.');
    fetchError.status = 0;
    fetchError.isFetchError = true;
    throw fetchError;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }

  return data;
}
