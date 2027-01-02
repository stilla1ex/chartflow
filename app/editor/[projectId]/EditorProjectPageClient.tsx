'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { projectsService } from '@/src/services/projectsService';
import { Editor } from '@/src/components/editor-v2/Editor';
import './editor.css';

export function EditorProjectPageClient({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [projectTitle, setProjectTitle] = useState<string>('');

  useEffect(() => {
    // Remove body padding for editor
    const body = document.body;
    const originalPadding = body.style.padding;
    body.style.padding = '0';

    return () => {
      body.style.padding = originalPadding;
    };
  }, []);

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
        setProjectTitle(projectData.title);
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
  }, [projectId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0E1013' }}>
        <div style={{ color: '#E8EAED', fontSize: '14px' }}>Loading project...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0E1013', gap: '16px' }}>
        <div style={{ color: '#EF4444', fontSize: '14px' }}>Project not found</div>
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#1F2227',
            border: '1px solid #2A2E35',
            borderRadius: '6px',
            color: '#E8EAED',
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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', backgroundColor: '#0E1013', gap: '16px' }}>
        <div style={{ color: '#EF4444', fontSize: '14px' }}>Error: {error}</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '8px 16px',
              backgroundColor: '#1F2227',
              border: '1px solid #2A2E35',
              borderRadius: '6px',
              color: '#E8EAED',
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
              backgroundColor: '#1F2227',
              border: '1px solid #2A2E35',
              borderRadius: '6px',
              color: '#E8EAED',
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

  return <Editor projectTitle={projectTitle} />;
}
