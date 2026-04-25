import dynamic from 'next/dynamic';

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
