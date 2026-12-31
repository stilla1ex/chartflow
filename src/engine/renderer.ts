/**
 * ChartFlow Canvas Renderer
 * Deterministic HTML5 Canvas rendering engine for OHLC candles, annotations, and camera animations
 */

import { OHLCCandle, Annotation, Drawing, CameraKeyframe, Track } from '@/src/types/chart';
import { interpolateEasing } from '@/src/engine/easing';

export interface RenderContext {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  dpr: number; // Device pixel ratio
}

export interface CameraState {
  x: number; // Pan X (pixels)
  y: number; // Pan Y (pixels)
  zoom: number; // 1 = 100%
}

export interface ChartRenderConfig {
  // Price range
  minPrice: number;
  maxPrice: number;

  // Chart dimensions (in world space)
  chartWidth: number; // pixels
  chartHeight: number; // pixels

  // Candle rendering
  candleWidth: number; // pixels per candle
  candleGap: number; // pixels between candles
  wickWidth: number; // pixels
  bodyCornerRadius: number; // pixels

  // Colors
  bullishColor: string;
  bearishColor: string;
  wickColor: string;
  gridColor: string;

  // Animation
  enableAnimation: boolean;
  currentTime: number; // seconds
}

/**
 * Initialize a render context from a canvas element
 */
export function initRenderContext(canvas: HTMLCanvasElement): RenderContext {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;

  canvas.width = width * dpr;
  canvas.height = height * dpr;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.scale(dpr, dpr);

  return {
    canvas,
    ctx,
    width,
    height,
    dpr,
  };
}

/**
 * Clear canvas and fill with background
 */
