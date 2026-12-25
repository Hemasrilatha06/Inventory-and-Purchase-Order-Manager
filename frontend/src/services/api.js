import Constants from 'expo-constants';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || Constants.expoConfig?.extra?.apiBaseUrl;

async function request(method, path, body) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);

  if (!BASE_URL) throw new Error('Set EXPO_PUBLIC_API_URL in frontend/.env to the backend base URL ending in /api.');
  let response;
  try {
    response = await fetch(`${BASE_URL.replace(/\/$/, '')}${path}`, options);
  } catch {
    throw new Error(`Cannot connect to the backend at ${BASE_URL}. Check that it is running and reachable from this device.`);
  }
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    const message = data && typeof data === 'object' ? data.message || data.error : data;
    throw new Error(message || `Request failed with HTTP ${response.status}.`);
  }
  return data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
};
