'use client';

import React, { useEffect, useState } from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { TopBar } from './TopBar';
import { ToolSidebar } from './ToolSidebar';
import { CanvasStage } from './CanvasStage';
import { PropertiesPanel } from './PropertiesPanel';
import { Timeline } from './Timeline';
import { CandlestickBuilderView } from '../views/CandlestickBuilderView';
import { createEURUSDProject } from '@/src/data/mockOHLC';

const css = `
  .ae-layout {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
    background: #0D1018;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .ae-topbar {
    flex-shrink: 0;
  }

  .ae-mid {
    display: flex;
    flex: 1;
    overflow: hidden;
    min-height: 0;
  }

  .ae-center {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .ae-bottom {
    flex-shrink: 0;
  }
`;

export function AnimationEditorLayout({ hideTopBar, rightSlot }: { hideTopBar?: boolean; rightSlot?: React.ReactNode }) {
  const currentProject = useChartStore((s) => s.currentProject);
  const loadProject    = useChartStore((s) => s.loadProject);
  const [activeTool, setActiveTool] = useState('select');
  const [showCandleBuilder, setShowCandleBuilder] = useState(false);

  useEffect(() => {
    if (!currentProject) loadProject(createEURUSDProject());
  }, [currentProject, loadProject]);

  const handleToolChange = (tool: string) => {
    setActiveTool(tool);
    if (tool === 'candle' || tool === 'group') setShowCandleBuilder(true);
  };

  return (
    <>
      <style>{css}</style>
      <div className="ae-layout">
        {!hideTopBar && (
          <div className="ae-topbar">
            <TopBar rightSlot={rightSlot} />
          </div>
        )}

        <div className="ae-mid">
          <ToolSidebar activeTool={activeTool} onToolChange={handleToolChange} />
          <div className="ae-center">
            <CanvasStage />
          </div>
          <PropertiesPanel />
        </div>

        <div className="ae-bottom">
          <Timeline />
        </div>

        {showCandleBuilder && (
          <CandlestickBuilderView
            onClose={() => setShowCandleBuilder(false)}
            onInsert={() => setShowCandleBuilder(false)}
          />
        )}
      </div>
    </>
  );
}
