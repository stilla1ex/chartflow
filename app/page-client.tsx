'use client';

import { useEffect, useRef, useState } from 'react';
import { useEditorStore } from '@/lib/store';
import { Canvas } from '@/components/Canvas';
import { PropertiesPanel } from '@/components/PropertiesPanel';
import { Timeline } from '@/components/Timeline';
import { Toolbar } from '@/components/Toolbar';
import { Dashboard } from '@/components/Dashboard';
import { ExportPanel } from '@/components/ExportPanel';
import { AnnotationToolbar } from '@/components/AnnotationToolbar';
import { KeyframeEditor } from '@/components/KeyframeEditor';
import { OHLC, Candle, DrawingObject } from '@/lib/types';
import {
  createTrendline,
  createRectangle,
  createText,
  createArrow,
  createCircle,
  DrawingToolManager,
} from '@/lib/canvas/drawingTools';
import { setupKeyboardShortcuts } from '@/lib/utils/keyboard';
import { loadProjectsFromStorage } from '@/lib/storage/localStorage';
import {
  createFVG,
  createOrderBlock,
  createLiquidity,
  createBOS,
  createMSS,
} from '@/lib/canvas/tradingAnnotations';

type View = 'dashboard' | 'editor';
type Tool = 'select' | 'candle' | 'trendline' | 'hline' | 'rectangle' | 'text' | 'arrow' | 'circle';

// Sample EUR/USD candles
const SAMPLE_CANDLES: OHLC[] = [
  { open: 1.0800, high: 1.0810, low: 1.0795, close: 1.0805 },
  { open: 1.0805, high: 1.0820, low: 1.0800, close: 1.0815 },
  { open: 1.0815, high: 1.0835, low: 1.0810, close: 1.0830 },
  { open: 1.0830, high: 1.0850, low: 1.0825, close: 1.0845 },
  { open: 1.0845, high: 1.0860, low: 1.0840, close: 1.0855 },
  { open: 1.0855, high: 1.0870, low: 1.0850, close: 1.0865 },
  { open: 1.0865, high: 1.0880, low: 1.0860, close: 1.0875 },
  { open: 1.0875, high: 1.0890, low: 1.0870, close: 1.0885 },
  { open: 1.0885, high: 1.0895, low: 1.0880, close: 1.0890 },
  { open: 1.0890, high: 1.0905, low: 1.0885, close: 1.0900 },
];

