'use client';

import React from 'react';
import { AIStudioView } from '@/src/components/views/AIStudioView';
import { useRouter } from 'next/navigation';

export function AIStudioPageClient() {
  const router = useRouter();

  const handleOpenEditor = (projectId?: string) => {
    if (projectId) {
      router.push(`/editor/${projectId}`);
    } else {
      router.push('/editor');
    }
  };

  const handleOpenExport = (projectId?: string) => {
    if (projectId) {
      router.push(`/export/${projectId}`);
    } else {
      router.push('/export');
    }
  };

  return (
    <AIStudioView onOpenEditor={handleOpenEditor} onOpenExport={handleOpenExport} />
  );
}
