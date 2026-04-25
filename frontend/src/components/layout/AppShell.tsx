'use client';

import { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/auth';
import { profileService } from '@/services/profile';
import { Role } from '@/types';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { hydrate } = useAuth();

  useEffect(() => {
    authService.me().then((data) => {
      if (data.authenticated && data.username && data.role) {
        profileService.get()
          .then((profile) => {
            hydrate({
              username: data.username!,
              role: data.role as Role,
              avatarUrl: profile.avatarUrl ? `/api/proxy${profile.avatarUrl}` : null,
            });
          })
          .catch(() => {
            hydrate({ username: data.username!, role: data.role as Role });
          });
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
