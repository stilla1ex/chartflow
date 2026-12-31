'use client';

import React, { useEffect } from 'react';
import { AnimationEditorLayout } from '@/src/components/editor/AnimationEditorLayout';

export function EditorProjectPageClient({ projectId }: { projectId: string }) {
  useEffect(() => {
    // Store the current project ID as the last used project
    localStorage.setItem('lastProjectId', projectId);
  }, [projectId]);

  return (
    <AnimationEditorLayout hideTopBar={false} />
  );
}
