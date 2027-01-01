'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useChartStore } from '@/src/store/useChartStore';
import { projectsService } from '@/src/services/projectsService';
import { AnimationEditorLayout } from '@/src/components/editor/AnimationEditorLayout';
import { sceneToProject } from '@/src/utils/sceneConversion';

export function EditorProjectPageClient({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  
  const loadProject = useChartStore((s) => s.loadProject);

  useEffect(() => {
    // Validate projectId before making any API calls
    if (!projectId || projectId === 'undefined' || projectId.trim() === '') {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const loadProjectData = async () => {
      try {
        setLoading(true);
        setError(null);
        setNotFound(false);

        // Fetch project from API
        const projectData = await projectsService.getProject(projectId);

        // Check localStorage for unsaved changes
        const localProjectStr = localStorage.getItem('chartflow_project');
        const localProjectIdStr = localStorage.getItem('lastProjectId');
        
        if (localProjectStr && localProjectIdStr === projectId) {
          try {
            const localProject = JSON.parse(localProjectStr);
            const localUpdatedAt = localProject.updatedAt || 0;
            const serverUpdatedAt = projectData.updatedAt ? new Date(projectData.updatedAt).getTime() : 0;
            
            // If local version is newer, ask user which to keep
            if (localUpdatedAt > serverUpdatedAt) {
              const useLocal = window.confirm(
                'You have unsaved changes from a previous session that are newer than the version on the server.\n\n' +
                'Click OK to keep your local changes, or Cancel to load the server version.'
              );
              
              if (useLocal) {
                // Load from localStorage
                const historyStr = localStorage.getItem('chartflow_history');
                const historyIndexStr = localStorage.getItem('chartflow_historyIndex');
                const versionStr = localStorage.getItem('chartflow_projectVersion');
                
                if (historyStr && historyIndexStr) {
                  const history = JSON.parse(historyStr);
                  const historyIndex = JSON.parse(historyIndexStr);
                  const version = versionStr ? JSON.parse(versionStr) : projectData.version;
                  
                  loadProject(localProject, projectId, version);
                  setLoading(false);
                  return;
                }
              }
            }
          } catch (e) {
            console.error('Failed to parse localStorage data:', e);
          }
        }

        // Store the current project ID as the last used project
        localStorage.setItem('lastProjectId', projectId);

        // Load into store using real conversion function
        const project = sceneToProject(projectData.scene, projectData);
        loadProject(project, projectData.id, projectData.version);

        setLoading(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        
        if (message.includes('404') || message.includes('not found')) {
          setNotFound(true);
        } else {
          setError(message);
        }
        setLoading(false);
      }
    };

    loadProjectData();
  }, [projectId, loadProject]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018' }}>
        <div style={{ color: '#E6E8EB', fontSize: '14px' }}>Loading project...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018', gap: '16px' }}>
        <div style={{ color: '#EF4444', fontSize: '14px' }}>Project not found</div>
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#2A313C',
            border: '1px solid #3A414D',
            borderRadius: '6px',
            color: '#E6E8EB',
            cursor: 'pointer',
            fontSize: '12px',
          }}
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0D1018', gap: '16px' }}>
        <div style={{ color: '#EF4444', fontSize: '14px' }}>Error: {error}</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '8px 16px',
              backgroundColor: '#2A313C',
              border: '1px solid #3A414D',
              borderRadius: '6px',
              color: '#E6E8EB',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Retry
          </button>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              padding: '8px 16px',
              backgroundColor: '#2A313C',
              border: '1px solid #3A414D',
              borderRadius: '6px',
              color: '#E6E8EB',
              cursor: 'pointer',
              fontSize: '12px',
            }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <AnimationEditorLayout />
  );
}
