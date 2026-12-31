'use client';

import React from 'react';
import { DashboardView } from '@/src/components/views/DashboardView';
import { useRouter } from 'next/navigation';
import { openEditor } from '@/src/utils/navigation';

export function DashboardPageClient() {
  const router = useRouter();

  const handleOpenEditor = (projectId: string) => {
    const url = openEditor(projectId);
    router.push(url);
  };

  return (
    <DashboardView onOpenEditor={handleOpenEditor} />
  );
}
