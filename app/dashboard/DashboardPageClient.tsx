'use client';

import React from 'react';
import { DashboardView } from '@/src/components/views/DashboardView';
import { useRouter } from 'next/navigation';

export function DashboardPageClient() {
  const router = useRouter();

  const handleOpenEditor = (projectId?: string) => {
    if (projectId) {
      router.push(`/editor/${projectId}`);
    } else {
      router.push('/editor');
    }
  };

  return (
    <DashboardView onOpenEditor={handleOpenEditor} />
  );
}
