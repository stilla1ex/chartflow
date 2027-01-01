/**
 * ChartFlow Shared Type Definitions
 * Single source of truth for all types used across frontend and backend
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
  
  // Visual properties
  color: string;
  borderWidth: number;
  opacity: number;
  content?: string; // For text objects
  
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
  
  // Legacy canvas coordinates (backward compat only, not used for new drawings)
  position?: { x: number; y: number };
  dimensions?: { width: number; height: number };
  rotation?: number;
  animations?: Animation[];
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

// Scene Document (versioned JSON artifact)
export interface SceneDocument {
  version: 1;
  id: string;
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  canvas: CanvasSettings;
  chart: ChartSettings;
  candles: Candle[];
  drawings: DrawingObject[];
  annotations: Annotation[];
  timeline: Timeline;
  exportSettings: ExportSettings;
}

// Project
export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  currentSceneId: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// User
export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: Date;
  updatedAt: Date;
}

// Workspace
export interface Workspace {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Workspace Member
export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member';
  createdAt: Date;
  updatedAt: Date;
}

// Session
export interface Session {
  id: string;
  userId: string;
  workspaceId: string;
  expiresAt: Date;
  createdAt: Date;
}

// OAuth Account
export interface OAuthAccount {
  id: string;
  userId: string;
  provider: 'google' | 'github';
  providerAccountId: string;
  createdAt: Date;
}
