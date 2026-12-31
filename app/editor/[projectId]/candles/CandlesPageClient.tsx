'use client';

import React from 'react';
import { CandlestickBuilderView } from '@/src/components/views/CandlestickBuilderView';
import { useRouter } from 'next/navigation';

export function CandlesPageClient({ projectId }: { projectId: string }) {
  const router = useRouter();

  const handleClose = () => {
    router.push(`/editor/${projectId}`);
  };

  const handleInsert = () => {
    router.push(`/editor/${projectId}`);
  };

  return (
    <CandlestickBuilderView onClose={handleClose} onInsert={handleInsert} />
  );
}
