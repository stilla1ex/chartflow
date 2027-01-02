'use client';

import React, { Suspense } from 'react';
import { TopNav } from '@/src/components/editor/TopNav';
import { usePathname, useRouter } from 'next/navigation';

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Check if we're on a specific project editor page (e.g., /editor/[projectId])
  const isProjectEditorPage = pathname.match(/^\/editor\/[^/]+$/);

  const getActiveTab = () => {
    if (pathname === '/dashboard') return 'Dashboard';
    if (pathname.startsWith('/editor')) return 'Animation Editor';
    if (pathname === '/templates') return 'Templates';
    if (pathname === '/export' || pathname.startsWith('/export/')) return 'Export Studio';
    if (pathname === '/media') return 'Media Library';
    if (pathname === '/patterns') return 'Pattern Builder';
    if (pathname === '/ai-studio') return 'AI Studio';
    return 'Animation Editor';
  };

  const handleTabChange = (tab: string) => {
    const routes: Record<string, string> = {
      'Dashboard': '/dashboard',
      'Animation Editor': '/editor',
      'Templates': '/templates',
      'Export Studio': '/export',
      'Media Library': '/media',
      'Pattern Builder': '/patterns',
      'AI Studio': '/ai-studio',
    };
    if (routes[tab]) router.push(routes[tab]);
  };

  // If on project editor page, render children without wrapper
  if (isProjectEditorPage) {
    return <>{children}</>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: 'calc(100vh - 24px)', background: '#0D1018', borderRadius: 8, overflow: 'hidden', border: '1px solid #222833' }}>
      <TopNav activeTab={getActiveTab()} onTabChange={handleTabChange} onSettingsClick={() => router.push('/settings')} />
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>{children}</div>
    </div>
  );
}

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div style={{ background: '#0D1018', height: '100vh' }} />}>
      <LayoutContent>{children}</LayoutContent>
    </Suspense>
  );
}
