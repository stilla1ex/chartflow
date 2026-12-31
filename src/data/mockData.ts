/**
 * Mock Data for ChartFlow
 * All frontend mock data in one typed file for easy backend replacement
 */

export interface TradeAnnotation {
  id: string;
  type: 'liquidity' | 'mss' | 'fvg' | 'arrow' | 'short-position';
  label: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  startTime: number;
  endTime: number;
}

export interface TimelineClip {
  id: string;
  trackId: string;
  name: string;
  startTime: number;
  endTime: number;
  type: 'audio' | 'annotation' | 'drawing' | 'candle' | 'camera';
  data?: any;
}

export interface TimelineTrack {
  id: string;
  name: string;
  icon: string;
  trackWidth: number;
  visible: boolean;
  locked: boolean;
  clips: TimelineClip[];
}

export interface Keyframe {
  time: number;
  x?: number;
  y?: number;
  opacity?: number;
}

export interface CanvasCandle {
  id: string;
  x: number;
  openY: number;
  closeY: number;
  highY: number;
  lowY: number;
}

// Exact candles from screenshot in viewBox units
export const CANVAS_CANDLES: CanvasCandle[] = [
  { id: 'c1', x: 3, openY: 168, closeY: 163, highY: 158, lowY: 172 },
  { id: 'c2', x: 8, openY: 166, closeY: 150, highY: 146, lowY: 170 },
  { id: 'c3', x: 13, openY: 150, closeY: 163, highY: 145, lowY: 168 },
  { id: 'c4', x: 18, openY: 163, closeY: 155, highY: 150, lowY: 166 },
  { id: 'c5', x: 23, openY: 156, closeY: 140, highY: 136, lowY: 160 },
  { id: 'c6', x: 28, openY: 142, closeY: 122, highY: 118, lowY: 148 },
  { id: 'c7', x: 33, openY: 124, closeY: 108, highY: 103, lowY: 128 },
  { id: 'c8', x: 38, openY: 110, closeY: 98, highY: 92, lowY: 114 },
  { id: 'c9', x: 43, openY: 97, closeY: 108, highY: 92, lowY: 112 },
  { id: 'c10', x: 48, openY: 106, closeY: 116, highY: 80, lowY: 122 },
  { id: 'c11', x: 53, openY: 116, closeY: 108, highY: 102, lowY: 120 },
  { id: 'c12', x: 58, openY: 110, closeY: 128, highY: 104, lowY: 134 },
  { id: 'c13', x: 63, openY: 126, closeY: 110, highY: 104, lowY: 135 },
  { id: 'c14', x: 68, openY: 112, closeY: 98, highY: 92, lowY: 116 },
  { id: 'c15', x: 74, openY: 99, closeY: 113, highY: 80, lowY: 118 },
  { id: 'c16', x: 80, openY: 112, closeY: 138, highY: 106, lowY: 144 },
  { id: 'c17', x: 86, openY: 138, closeY: 162, highY: 132, lowY: 168 },
  { id: 'c18', x: 92, openY: 160, closeY: 172, highY: 154, lowY: 184 },
];

// Trade annotations for canvas
export const CANVAS_ANNOTATIONS: TradeAnnotation[] = [
  {
    id: 'bsl-1',
    type: 'liquidity',
    label: 'Buy-side Liquidity (BSL)',
    x: 64,
    y: 72,
    startTime: 0,
    endTime: 12,
  },
  {
    id: 'sweep-1',
    type: 'liquidity',
    label: 'Liquidity Sweep',
    x: 57,
    y: 158,
    startTime: 0,
    endTime: 12,
  },
  {
    id: 'sweep-arrow',
    type: 'arrow',
    label: '',
    x1: 54,
    y1: 151,
    x2: 63,
    y2: 135,
    startTime: 0,
    endTime: 12,
  },
  {
    id: 'mss-1',
    type: 'mss',
    label: 'MSS',
    x: 52,
    y: 174,
    startTime: 0,
    endTime: 12,
  },
  {
    id: 'fvg-1',
    type: 'fvg',
    label: '(Fair Value Gap)',
    x: 120,
    y: 150,
    startTime: 0,
    endTime: 12,
  },
  {
    id: 'short-pos',
    type: 'short-position',
    label: 'Short Position',
    x: 120,
    y: 115,
    startTime: 0,
    endTime: 12,
  },
];

