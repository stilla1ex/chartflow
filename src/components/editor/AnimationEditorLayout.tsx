'use client';

import React, { useState, useEffect } from 'react';
import { Undo2, Redo2, Play, Pause, SkipBack, ArrowUp, Users, Settings } from 'lucide-react';
import { ToolSidebar } from './ToolSidebar';
import { CanvasStage } from './CanvasStage';
import { Timeline } from './Timeline';
import { SaveStatus } from './SaveStatus';
import { ConflictDialog } from './ConflictDialog';
import { useChartStore } from '@/src/store/useChartStore';
import { useAutoSave } from '@/src/hooks/useAutoSave';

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

  .ae-projectbar {
    height: 44px;
    background-color: #11161F;
    border-bottom: 1px solid #222833;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    box-sizing: border-box;
    letter-spacing: 0;
    -webkit-font-smoothing: antialiased;
    position: relative;
    flex-shrink: 0;
  }

  .ae-projectbar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .ae-projectbar-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ae-projectbar-title {
    font-size: 13px;
    line-height: 16px;
    font-weight: 600;
    color: #E6E8EB;
    white-space: nowrap;
    cursor: pointer;
  }

  .ae-projectbar-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ae-projectbar-badge {
    height: 18px;
    padding: 0 6px;
    font-size: 10px;
    line-height: 18px;
    color: #9AA1AC;
    background-color: #1A212B;
    border: 1px solid #222833;
    border-radius: 3px;
    white-space: nowrap;
  }

  .ae-projectbar-status {
    font-size: 10px;
    color: #7C848F;
  }

  .ae-projectbar-divider {
    width: 1px;
    height: 24px;
    background-color: #222833;
    margin: 0 10px;
  }

  .ae-projectbar-undo-redo {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .ae-projectbar-icon-btn {
    background-color: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: #9AA1AC;
    transition: color 150ms ease;
  }

  .ae-projectbar-icon-btn:hover {
    color: #E6E8EB;
  }

  .ae-projectbar-icon-btn.disabled {
    color: rgba(230, 232, 235, 0.25);
    cursor: not-allowed;
  }

  .ae-projectbar-icon-btn svg {
    width: 15px;
    height: 15px;
    stroke-width: 1.5;
    color: currentColor;
  }

  .ae-projectbar-center {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .ae-projectbar-center-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9AA1AC;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    transition: color 150ms ease;
  }

  .ae-projectbar-center-icon:hover {
    color: #E6E8EB;
  }

  .ae-projectbar-timecode {
    height: 28px;
    padding: 0 12px;
    background-color: transparent;
    border: none;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 500;
    color: #E6E8EB;
    gap: 3px;
  }

  .ae-projectbar-timecode-current {
    color: #E6E8EB;
  }

  .ae-projectbar-timecode-sep {
    color: #7C848F;
    margin: 0 2px;
  }

  .ae-projectbar-timecode-total {
    color: #7C848F;
  }

  .ae-projectbar-fps {
    font-size: 11px;
    color: #7C848F;
    margin-left: 4px;
  }

  .ae-projectbar-right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .ae-projectbar-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    border: none;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 150ms ease;
    white-space: nowrap;
  }

  .ae-projectbar-btn-preview {
    height: 28px;
    padding: 0 12px;
    background-color: #1A212B;
    border: 1px solid #222833;
    color: #E6E8EB;
  }

  .ae-projectbar-btn-preview:hover {
    background-color: #2A313C;
  }

  .ae-projectbar-btn-export {
    height: 28px;
    padding: 0 12px;
    background-color: #C3CAD3;
    color: #11161F;
    font-weight: 600;
  }

  .ae-projectbar-btn-export:hover {
    filter: brightness(1.05);
  }

  .ae-projectbar-btn-export:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .ae-projectbar-btn-export:disabled:hover {
    filter: brightness(1);
  }

  .ae-projectbar-right-icons {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-left: 4px;
  }

  .ae-projectbar-right-icons svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.5;
    color: #9AA1AC;
    cursor: pointer;
    transition: color 150ms ease;
  }

  .ae-projectbar-right-icons svg:hover {
    color: #E6E8EB;
  }

  .ae-mid {
    display: flex;
    flex: 1;
    overflow: hidden;
    min-height: 0;
    gap: 0;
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

export function AnimationEditorLayout({ rightSlot }: { rightSlot?: React.ReactNode }) {
  // Initialize autosave
  useAutoSave();

  // Store subscriptions
  const activeTool = useChartStore((state) => state.activeTool);
  const setActiveTool = useChartStore((state) => state.setActiveTool);
  const currentProject = useChartStore((state) => state.currentProject);
  const isPlaying = useChartStore((state) => state.isPlaying);
  const currentTime = useChartStore((state) => state.currentTime);
  const playbackSpeed = useChartStore((state) => state.playbackSpeed);
  const loopEnabled = useChartStore((state) => state.loopEnabled);
  const historyIndex = useChartStore((state) => state.historyIndex);
  const history = useChartStore((state) => state.history);

  // Store actions
  const updateProjectName = useChartStore((state) => state.updateProjectName);
  const play = useChartStore((state) => state.play);
  const pause = useChartStore((state) => state.pause);
  const seek = useChartStore((state) => state.seek);
  const setPlaybackSpeed = useChartStore((state) => state.setPlaybackSpeed);
  const toggleLoop = useChartStore((state) => state.toggleLoop);
  const restart = useChartStore((state) => state.restart);
  const undo = useChartStore((state) => state.undo);
  const redo = useChartStore((state) => state.redo);

  const handleToolChange = (tool: string) => {
    setActiveTool(tool);
    
    // Create a new candle when "Candlestick Builder" tool is selected
    if (tool === 'Candlestick Builder') {
      const candlesTrack = currentProject?.tracks.find((t) => t.type === 'candles');
      if (candlesTrack && candlesTrack.candles && candlesTrack.candles.length > 0) {
        const lastCandle = candlesTrack.candles[candlesTrack.candles.length - 1];
        const newCandle = {
          id: `candle-${Date.now()}`,
          open: lastCandle.close, // New candle's open = previous candle's close
          high: lastCandle.close + 0.0005,
          low: lastCandle.close - 0.0005,
          close: lastCandle.close + 0.0002,
          timestamp: Date.now(),
        };
        useChartStore.getState().addCandles(candlesTrack.id, [newCandle]);
      }
    }
  };

  // Playback loop using requestAnimationFrame
  useEffect(() => {
    if (!isPlaying || !currentProject) return;

    const durationSeconds = currentProject.settings.duration / 1000;
    let lastTime = performance.now();
    let animationFrameId: number;

    const tick = (currentPerformanceTime: number) => {
      const deltaSeconds = (currentPerformanceTime - lastTime) / 1000;
      lastTime = currentPerformanceTime;

      const nextTime = currentTime + deltaSeconds * playbackSpeed;
      
      if (nextTime >= durationSeconds) {
        if (loopEnabled) {
          seek(0);
          animationFrameId = requestAnimationFrame(tick);
        } else {
          seek(durationSeconds);
          pause();
        }
      } else {
        seek(nextTime);
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [isPlaying, currentTime, currentProject, playbackSpeed, loopEnabled, pause, seek]);

  // Handle spacebar to toggle play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        if (isPlaying) {
          pause();
        } else {
          play();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, play, pause]);

  const formatTimecode = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  // Convert duration from milliseconds to seconds for display
  const durationSeconds = (currentProject?.settings.duration || 0) / 1000;

  return (
    <>
      <style>{css}</style>
      <div className="ae-layout">
        {/* Project Bar */}
        <div className="ae-projectbar">
          {/* Left: title, badge, draft, divider, undo/redo */}
          <div className="ae-projectbar-left">
            <div className="ae-projectbar-info">
              <div className="ae-projectbar-title">
                {currentProject?.name || 'Untitled Project'}
              </div>
              <div className="ae-projectbar-meta">
                <div className="ae-projectbar-badge">
                  {currentProject?.settings.width}x{currentProject?.settings.height} • {currentProject?.settings.aspectRatio}
                </div>
                <div className="ae-projectbar-status">Draft saved</div>
              </div>
            </div>

            <div className="ae-projectbar-divider" />

            <div className="ae-projectbar-undo-redo">
              <button className={`ae-projectbar-icon-btn${!canUndo ? ' disabled' : ''}`} onClick={undo} disabled={!canUndo} title="Undo">
                <Undo2 size={15} />
              </button>
              <button className={`ae-projectbar-icon-btn${!canRedo ? ' disabled' : ''}`} onClick={redo} disabled={!canRedo} title="Redo">
                <Redo2 size={15} />
              </button>
            </div>
          </div>

          {/* Center: play + skip + timecode + fps */}
          <div className="ae-projectbar-center">
            <button className="ae-projectbar-center-icon" onClick={() => (isPlaying ? pause() : play())} title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button className="ae-projectbar-center-icon" onClick={() => seek(0)} title="Skip to start">
              <SkipBack size={15} />
            </button>
            <div className="ae-projectbar-timecode">
              <span className="ae-projectbar-timecode-current">{formatTimecode(currentTime)}</span>
              <span className="ae-projectbar-timecode-sep">/</span>
              <span className="ae-projectbar-timecode-total">{formatTimecode(durationSeconds)}</span>
            </div>
            <span className="ae-projectbar-fps">FPS: {currentProject?.settings.fps || 30}</span>
          </div>

          {/* Right: Preview + Export Video + Save Status + icons */}
          <div className="ae-projectbar-right">
            <SaveStatus />
            {rightSlot ? rightSlot : (
              <>
                <button className="ae-projectbar-btn ae-projectbar-btn-preview">
                  <Play size={13} />
                  Preview
                </button>
                <button className="ae-projectbar-btn ae-projectbar-btn-export" disabled title="Coming soon">
                  <ArrowUp size={13} />
                  Export Video
                </button>
              </>
            )}
            <div className="ae-projectbar-right-icons">
              <Users size={16} />
              <Settings size={16} />
            </div>
          </div>
        </div>

        {/* Editor Content */}
        <div className="ae-mid">
          <ToolSidebar activeTool={activeTool} onToolChange={handleToolChange} />
          <div className="ae-center">
            <CanvasStage activeTool={activeTool} />
          </div>
        </div>

        <div className="ae-bottom">
          <Timeline />
        </div>

        <ConflictDialog />
      </div>
    </>
  );
}
