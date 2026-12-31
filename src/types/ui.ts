// ChartFlow UI Types
export type ViewMode = 'dashboard' | 'editor' | 'templates' | 'export';
export type AspectRatio = '9:16' | '16:9' | '1:1' | '4:5' | 'custom';
export type ToolType = 
  | 'select' | 'candlestick' | 'group-candle' | 'trendline' | 'hline' 
  | 'rectangle' | 'arrow' | 'path' | 'text' | 'fibonacci' 
  | 'long-position' | 'short-position' | 'structure' | 'liquidity' | 'fvg' | 'ob' | 'camera';

export interface ChartFrameSpec {
  width: number;
  height: number;
  aspectRatio: AspectRatio;
  priceMin: number;
  priceMax: number;
  timeStart: string;
  timeEnd: string;
}

export interface ProjectMetadata {
  id: string;
  title: string;
  pair: string;
  timeframe: string;
  aspectRatio: AspectRatio;
  frameSpec: ChartFrameSpec;
  createdAt: Date;
  lastEdited: Date;
  duration: number; // ms
  fps: number;
  thumbnail?: string;
  status: 'draft' | 'published';
  savedAt?: Date;
  tags: string[];
}

export interface TrackType {
  id: string;
  name: string;
  type: 'audio' | 'annotations' | 'drawings' | 'candles' | 'camera';
  visible: boolean;
  locked: boolean;
  items: TrackItem[];
}

export interface TrackItem {
  id: string;
  startTime: number;
  duration: number;
  label: string;
  waveformData?: number[];
}

export interface EditorUIState {
  viewMode: ViewMode;
  selectedTool: ToolType;
  selectedCandle: string | null;
  selectedAnnotation: string | null;
  currentTime: number;
  isPlaying: boolean;
  playbackSpeed: number;
  showPreview: boolean;
  rightPanelMode: 'properties' | 'animation' | 'structure';
  tracks: TrackType[];
  zoom: number;
  panX: number;
  panY: number;
}

export interface ExportOptions {
  format: 'mp4' | 'gif' | 'png' | 'png-sequence';
  aspectRatio: AspectRatio;
  resolution: '720p' | '1080p' | '1440p' | '4k';
  fps: number;
  quality: 'low' | 'medium' | 'high' | 'lossless';
  bitrate?: number;
  background?: string;
  watermark?: boolean;
}
