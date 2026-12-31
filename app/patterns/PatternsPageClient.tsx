'use client';

import React from 'react';
import { PatternBuilderView } from '@/src/components/views/PatternBuilderView';
import { useRouter } from 'next/navigation';

export function PatternsPageClient() {
  const router = useRouter();

  const handleOpenEditor = (projectId?: string) => {
    if (projectId) {
      router.push(`/editor/${projectId}`);
    } else {
      router.push('/editor');
    }
  };

  return (
    <PatternBuilderView onOpenEditor={handleOpenEditor} />
  );
}