export function clearCanvas(rc: RenderContext, backgroundColor: string = '#0D1018'): void {
  const { ctx, width, height } = rc;
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Calculate pixel-to-price ratio
 */
export function getPriceToPixelRatio(
  minPrice: number,
  maxPrice: number,
  chartHeight: number
): number {
  return chartHeight / (maxPrice - minPrice);
}

/**
 * Convert price to canvas Y coordinate (inverted, since canvas Y goes down)
 */
export function priceToY(
  price: number,
  minPrice: number,
  maxPrice: number,
  chartHeight: number,
  chartOffsetY: number = 0
): number {
  const ratio = getPriceToPixelRatio(minPrice, maxPrice, chartHeight);
  return chartOffsetY + chartHeight - (price - minPrice) * ratio;
}

/**
 * Render grid and price labels
 */
export function renderGrid(
  rc: RenderContext,
  config: ChartRenderConfig,
  chartOffsetX: number = 0,
  chartOffsetY: number = 0
): void {
  const { ctx, width, height } = rc;
  const { minPrice, maxPrice, chartWidth, chartHeight, gridColor } = config;

  // Vertical grid lines (price levels)
  const priceStep = (maxPrice - minPrice) / 10; // 10 levels
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 0.5;
  ctx.globalAlpha = 0.2;

  for (let i = 0; i <= 10; i++) {
    const price = minPrice + priceStep * i;
    const y = priceToY(price, minPrice, maxPrice, chartHeight, chartOffsetY);

    ctx.beginPath();
    ctx.moveTo(chartOffsetX, y);
    ctx.lineTo(chartOffsetX + chartWidth, y);
    ctx.stroke();

    // Price label
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#7C848F';
    ctx.font = '10px "JetBrains Mono"';
    ctx.textAlign = 'right';
    ctx.fillText(price.toFixed(2), chartOffsetX - 8, y + 3);
    ctx.globalAlpha = 0.2;
  }

  ctx.globalAlpha = 1;
}

/**
 * Render a single OHLC candle
 */
export function renderCandle(
  ctx: CanvasRenderingContext2D,
  candle: OHLCCandle,
  x: number,
  config: ChartRenderConfig,
  chartOffsetY: number = 0,
  animationProgress: number = 1 // 0-1, for animation
): void {
  const { minPrice, maxPrice, chartHeight, candleWidth, wickWidth, bodyCornerRadius, bullishColor, bearishColor, wickColor } = config;

  const isBullish = candle.direction === 'bullish';
  const bodyColor = isBullish ? bullishColor : bearishColor;

  // Calculate Y positions
  const openY = priceToY(candle.open, minPrice, maxPrice, chartHeight, chartOffsetY);
  const closeY = priceToY(candle.close, minPrice, maxPrice, chartHeight, chartOffsetY);
  const highY = priceToY(candle.high, minPrice, maxPrice, chartHeight, chartOffsetY);
  const lowY = priceToY(candle.low, minPrice, maxPrice, chartHeight, chartOffsetY);

  const bodyTop = Math.min(openY, closeY);
  const bodyBottom = Math.max(openY, closeY);
  const bodyHeight = bodyBottom - bodyTop;

  // Animate body growth (bottom-up for bullish, top-down for bearish)
  let animatedBodyHeight = bodyHeight * animationProgress;
  let animatedBodyTop = bodyTop;
  if (!isBullish) {
    animatedBodyTop = bodyBottom - animatedBodyHeight;
  }

  // Draw wick
  ctx.strokeStyle = wickColor;
  ctx.lineWidth = wickWidth;
  ctx.beginPath();
  ctx.moveTo(x + candleWidth / 2, highY);
  ctx.lineTo(x + candleWidth / 2, lowY);
  ctx.stroke();

  // Draw body
  ctx.fillStyle = bodyColor;
  ctx.globalAlpha = 0.9;
  if (bodyHeight > 0.5) {
    // Rectangle with rounded corners
    const radius = Math.min(bodyCornerRadius, candleWidth / 2);
    ctx.beginPath();
    ctx.roundRect(x, animatedBodyTop, candleWidth, animatedBodyHeight, radius);
    ctx.fill();
  } else {
    // Doji or tiny body - draw as line
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, animatedBodyTop);
    ctx.lineTo(x + candleWidth, animatedBodyTop);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
}

/**
 * Render all candles in a track
 */
export function renderCandleTrack(
  ctx: CanvasRenderingContext2D,
  candles: OHLCCandle[],
  config: ChartRenderConfig,
  chartOffsetX: number = 0,
  chartOffsetY: number = 0
): void {
  const { candleWidth, candleGap } = config;
  const totalSpacing = candleWidth + candleGap;

  candles.forEach((candle, index) => {
    const x = chartOffsetX + index * totalSpacing;
    const animationProgress = 1; // TODO: Calculate from candle.animationStartTime and config.currentTime
    renderCandle(ctx, candle, x, config, chartOffsetY, animationProgress);
  });
}

/**
 * Render annotations (FVG, Order Block, etc.)
 */
export function renderAnnotation(
  ctx: CanvasRenderingContext2D,
  annotation: Annotation,
  config: ChartRenderConfig,
  chartOffsetX: number = 0,
  chartOffsetY: number = 0,
  candleWidth: number = 20,
  candleGap: number = 2
): void {
  const { minPrice, maxPrice, chartHeight } = config;
  const totalSpacing = candleWidth + candleGap;

  const [startIdx, endIdx] = annotation.candleIndices;
  const startX = chartOffsetX + startIdx * totalSpacing;
  const endX = chartOffsetX + (endIdx + 1) * totalSpacing;
  const width = endX - startX;

  // For now, just render a filled rectangle representing the annotation area
  ctx.fillStyle = annotation.color;
  ctx.globalAlpha = annotation.opacity;
  ctx.fillRect(startX, chartOffsetY, width, chartHeight);
  ctx.globalAlpha = 1;

  // Border
  ctx.strokeStyle = annotation.color;
  ctx.lineWidth = annotation.lineWidth;
  ctx.strokeRect(startX, chartOffsetY, width, chartHeight);
}

/**
 * Render drawings (trendlines, arrows, etc.)
 */
export function renderDrawing(
  ctx: CanvasRenderingContext2D,
  drawing: Drawing,
  rc: RenderContext
): void {
  ctx.strokeStyle = drawing.color;
  ctx.lineWidth = drawing.lineWidth;
  ctx.globalAlpha = drawing.opacity;

  switch (drawing.type) {
    case 'trendline':
      if (drawing.points.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
        for (let i = 1; i < drawing.points.length; i++) {
          ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
        }
        ctx.stroke();
      }
      break;

    case 'rectangle':
      if (drawing.points.length >= 2) {
        const x = Math.min(drawing.points[0].x, drawing.points[1].x);
        const y = Math.min(drawing.points[0].y, drawing.points[1].y);
        const w = Math.abs(drawing.points[1].x - drawing.points[0].x);
        const h = Math.abs(drawing.points[1].y - drawing.points[0].y);
        if (drawing.fill) {
          ctx.fillStyle = drawing.fill;
          ctx.fillRect(x, y, w, h);
        }
        ctx.strokeRect(x, y, w, h);
      }
      break;

    case 'arrow':
      if (drawing.points.length >= 2) {
        const from = drawing.points[0];
        const to = drawing.points[drawing.points.length - 1];
        const headlen = 15;
        const angle = Math.atan2(to.y - from.y, to.x - from.x);

        // Draw line
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        // Draw arrowhead
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - headlen * Math.cos(angle - Math.PI / 6), to.y - headlen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(to.x - headlen * Math.cos(angle + Math.PI / 6), to.y - headlen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
      }
      break;

    case 'text':
      if (drawing.points.length >= 1 && drawing.text) {
        ctx.fillStyle = drawing.color;
        ctx.font = `${drawing.fontSize || 14}px "Inter"`;
        ctx.fillText(drawing.text, drawing.points[0].x, drawing.points[0].y);
      }
      break;
  }

  ctx.globalAlpha = 1;
}

/**
 * Interpolate camera state between keyframes
 */
export function interpolateCameraState(
  keyframes: CameraKeyframe[],
  currentTime: number
): CameraState {
  if (keyframes.length === 0) {
    return { x: 0, y: 0, zoom: 1 };
  }

  if (keyframes.length === 1) {
    return {
      x: keyframes[0].x,
      y: keyframes[0].y,
      zoom: keyframes[0].zoom,
    };
  }

  // Find surrounding keyframes
  let prevKeyframe = keyframes[0];
  let nextKeyframe = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (keyframes[i].time <= currentTime && currentTime < keyframes[i + 1].time) {
      prevKeyframe = keyframes[i];
      nextKeyframe = keyframes[i + 1];
      break;
    }
  }

  if (currentTime <= prevKeyframe.time) {
    return {
      x: prevKeyframe.x,
      y: prevKeyframe.y,
      zoom: prevKeyframe.zoom,
    };
  }

  if (currentTime >= nextKeyframe.time) {
    return {
      x: nextKeyframe.x,
      y: nextKeyframe.y,
      zoom: nextKeyframe.zoom,
    };
  }

  // Interpolate
  const duration = nextKeyframe.time - prevKeyframe.time;
  const elapsed = currentTime - prevKeyframe.time;
  const progress = interpolateEasing(elapsed / duration, nextKeyframe.easing);

  return {
    x: prevKeyframe.x + (nextKeyframe.x - prevKeyframe.x) * progress,
    y: prevKeyframe.y + (nextKeyframe.y - prevKeyframe.y) * progress,
    zoom: prevKeyframe.zoom + (nextKeyframe.zoom - prevKeyframe.zoom) * progress,
  };
}

/**
 * Apply camera transform to context
 */
export function applyCameraTransform(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  rc: RenderContext
): void {
  const { width, height } = rc;
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(camera.x - width / 2, camera.y - height / 2);
}

/**
 * Full render pass for a single frame
 */
export function renderFrame(
  rc: RenderContext,
  config: ChartRenderConfig,
  candleTrack: Track | undefined,
  annotationTracks: Track[],
  drawingTracks: Track[],
  cameraTrack: Track | undefined,
  backgroundColor: string = '#0D1018'
): void {
  const { ctx, width, height } = rc;

  // Clear
  clearCanvas(rc, backgroundColor);

  // Calculate camera state
  const cameraKeyframes = cameraTrack?.cameraKeyframes || [];
  const camera = interpolateCameraState(cameraKeyframes, config.currentTime);

  // Save context state
  ctx.save();

  // Apply camera transform
  applyCameraTransform(ctx, camera, rc);

  // Render grid
  renderGrid(rc, config);

  // Render candles
  if (candleTrack?.candles && candleTrack.visible && !candleTrack.locked) {
    renderCandleTrack(ctx, candleTrack.candles, config);
  }

  // Render annotations
  annotationTracks.forEach((track) => {
    if (track.annotations && track.visible && !track.locked) {
      track.annotations.forEach((annotation) => {
        renderAnnotation(ctx, annotation, config);
      });
    }
  });

  // Render drawings
  drawingTracks.forEach((track) => {
    if (track.drawings && track.visible && !track.locked) {
      track.drawings.forEach((drawing) => {
        renderDrawing(ctx, drawing, rc);
      });
    }
  });

  // Restore context state
  ctx.restore();
}
