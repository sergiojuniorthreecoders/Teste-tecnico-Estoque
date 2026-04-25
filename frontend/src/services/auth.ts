import { Role } from '@/types';

// Auth calls go to Next.js Route Handlers, NOT directly to the backend.
// The Route Handlers encrypt the JWT and store it in an HttpOnly cookie.
export const authService = {
  async login(username: string, password: string): Promise<{ username: string; role: string }> {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw { response: { data } };
    return data;
  },

  async register(username: string, password: string): Promise<{ username: string; role: string }> {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    if (!res.ok) throw { response: { data } };
    return data;
  },

  async logout(): Promise<void> {
    await fetch('/api/auth/logout', { method: 'DELETE' });
  },

  async me(): Promise<{ authenticated: boolean; username?: string; role?: Role }> {
    const res = await fetch('/api/auth/me');
    return res.json();
  },
};
