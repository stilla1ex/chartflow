/**
 * ChartFlow Shared Type Definitions
 * Single source of truth for all types used across frontend and backend
 */
export interface OHLC {
    open: number;
    high: number;
    low: number;
    close: number;
}
export interface Candle {
    id: string;
    ohlc: OHLC;
    timeIndex: number;
    position: {
        x: number;
        y: number;
    };
    bodyWidth: number;
    color: 'bullish' | 'bearish';
    wickColor: string;
    animations: Animation[];
}
export interface DrawingObject {
    id: string;
    type: 'trendline' | 'hline' | 'vline' | 'rectangle' | 'arrow' | 'circle' | 'path' | 'text' | 'fib' | 'wave';
    color: string;
    borderWidth: number;
    opacity: number;
    content?: string;
    price?: number;
    startPrice?: number;
    endPrice?: number;
    highPrice?: number;
    lowPrice?: number;
    startTime?: number;
    endTime?: number;
    animationStartTime?: number;
    animationDuration?: number;
    position?: {
        x: number;
        y: number;
    };
    dimensions?: {
        width: number;
        height: number;
    };
    rotation?: number;
    animations?: Animation[];
}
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
export interface TradingAnnotation extends Annotation {
    startCandleIndex: number;
    endCandleIndex: number;
    highPrice: number;
    lowPrice: number;
}
export interface KeyFrame {
    time: number;
    value: any;
    easing: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'custom';
    customBezier?: [number, number, number, number];
}
export interface Animation {
    id: string;
    objectId: string;
    property: 'opacity' | 'scale' | 'x' | 'y' | 'rotation' | 'height' | 'width' | 'scaleY' | 'scaleX';
    keyframes: KeyFrame[];
    startTime: number;
    endTime: number;
    duration: number;
}
export interface TimelineTrack {
    id: string;
    objectId: string;
    objectName: string;
    animations: Animation[];
    locked: boolean;
    visible: boolean;
}
export interface Timeline {
    duration: number;
    tracks: TimelineTrack[];
    playbackPosition: number;
    fps: number;
}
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
export interface CanvasSettings {
    width: number;
    height: number;
    aspectRatio: '16:9' | '9:16' | '1:1' | '4:5' | 'custom';
}
export interface ExportSettings {
    format: 'mp4' | 'gif' | 'png' | 'png-sequence';
    quality: 'low' | 'medium' | 'high' | '4k';
    fps: 24 | 30 | 50 | 60;
    bitrate: number;
    duration: number;
    aspectRatio: '16:9' | '9:16' | '1:1' | '4:5' | 'custom';
}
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
export interface User {
    id: string;
    email: string;
    displayName: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface Workspace {
    id: string;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
export interface WorkspaceMember {
    id: string;
    workspaceId: string;
    userId: string;
    role: 'owner' | 'admin' | 'member';
    createdAt: Date;
    updatedAt: Date;
}
export interface Session {
    id: string;
    userId: string;
    workspaceId: string;
    expiresAt: Date;
    createdAt: Date;
}
export interface OAuthAccount {
    id: string;
    userId: string;
    provider: 'google' | 'github';
    providerAccountId: string;
    createdAt: Date;
}
//# sourceMappingURL=types.d.ts.map