// Timeline tracks and clips
export const TIMELINE_TRACKS: TimelineTrack[] = [
  {
    id: 'audio-1',
    name: 'Audio',
    icon: 'Volume2',
    trackWidth: 35,
    visible: true,
    locked: false,
    clips: [
      {
        id: 'audio-clip-1',
        trackId: 'audio-1',
        name: 'Voiceover — MSS Explanation.wav',
        startTime: 0.1,
        endTime: 12,
        type: 'audio',
      },
    ],
  },
  {
    id: 'annotations-1',
    name: 'Annotations',
    icon: 'Pencil',
    trackWidth: 35,
    visible: true,
    locked: false,
    clips: [
      {
        id: 'annot-clip-1',
        trackId: 'annotations-1',
        name: 'Liquidity Line',
        startTime: 3.2,
        endTime: 4.45,
        type: 'annotation',
      },
      {
        id: 'annot-clip-2',
        trackId: 'annotations-1',
        name: 'MSS Line',
        startTime: 4.55,
        endTime: 5.45,
        type: 'annotation',
      },
      {
        id: 'annot-clip-3',
        trackId: 'annotations-1',
        name: 'FVG Highlight Box',
        startTime: 5.55,
        endTime: 8.05,
        type: 'annotation',
      },
    ],
  },
  {
    id: 'drawings-1',
    name: 'Drawings',
    icon: 'Pencil',
    trackWidth: 35,
    visible: true,
    locked: false,
    clips: [
      {
        id: 'draw-clip-1',
        trackId: 'drawings-1',
        name: 'Short Trade Overlay',
        startTime: 3.2,
        endTime: 5.75,
        type: 'drawing',
      },
      {
        id: 'draw-clip-2',
        trackId: 'drawings-1',
        name: 'Arrow Annotation',
        startTime: 5.8,
        endTime: 8.05,
        type: 'drawing',
      },
    ],
  },
  {
    id: 'candles-1',
    name: 'Candles',
    icon: 'ChartCandlestick',
    trackWidth: 64,
    visible: true,
    locked: false,
    clips: [
      {
        id: 'candle-clip-1',
        trackId: 'candles-1',
        name: 'Candle Animation',
        startTime: 3.15,
        endTime: 8.05,
        type: 'candle',
      },
    ],
  },
  {
    id: 'camera-1',
    name: 'Camera',
    icon: 'Video',
    trackWidth: 35,
    visible: true,
    locked: false,
    clips: [
      {
        id: 'camera-clip-1',
        trackId: 'camera-1',
        name: 'Pan & Zoom — Sweep to FVG',
        startTime: 3.2,
        endTime: 8.05,
        type: 'camera',
      },
    ],
  },
];

// Properties panel data for selected candle
export const SELECTED_CANDLE_PROPERTIES = {
  number: 14,
  sentiment: 'Bearish',
  ohlc: {
    open: '1.08820',
    high: '1.08865',
    low: '1.08610',
    close: '1.08635',
  },
  body: '18.5 pips',
  appearance: {
    bodyColor: '#EF4444',
    wickColor: '#F87171',
    wickThickness: '1.5px',
    opacity: '100%',
  },
  animation: {
    mode: 'Sequential Reveal / Live Formation',
    easing: 'Ease In-Out',
    start: '00:03.20s',
    duration: '0.85s',
    revealStyle: 'Wick & Body Growth',
  },
};

// Project metadata
export const PROJECT_METADATA = {
  name: 'EUR/USD Liquidity Sweep & MSS Breakdown',
  format: '1080x1920 • 9:16 Vertical',
  status: 'Draft saved',
  fps: 30,
  duration: { current: 4.12, total: 12.0 },
};

// User profile mock
export const USER_PROFILE = {
  name: 'User',
  avatar: 'https://i.pravatar.cc/32?img=1',
};

// UI state defaults
export const UI_STATE = {
  currentTab: 'Animation Editor', // 'Dashboard', 'Animation Editor', 'Templates', 'Export Studio'
  selectedTool: 'Select/Move',
  selectedTrack: 'candles-1',
  playheadPosition: 4.12, // seconds
  loopEnabled: false,
  playbackSpeed: 1,
  previewMode: false,
};
