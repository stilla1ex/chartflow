'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AnimationEditorLayout } from '@/src/components/editor/AnimationEditorLayout';

export function EditorPageClient() {
  const router = useRouter();

  useEffect(() => {
    // Check localStorage for lastProjectId
    const lastProjectId = localStorage.getItem('lastProjectId');
    if (lastProjectId) {
      router.push(`/editor/${lastProjectId}`);
    } else {
      // If no last project, redirect to dashboard with message
      router.push('/dashboard?message=Please select a project to edit');
    }
  }, [router]);

  return (
    <AnimationEditorLayout hideTopBar={false} />
  );
}
