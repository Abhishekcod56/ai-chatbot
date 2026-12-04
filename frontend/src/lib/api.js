
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export function getToken() {
  if (typeof window === 'undefined') return null;

  return localStorage.getItem('token');
}

export function setToken(token) {
  if (typeof window === 'undefined') return;

  localStorage.setItem('token', token);
}

export function clearToken() {
  if (typeof window === 'undefined') return;

  localStorage.removeItem('token');
}

export async function api(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
