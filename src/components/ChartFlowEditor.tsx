'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopNav } from './editor/TopNav';
import { DashboardView } from './views/DashboardView';
import { TemplatesView } from './views/TemplatesView';
import { ExportStudioView } from './views/ExportStudioView';
import { SettingsView } from './views/SettingsView';
import { MediaLibraryView } from './views/MediaLibraryView';
import { PatternBuilderView } from './views/PatternBuilderView';
import { AIStudioView } from './views/AIStudioView';
import { AnimationEditorLayout } from './editor/AnimationEditorLayout';

export function ChartFlowEditor() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [showSettings, setShowSettings] = useState(false);

  const handleTabChange = (tab: string) => {
    setShowSettings(false);
    setActiveTab(tab);
  };

  const handleOpenEditor = (projectId: string) => {
    // Navigate to the specific project
    localStorage.setItem('lastProjectId', projectId);
    router.push(`/editor/${projectId}`);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      height: 'calc(100vh - 24px)',
      background: '#0D1018',
      borderRadius: 8,
      overflow: 'hidden',
      border: '1px solid #222833',
    }}>
      <TopNav
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onSettingsClick={() => setShowSettings(s => !s)}
      />

      {showSettings ? (
        <SettingsView onClose={() => setShowSettings(false)} />
      ) : (
        <>
          {activeTab === 'Dashboard' && (
            <DashboardView onOpenEditor={handleOpenEditor} />
          )}
          {activeTab === 'Animation Editor' && (
            <AnimationEditorLayout hideTopBar />
          )}
          {activeTab === 'Templates' && (
            <TemplatesView onOpenEditor={handleOpenEditor} />
          )}
          {activeTab === 'Export Studio' && (
            <ExportStudioView />
          )}
          {activeTab === 'Media Library' && (
            <MediaLibraryView />
          )}
          {activeTab === 'Pattern Builder' && (
            <PatternBuilderView onOpenEditor={handleOpenEditor} />
          )}
          {activeTab === 'AI Studio' && (
            <AIStudioView
              onOpenEditor={handleOpenEditor}
              onOpenExport={() => handleTabChange('Export Studio')}
            />
          )}
        </>
      )}
    </div>
  );
}
