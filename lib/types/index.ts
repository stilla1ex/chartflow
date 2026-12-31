/**
 * ChartFlow Type Definitions
 * Core data structures for the trading chart animation studio
 */

// OHLC Data Structure
export interface OHLC {
  open: number;
  high: number;
  low: number;
  close: number;
}

// Candle Object
export interface Candle {
  id: string;
  ohlc: OHLC;
  timeIndex: number;
  position: { x: number; y: number };
  bodyWidth: number;
  color: 'bullish' | 'bearish';
  wickColor: string;
  animations: Animation[];
}

// Drawing Objects
export interface DrawingObject {
  id: string;
  type:
    | 'trendline'
    | 'hline'
    | 'vline'
    | 'rectangle'
    | 'arrow'
    | 'circle'
    | 'path'
    | 'text'
    | 'fib'
    | 'wave';
  position: { x: number; y: number };
  dimensions: { width: number; height: number };
  color: string;
  borderWidth: number;
  opacity: number;
  rotation: number;
  animations: Animation[];
  content?: string; // For text objects
}

// Annotations
export interface Annotation {
  id: string;
  type: 'fvg' | 'orderblock' | 'liquidity' | 'bos' | 'mss' | 'structure';
  candleIndices: number[];
  properties: {
    color: string;
    label: string;
    direction?: 'bullish' | 'bearish';
  };
  animations: Animation[];
}

// Trading Annotation (Fair Value Gap, Order Block, etc)
export interface TradingAnnotation extends Annotation {
  startCandleIndex: number;
  endCandleIndex: number;
  highPrice: number;
  lowPrice: number;
}

// Keyframe for animation
export interface KeyFrame {
  time: number;
  value: any;
  easing: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'custom';
  customBezier?: [number, number, number, number];
}

// Animation
export interface Animation {
  id: string;
  objectId: string;
  property:
    | 'opacity'
    | 'scale'
    | 'x'
    | 'y'
    | 'rotation'
    | 'height'
    | 'width'
    | 'scaleY'
    | 'scaleX';
  keyframes: KeyFrame[];
  startTime: number;
  endTime: number;
  duration: number;
}

// Timeline Track
export interface TimelineTrack {
  id: string;
  objectId: string;
  objectName: string;
  animations: Animation[];
  locked: boolean;
  visible: boolean;
}

// Timeline
export interface Timeline {
  duration: number;
  tracks: TimelineTrack[];
  playbackPosition: number;
  fps: number;
}

// Chart Settings
export interface ChartSettings {
  title: string;
  symbol: string;
  timeframe: string;
  minPrice: number;
  maxPrice: number;
  candleWidth: number;
  gridColor: string;
  backgroundColor: string;
}

// Canvas Settings
export interface CanvasSettings {
  width: number;
  height: number;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5' | 'custom';
}

// Export Settings
export interface ExportSettings {
  format: 'mp4' | 'gif' | 'png' | 'png-sequence';
  quality: 'low' | 'medium' | 'high' | '4k';
  fps: 24 | 30 | 50 | 60;
  bitrate: number;
  duration: number;
  aspectRatio: '16:9' | '9:16' | '1:1' | '4:5' | 'custom';
}

// Project
export interface Project {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  chart: ChartSettings;
  canvas: CanvasSettings;
  candles: Candle[];
  drawings: DrawingObject[];
  annotations: Annotation[];
  timeline: Timeline;
  exportSettings: ExportSettings;
}

// Undo/Redo State
export interface UndoRedoState {
  history: Project[];
  historyIndex: number;
}

// Store State
export interface EditorState {
  projects: Project[];
  currentProject: Project | null;
  selectedObjectId: string | null;
  isPlaying: boolean;
  playbackSpeed: number;
  
  // Actions
  createProject: (name: string) => void;
  loadProject: (projectId: string) => void;
  saveProject: () => void;
  deleteProject: (projectId: string) => void;
  
  addCandle: (ohlc: OHLC) => void;
  updateCandle: (candleId: string, updates: Partial<Candle>) => void;
  deleteCandle: (candleId: string) => void;
  
  addDrawing: (drawing: DrawingObject) => void;
  updateDrawing: (drawingId: string, updates: Partial<DrawingObject>) => void;
  deleteDrawing: (drawingId: string) => void;
  
  addAnnotation: (annotation: Annotation) => void;
  updateAnnotation: (annotationId: string, updates: Partial<Annotation>) => void;
  deleteAnnotation: (annotationId: string) => void;
  
  selectObject: (objectId: string | null) => void;
  
  undo: () => void;
  redo: () => void;
  
  updateTimeline: (timeline: Timeline) => void;
  play: () => void;
  pause: () => void;
  setPlaybackSpeed: (speed: number) => void;
  
  updateChartSettings: (settings: Partial<ChartSettings>) => void;
  updateExportSettings: (settings: Partial<ExportSettings>) => void;
}