export function HomeClient() {
  const [view, setView] = useState<View>('dashboard');
  const [currentTime, setCurrentTime] = useState(0);
  const [currentTool, setCurrentTool] = useState<Tool>('select');
  const [loadedProjects, setLoadedProjects] = useState<any[]>([]);
  const [currentAnnotationTool, setCurrentAnnotationTool] = useState<string | null>(null);
  const [rightPanelMode, setRightPanelMode] = useState<'properties' | 'export' | 'keyframes'>('properties');
  const drawingToolRef = useRef(new DrawingToolManager());
  const canvasElementRef = useRef<HTMLCanvasElement | null>(null);

  const {
    projects,
    currentProject,
    selectedObjectId,
    isPlaying,
    playbackSpeed,
    createProject,
    loadProject,
    saveProject,
    selectObject,
    play,
    pause,
    setPlaybackSpeed,
    addCandle,
    updateCandle,
    addDrawing,
    updateDrawing,
    deleteDrawing,
    deleteCandle,
    addAnnotation,
    deleteAnnotation,
    undo,
    redo,
  } = useEditorStore();

  useEffect(() => {
    // Load projects from localStorage on client
    const loaded = loadProjectsFromStorage();
    setLoadedProjects(loaded);
  }, []);

  useEffect(() => {
    if (currentProject) {
      setView('editor');
    }
  }, [currentProject]);

  useEffect(() => {
    // Setup keyboard shortcuts
    const cleanup = setupKeyboardShortcuts({
      onSave: () => saveProject(),
      onUndo: () => undo(),
      onRedo: () => redo(),
      onPlay: () => play(),
      onPause: () => pause(),
      onDelete: () => {
        if (selectedObjectId) {
          if (currentProject?.candles.some((c) => c.id === selectedObjectId)) {
            deleteCandle(selectedObjectId);
          } else if (currentProject?.drawings.some((d) => d.id === selectedObjectId)) {
            deleteDrawing(selectedObjectId);
          }
          selectObject(null);
          saveProject();
        }
      },
    });

    return cleanup;
  }, [currentProject, selectedObjectId]);

  const handleCreateProject = (name: string) => {
    const project = createProject(name);
    SAMPLE_CANDLES.forEach((ohlc) => {
      addCandle(ohlc);
    });
    saveProject();
    setView('editor');
  };

  const handleLoadProject = (projectId: string) => {
    loadProject(projectId);
    setView('editor');
  };

  const handleAddCandle = (ohlc: OHLC) => {
    addCandle(ohlc);
    saveProject();
  };

  const handleUpdateCandle = (candleId: string, updates: Partial<Candle>) => {
    updateCandle(candleId, updates);
    saveProject();
  };

  const handleSelectTool = (tool: string) => {
    setCurrentTool(tool as Tool);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!currentProject || !canvasElementRef.current) return;

    const rect = canvasElementRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'select') {
      console.log('Select clicked at', x, y);
    } else if (currentTool === 'trendline') {
      if (!drawingToolRef.current.isCurrentlyDrawing()) {
        drawingToolRef.current.startDrawing(x, y);
      } else {
        const state = drawingToolRef.current.endDrawing();
        if (state) {
          const drawing = createTrendline(state.startX, state.startY, state.currentX, state.currentY);
          addDrawing(drawing);
          saveProject();
        }
      }
    } else if (currentTool === 'rectangle') {
      if (!drawingToolRef.current.isCurrentlyDrawing()) {
        drawingToolRef.current.startDrawing(x, y);
      } else {
        const state = drawingToolRef.current.endDrawing();
        if (state) {
          const width = Math.abs(state.currentX - state.startX);
          const height = Math.abs(state.currentY - state.startY);
          const minX = Math.min(state.startX, state.currentX);
          const minY = Math.min(state.startY, state.currentY);
          const drawing = createRectangle(minX, minY, width, height);
          addDrawing(drawing);
          saveProject();
        }
      }
    } else if (currentTool === 'circle') {
      if (!drawingToolRef.current.isCurrentlyDrawing()) {
        drawingToolRef.current.startDrawing(x, y);
      } else {
        const state = drawingToolRef.current.endDrawing();
        if (state) {
          const radius = Math.sqrt(
            Math.pow(state.currentX - state.startX, 2) +
            Math.pow(state.currentY - state.startY, 2)
          );
          const drawing = createCircle(state.startX, state.startY, radius);
          addDrawing(drawing);
          saveProject();
        }
      }
    } else if (currentTool === 'arrow') {
      if (!drawingToolRef.current.isCurrentlyDrawing()) {
        drawingToolRef.current.startDrawing(x, y);
      } else {
        const state = drawingToolRef.current.endDrawing();
        if (state) {
          const drawing = createArrow(state.startX, state.startY, state.currentX, state.currentY);
          addDrawing(drawing);
          saveProject();
        }
      }
    } else if (currentTool === 'text') {
      const text = prompt('Enter text:', 'Text');
      if (text) {
        const drawing = createText(x, y, text);
        addDrawing(drawing);
        saveProject();
      }
    } else if (currentAnnotationTool) {
      // Handle trading annotations
      const candleIndex = Math.floor(x / 40); // Rough estimate
      
      switch (currentAnnotationTool) {
        case 'fvg':
          const fvg = createFVG(candleIndex, candleIndex + 1, 1.0900, 1.0850, 'bullish');
          addAnnotation(fvg);
          saveProject();
          break;
        case 'ob':
          const ob = createOrderBlock(candleIndex, candleIndex + 1, 1.0900, 1.0850, 'bullish');
          addAnnotation(ob);
          saveProject();
          break;
        case 'liq':
          const liq = createLiquidity(candleIndex, 1.0875, 'bullish', 'Liquidity');
          addAnnotation(liq);
          saveProject();
          break;
        case 'bos':
          const bos = createBOS(candleIndex, 1.0875, 'bullish');
          addAnnotation(bos);
          saveProject();
          break;
        case 'mss':
          const mss = createMSS(candleIndex, 1.0875, 'bullish');
          addAnnotation(mss);
          saveProject();
          break;
      }
      setCurrentAnnotationTool(null);
    }
  };

  if (view === 'dashboard') {
    return (
      <Dashboard
        projects={loadedProjects}
        onCreateProject={handleCreateProject}
        onLoadProject={handleLoadProject}
      />
    );
  }

  if (!currentProject) {
    return <div className="flex items-center justify-center h-screen" style={{ backgroundColor: '#000000' }}>
      <p style={{ color: '#999999' }}>Loading...</p>
    </div>;
  }

  return (
    <div
      className="flex h-screen"
      style={{ backgroundColor: '#000000' }}
    >
      {/* Left Toolbar */}
      <Toolbar
        project={currentProject}
        onAddCandle={handleAddCandle}
        onSelectTool={handleSelectTool}
      />

      {/* Main Editor Area */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div
          className="border-b px-6 py-4 flex justify-between items-center"
          style={{
            backgroundColor: '#1a1a1a',
            borderColor: '#333333',
          }}
        >
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#ffffff' }}>
              {currentProject.name}
            </h1>
            <p
              className="text-sm"
              style={{ color: '#999999' }}
            >
              Tool: {currentTool.toUpperCase()}
            </p>
          </div>
          <button
            onClick={() => {
              setView('dashboard');
            }}
            className="font-medium py-2 px-4 transition border"
            style={{
              backgroundColor: '#2a2a2a',
              color: '#ffffff',
              borderColor: '#333333',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#3a3a3a';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#2a2a2a';
            }}
          >
            Back to Dashboard
          </button>
        </div>

        {/* Editor Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Canvas Area */}
          <div className="flex-1 flex flex-col overflow-auto">
            {/* Annotation Toolbar */}
            <AnnotationToolbar
              onSelectAnnotation={(type) => {
                setCurrentAnnotationTool(type);
                setCurrentTool('select');
              }}
            />
            <div
              className="flex-1 flex items-center justify-center"
              style={{ backgroundColor: '#000000' }}
            >
              <div
                onMouseMove={(e) => {
                  if (!canvasElementRef.current) return;
                  const rect = canvasElementRef.current.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const y = e.clientY - rect.top;
                  drawingToolRef.current.updateDrawing(x, y);
                }}
              >
                <Canvas
                  ref={canvasElementRef}
                  project={currentProject}
                  isPlaying={isPlaying}
                  playbackSpeed={playbackSpeed}
                  onTimeUpdate={(time) => setCurrentTime(time)}
                  onClick={handleCanvasClick}
                />
              </div>
            </div>

            {/* Timeline */}
            <Timeline
              project={currentProject}
              currentTime={currentTime}
              isPlaying={isPlaying}
              onPlay={play}
              onPause={pause}
              onSeek={(time) => setCurrentTime(time)}
              onSpeedChange={setPlaybackSpeed}
            />
          </div>

          {/* Right Panel */}
          <div
            className="w-80 flex flex-col border-l overflow-hidden"
            style={{
              backgroundColor: '#1a1a1a',
              borderColor: '#333333',
            }}
          >
            {/* Panel Mode Selector */}
            <div
              className="flex border-b"
              style={{
                backgroundColor: '#0a0a0a',
                borderColor: '#333333',
              }}
            >
              <button
                onClick={() => setRightPanelMode('properties')}
                className="flex-1 py-2 text-xs font-bold transition"
                style={{
                  backgroundColor: rightPanelMode === 'properties' ? '#2a2a2a' : '#1a1a1a',
                  color: '#ffffff',
                  borderBottom: rightPanelMode === 'properties' ? '2px solid #cc0000' : 'none',
                }}
              >
                Properties
              </button>
              <button
                onClick={() => setRightPanelMode('export')}
                className="flex-1 py-2 text-xs font-bold transition"
                style={{
                  backgroundColor: rightPanelMode === 'export' ? '#2a2a2a' : '#1a1a1a',
                  color: '#ffffff',
                  borderBottom: rightPanelMode === 'export' ? '2px solid #cc0000' : 'none',
                }}
              >
                Export
              </button>
              <button
                onClick={() => setRightPanelMode('keyframes')}
                className="flex-1 py-2 text-xs font-bold transition"
                style={{
                  backgroundColor: rightPanelMode === 'keyframes' ? '#2a2a2a' : '#1a1a1a',
                  color: '#ffffff',
                  borderBottom: rightPanelMode === 'keyframes' ? '2px solid #cc0000' : 'none',
                }}
              >
                Keyframes
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto">
              {rightPanelMode === 'properties' && (
                <PropertiesPanel
                  project={currentProject}
                  selectedObjectId={selectedObjectId}
                  onUpdateCandle={handleUpdateCandle}
                  onAddCandle={handleAddCandle}
                />
              )}
              {rightPanelMode === 'export' && (
                <ExportPanel
                  project={currentProject}
                  onExport={(format, quality) => {
                    // Export handler
                    console.log('Export:', format, quality);
                  }}
                />
              )}
              {rightPanelMode === 'keyframes' && (
                <KeyframeEditor animation={null} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
