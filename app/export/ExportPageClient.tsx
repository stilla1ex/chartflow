'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ExportStudioView } from '@/src/components/views/ExportStudioView';

export function ExportPageClient() {
  const router = useRouter();

  useEffect(() => {
    // If no project ID, redirect to dashboard
    // This would be handled by middleware checking localStorage for lastProjectId
    // For now, just show the export studio
  }, [router]);

  return (
    <ExportStudioView />
  );
}
