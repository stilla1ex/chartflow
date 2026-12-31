'use client';

import React from 'react';
import { TopNav } from '@/src/components/editor/TopNav';
import { usePathname, useRouter } from 'next/navigation';

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Map pathname to active tab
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
    switch (tab) {
      case 'Dashboard':
        router.push('/dashboard');
        break;
      case 'Animation Editor':
        router.push('/editor');
        break;
      case 'Templates':
        router.push('/templates');
        break;
      case 'Export Studio':
        router.push('/export');
        break;
      case 'Media Library':
        router.push('/media');
        break;
      case 'Pattern Builder':
        router.push('/patterns');
        break;
      case 'AI Studio':
        router.push('/ai-studio');
        break;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: 'calc(100vh - 24px)',
        background: '#0D1018',
        borderRadius: 8,
        overflow: 'hidden',
        border: '1px solid #222833',
      }}
    >
      <TopNav
        activeTab={getActiveTab()}
        onTabChange={handleTabChange}
        onSettingsClick={() => router.push('/settings')}
      />
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </div>
    </div>
  );
}
