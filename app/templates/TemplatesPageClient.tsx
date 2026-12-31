'use client';

import React from 'react';
import { TemplatesView } from '@/src/components/views/TemplatesView';
import { useRouter } from 'next/navigation';

export function TemplatesPageClient() {
  const router = useRouter();

  const handleOpenEditor = (projectId?: string) => {
    if (projectId) {
      router.push(`/editor/${projectId}`);
    } else {
      router.push('/editor');
    }
  };

  return (
    <TemplatesView onOpenEditor={handleOpenEditor} />
  );
}
