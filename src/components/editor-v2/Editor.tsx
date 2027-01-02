'use client';

import React, { useState } from 'react';
import { EditorHeader } from './EditorHeader';
import { EditorRail, RailTool } from './EditorRail';
import { EditorSidePanel } from './EditorSidePanel';
import { EditorCanvasEnhanced } from './EditorCanvasEnhanced';
import { EditorInspector } from './EditorInspector';
import { EditorTimelineEnhanced } from './EditorTimelineEnhanced';

interface EditorProps {
  projectTitle: string;
}

export function Editor({ projectTitle }: EditorProps) {
  const [activeTool, setActiveTool] = useState<RailTool | null>('text');
  const [selectedElement, setSelectedElement] = useState<string>('text');
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);

  const handleToolChange = (tool: RailTool) => {
    if (activeTool === tool) {
      // Toggle collapse when clicking the active tool
      setIsPanelCollapsed(!isPanelCollapsed);
    } else {
      // Switch to new tool and ensure panel is open
      setActiveTool(tool);
      setIsPanelCollapsed(false);
    }
  };

  const handlePanelCollapse = () => {
    setIsPanelCollapsed(!isPanelCollapsed);
  };

  return (
    <div className="editor-root">
      <EditorHeader projectTitle={projectTitle} />

      <div className="editor-main">
        <EditorRail activeTool={activeTool} onToolChange={handleToolChange} />
        {!isPanelCollapsed && activeTool && (
          <EditorSidePanel 
            activeTool={activeTool} 
            isCollapsed={isPanelCollapsed}
            onToggleCollapse={handlePanelCollapse}
          />
        )}
        <EditorCanvasEnhanced />
        <EditorInspector selectedElement={selectedElement} />
      </div>

      <div className="editor-timeline-wrapper">
        <EditorTimelineEnhanced />
      </div>
    </div>
  );
}
