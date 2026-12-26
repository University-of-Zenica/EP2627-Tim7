import { refreshToken } from './authService';

const API_URL = 'http://localhost:8080';

export async function apiFetch(path, options = {}) {
    const token = await refreshToken();
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.message || `Greška ${res.status}`);
    return data;
}
