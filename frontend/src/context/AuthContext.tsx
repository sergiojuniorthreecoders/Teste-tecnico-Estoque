'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { authService } from '@/services/auth';
import { Role } from '@/types';

interface SessionSnapshot {
  username: string;
  role: Role;
  avatarUrl?: string | null;
}

interface AuthContextData {
  username: string | null;
  role: Role | null;
  avatarUrl: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  hydrate: (session: SessionSnapshot) => void;
  updateAvatarUrl: (url: string | null) => void;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [username, setUsername] = useState<string | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const hydrate = useCallback((session: SessionSnapshot) => {
    setUsername(session.username);
    setRole(session.role);
    if (session.avatarUrl !== undefined) setAvatarUrl(session.avatarUrl);
  }, []);

  const updateAvatarUrl = useCallback((url: string | null) => {
    setAvatarUrl(url);
  }, []);

  const login = useCallback(async (user: string, password: string) => {
    const data = await authService.login(user, password);
    setUsername(data.username);
    setRole(data.role as Role);
    window.location.href = '/products';
  }, []);

  const register = useCallback(async (user: string, password: string) => {
    const data = await authService.register(user, password);
    setUsername(data.username);
    setRole(data.role as Role);
    window.location.href = '/products';
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUsername(null);
    setRole(null);
    setAvatarUrl(null);
    window.location.href = '/login';
  }, []);

  return (
    <AuthContext.Provider value={{
      username,
      role,
      avatarUrl,
      isAuthenticated: !!username,
      isAdmin: role === 'ADMIN',
      hydrate,
      updateAvatarUrl,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
