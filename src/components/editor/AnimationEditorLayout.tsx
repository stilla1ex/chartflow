'use client';

import React, { useState } from 'react';
import { TopNav } from './TopNav';
import { ToolSidebar } from './ToolSidebar';
import { CanvasStage } from './CanvasStage';
import { PropertiesPanel } from './PropertiesPanel';
import { Timeline } from './Timeline';
import { CandlestickBuilderView } from '../views/CandlestickBuilderView';
import { useRouter } from 'next/navigation';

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
  const [activeTool, setActiveTool] = useState('select');
  const [showCandleBuilder, setShowCandleBuilder] = useState(false);
  const router = useRouter();

  const handleToolChange = (tool: string) => {
    setActiveTool(tool);
    if (tool === 'candle' || tool === 'group') setShowCandleBuilder(true);
  };

  const handleTabChange = (tab: string) => {
    switch (tab) {
      case 'Dashboard':
        router.push('/dashboard');
        break;
      case 'Animation Editor':
        router.push('/editor');
        break;
      case 'Templates':
        router.push('/templates');
        break;
      case 'Export Studio':
        router.push('/export');
        break;
      case 'Media Library':
        router.push('/media');
        break;
      case 'Pattern Builder':
        router.push('/patterns');
        break;
      case 'AI Studio':
        router.push('/ai-studio');
        break;
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="ae-layout">
        {!hideTopBar && (
          <div className="ae-topbar">
            <TopNav activeTab="Animation Editor" onTabChange={handleTabChange} onSettingsClick={() => router.push('/settings')} />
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
