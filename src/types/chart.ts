/**
 * ChartFlow Chart Data Types
 * Core OHLC, annotation, animation, and project data structures with validation
 */

// OHLC Candle
export interface OHLCCandle {
  id: string;
  timestamp: number; // Unix timestamp in ms
  open: number;
  high: number;
  low: number;
  close: number;

  // Computed properties (derived from OHLC)
  direction: 'bullish' | 'bearish'; // bullish if close >= open, else bearish
  bodySize: number; // |close - open| in pips
  upperWick: number; // high - Math.max(open, close)
  lowerWick: number; // Math.min(open, close) - low
  range: number; // high - low

  // Animation state
  animationStartTime?: number; // ms relative to track start
  animationDuration?: number; // ms
  animationMode?: 'sequential' | 'body-growth' | 'wick-reveal' | 'live-formation' | 'group';
  animationEasing?: EasingCurve;
}

// Keyframe for animations
export interface Keyframe {
  id: string;
  time: number; // seconds
  value: Record<string, any>;
  easing: EasingCurve;
}

export type EasingCurve = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | {
  type: 'cubic-bezier';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

// Camera keyframe for pan/zoom
export interface CameraKeyframe {
  id: string;
  time: number; // seconds
  x: number; // Pan X (pixels)
  y: number; // Pan Y (pixels)
  zoom: number; // Zoom level (1 = 100%)
  easing: EasingCurve;
}

// Annotation (FVG, Order Block, MSS, Liquidity, etc.)
export interface Annotation {
  id: string;
  type: 'fvg' | 'order-block' | 'mss' | 'liquidity-sweep' | 'bos' | 'structure';
  candleIndices: [number, number]; // [startIdx, endIdx]
  timeRange: [number, number]; // [startTime, endTime] in seconds
  
  // Visual properties
  color: string; // Hex color
  opacity: number; // 0-1
  lineWidth: number; // pixels
  
  // Metadata
  label: string;
  direction?: 'bullish' | 'bearish';
}

// Drawing object (trendline, arrow, rectangle, etc.)
export interface Drawing {
  id: string;
  type: 'trendline' | 'horizontal-line' | 'vertical-line' | 'rectangle' | 'arrow' | 'path' | 'text' | 'fibonacci' | 'circle' | 'wave';
  
  // Visual properties
  color: string;
  lineWidth: number;
  opacity: number;
  fill?: string;
  
  // Chart position (permanent location - which candle and price level)
  // Note: startTime/endTime are chart positions (which candles), NOT video timing
  price?: number;
  startPrice?: number;
  endPrice?: number;
  highPrice?: number;
  lowPrice?: number;
  startTime?: number;
  endTime?: number;
  
  // Animation timing (independent from chart position)
  animationStartTime?: number;
  animationDuration?: number;
  animationMode?: 'sequential' | 'body-growth' | 'wick-reveal' | 'live-formation' | 'group';
  
  // Text-specific
  text?: string;
  fontSize?: number;
  
  // Legacy canvas coordinates (backward compat only)
  points?: Array<{ x: number; y: number }>;
}

// Audio clip metadata
export interface AudioClip {
  id: string;
  name: string;
  url: string; // Data URL or external URL
  startTime: number; // seconds
  duration: number; // seconds
  volume: number; // 0-1
}

// Timeline track
export interface Track {
  id: string;
  name: string;
  type: 'candles' | 'annotations' | 'drawings' | 'camera' | 'audio';
  
  // Track state
  visible: boolean;
  locked: boolean;
  
  // Track content
  candles?: OHLCCandle[];
  annotations?: Annotation[];
  drawings?: Drawing[];
  cameraKeyframes?: CameraKeyframe[];
  audioClips?: AudioClip[];
}

// Project settings
export interface ProjectSettings {
  width: number; // pixels
  height: number; // pixels
  aspectRatio: '9:16' | '16:9' | '1:1' | '4:5' | 'custom';
  fps: number; // 24, 30, 60
  duration: number; // seconds
  
  // Export settings
  exportFormat: 'mp4' | 'png' | 'gif';
  exportQuality: 'low' | 'medium' | 'high' | '4k';
  exportBitrate: number; // kbps
}

// Main project document
export interface Project {
  id: string;
  name: string;
  createdAt: number; // Unix timestamp in ms
  updatedAt: number;
  
  // Settings
  settings: ProjectSettings;
  
  // Timeline data
  tracks: Track[];
  
  // Metadata
  description?: string;
  tags?: string[];
  
  // Template flag
  isTemplate?: boolean;
}

// Chart data point (for price calculations)
export interface ChartDataPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

// OHLC validation and computation helpers
export function validateAndComputeOHLC(input: Partial<OHLCCandle>): OHLCCandle {
  const { open = 0, close = 0, high, low } = input;
  
  // Enforce OHLC invariants
  const computedHigh = Math.max(open, close, high || open, high || close);
  const computedLow = Math.min(open, close, low || open, low || close);
  
  const direction = close >= open ? 'bullish' : 'bearish';
  const bodySize = Math.abs(close - open);
  const upperWick = computedHigh - Math.max(open, close);
  const lowerWick = Math.min(open, close) - computedLow;
  const range = computedHigh - computedLow;
  
  return {
    id: input.id || `candle-${Date.now()}`,
    timestamp: input.timestamp || Date.now(),
    open,
    close,
    high: computedHigh,
    low: computedLow,
    direction,
    bodySize,
    upperWick,
    lowerWick,
    range,
    animationMode: input.animationMode || 'sequential',
    animationEasing: input.animationEasing || 'ease-in-out',
  };
}

// Convert candle coordinates to canvas pixels
export function candleToCanvasCoords(
  candle: OHLCCandle,
  minPrice: number,
  maxPrice: number,
  canvasHeight: number,
  canvasWidth: number,
  xPos: number,
  pipsPerPixel: number
): {
  bodyTop: number;
  bodyBottom: number;
  wickTop: number;
  wickBottom: number;
  centerX: number;
} {
  const priceRange = maxPrice - minPrice;
  const pixelPerPip = canvasHeight / priceRange;
  
  const openY = canvasHeight - (candle.open - minPrice) * pixelPerPip;
  const closeY = canvasHeight - (candle.close - minPrice) * pixelPerPip;
  const highY = canvasHeight - (candle.high - minPrice) * pixelPerPip;
  const lowY = canvasHeight - (candle.low - minPrice) * pixelPerPip;
  
  return {
    bodyTop: Math.min(openY, closeY),
    bodyBottom: Math.max(openY, closeY),
    wickTop: highY,
    wickBottom: lowY,
    centerX: xPos,
  };
}
