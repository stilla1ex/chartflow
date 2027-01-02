'use client';

import React, { useState } from 'react';
import { TextPropertiesInspector } from './inspectors/TextPropertiesInspector';

type InspectorTab = 'video' | 'audio' | 'smc-ict' | 'animation' | 'speed';

interface EditorInspectorProps {
  selectedElement?: string;
}

export function EditorInspector({ selectedElement = 'text' }: EditorInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>('video');

  const tabs: { id: InspectorTab; label: string }[] = [
    { id: 'video', label: 'Video' },
    { id: 'audio', label: 'Audio' },
    { id: 'smc-ict', label: 'SMC & ICT' },
    { id: 'animation', label: 'Animation' },
    { id: 'speed', label: 'Speed' },
  ];

  return (
    <div className="editor-inspector">
      <div className="tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${tab.id}-panel`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className="panel-content"
        role="tabpanel"
        id={`${activeTab}-panel`}
        aria-labelledby={activeTab}
        style={{ padding: 0, overflowY: 'auto' }}
      >
        {selectedElement === 'text' ? (
          <TextPropertiesInspector />
        ) : (
          <div style={{ color: 'var(--editor-muted)', textAlign: 'center', padding: '40px 20px' }}>
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} properties
          </div>
        )}
      </div>
    </div>
  );
}
