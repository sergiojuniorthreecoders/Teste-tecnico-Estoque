import dynamic from 'next/dynamic';

// Shell is loaded client-side only (ssr: false).
// Server and client both render the same skeleton initially — no hydration mismatch.
// After JS loads, AppShell mounts and calls /api/auth/me to restore session.
const Shell = dynamic(
  () => import('@/components/layout/AppShell').then((m) => ({ default: m.AppShell })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen bg-gray-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 bg-slate-900" />
        <div className="flex-1 flex flex-col">
          <div className="h-16 bg-white border-b border-gray-200" />
          <div className="flex-1 bg-gray-50" />
        </div>
      </div>
    ),
  }
);

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
