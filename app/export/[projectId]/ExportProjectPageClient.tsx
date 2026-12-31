'use client';

import React, { useEffect } from 'react';
import { ExportStudioView } from '@/src/components/views/ExportStudioView';

export function ExportProjectPageClient({ projectId }: { projectId: string }) {
  useEffect(() => {
    // Store the current project ID as the last used project
    localStorage.setItem('lastProjectId', projectId);
  }, [projectId]);

  return (
    <ExportStudioView />
  );
}
