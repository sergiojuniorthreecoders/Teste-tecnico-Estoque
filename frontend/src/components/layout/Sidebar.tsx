'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, Users, UserCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { clsx } from 'clsx';

const navMain = [
  { href: '/products', label: 'Produtos', icon: Package },
];

const navAdmin = [
  { href: '/admin/users', label: 'Usuários', icon: Users },
];

const navAccount = [
  { href: '/profile', label: 'Minha Conta', icon: UserCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const mainItems = isAdmin ? [...navMain, ...navAdmin] : navMain;

  const renderLink = ({ href, label, icon: Icon }: typeof navMain[0]) => {
    const active = pathname === href || pathname.startsWith(href + '/');
    return (
      <Link
        key={href}
        href={href}
        className={clsx(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
          active
            ? 'bg-blue-600 text-white'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        )}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        {label}
      </Link>
    );
  };

  return (
    <aside className="w-64 flex-shrink-0 bg-slate-900 flex flex-col">
      {/* Brand */}
      <div className="h-16 flex items-center justify-center px-6 border-b border-slate-700 bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/imagem_radar_saude.png"
          alt="Radar Saúde"
          className="h-10 w-auto object-contain"
        />
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Menu
        </p>
        {mainItems.map(renderLink)}
      </nav>
    </aside>
  );
}
