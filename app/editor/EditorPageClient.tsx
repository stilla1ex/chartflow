'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { projectsService } from '@/src/services/projectsService';
import { clearInvalidStoredProject, isValidProjectId } from '@/src/utils/navigation';

export function EditorPageClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const findAndRedirect = async () => {
      try {
        setLoading(true);
        setError(null);

        // Clear any invalid stored project IDs
        clearInvalidStoredProject();
        
        // Check localStorage for lastProjectId
        const lastProjectId = localStorage.getItem('lastProjectId');
        
        if (lastProjectId && isValidProjectId(lastProjectId)) {
          try {
            // Verify the project still exists
            await projectsService.getProject(lastProjectId);
            router.push(`/editor/${lastProjectId}`);
            return;
          } catch (err) {
            if (err instanceof Error && err.message.includes('404')) {
              // Project was deleted; clear it and fall through to find another
              localStorage.removeItem('lastProjectId');
            } else {
              throw err;
            }
          }
        }

        // If no last project or it was deleted, fetch the most recently updated project
        const response = await projectsService.listProjects({ limit: 1, sort: 'updated', order: 'desc' });
        
        if (response.projects.length > 0) {
          const mostRecent = response.projects[0];
          localStorage.setItem('lastProjectId', mostRecent.id);
          router.push(`/editor/${mostRecent.id}`);
        } else {
          // No projects available
          router.push('/dashboard?notice=select-project');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load projects';
        setError(message);
        // On API error, redirect to dashboard with retry notice instead of message
        router.push('/dashboard?notice=select-project');
      } finally {
        setLoading(false);
      }
    };

    findAndRedirect();
  }, [router]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018' }}>
        <div style={{ color: '#E6E8EB', fontSize: '14px' }}>Loading editor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018' }}>
        <div style={{ color: '#EF4444', fontSize: '14px' }}>Error: {error}</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018' }}>
      <div style={{ color: '#E6E8EB', fontSize: '14px' }}>Redirecting...</div>
    </div>
  );
}
