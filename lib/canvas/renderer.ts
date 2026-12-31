/**
 * Canvas Rendering Engine for ChartFlow
 * Handles drawing candlesticks, annotations, and all chart elements
 */

import { Candle, DrawingObject, ChartSettings, Project } from '../types';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  canvas: HTMLCanvasElement;
  chartSettings: ChartSettings;
  project: Project;
  priceToPixelY: (price: number) => number;
  timeToPixelX: (timeIndex: number) => number;
  animationValues: Map<string, any>;
}

/**
 * Calculate pixel Y position from price
 */
export function priceToPixelY(
  price: number,
  minPrice: number,
  maxPrice: number,
  canvasHeight: number
): number {
  return canvasHeight - ((price - minPrice) / (maxPrice - minPrice)) * canvasHeight;
}

/**
 * Calculate pixel X position from time index
 */
export function timeToPixelX(
  timeIndex: number,
  candleWidth: number,
  padding: number = 20
): number {
  return padding + timeIndex * candleWidth;
}

/**
 * Draw a single candlestick
 */
export function drawCandle(
  ctx: CanvasRenderingContext2D,
  candle: Candle,
  x: number,
  y: number,
  candleWidth: number,
  priceToPixelFn: (price: number) => number,
  animatedOpacity: number = 1,
  animatedScale: number = 1
): void {
  const { ohlc } = candle;

  // Convert prices to pixel Y positions
  const openY = priceToPixelFn(ohlc.open);
  const highY = priceToPixelFn(ohlc.high);
  const lowY = priceToPixelFn(ohlc.low);
  const closeY = priceToPixelFn(ohlc.close);

  // Calculate body boundaries
  const bodyTopY = Math.min(openY, closeY);
  const bodyBottomY = Math.max(openY, closeY);
  const bodyHeight = bodyBottomY - bodyTopY;

  // Save context state
  ctx.save();
  ctx.globalAlpha = animatedOpacity;

  // Apply scale if animating
  if (animatedScale !== 1) {
    ctx.translate(x + candleWidth / 2, bodyTopY + bodyHeight / 2);
    ctx.scale(animatedScale, animatedScale);
    ctx.translate(-(x + candleWidth / 2), -(bodyTopY + bodyHeight / 2));
  }

  const centerX = x + candleWidth / 2;
  const wickWidth = 2;

  // Draw lower wick
  ctx.strokeStyle = '#999999';
  ctx.lineWidth = wickWidth;
  ctx.beginPath();
  ctx.moveTo(centerX, lowY);
  ctx.lineTo(centerX, bodyTopY);
  ctx.stroke();

  // Draw upper wick
  ctx.beginPath();
  ctx.moveTo(centerX, bodyBottomY);
  ctx.lineTo(centerX, highY);
  ctx.stroke();

  // Draw body
  // Bullish = White, Bearish = Red
  ctx.fillStyle = candle.color === 'bullish' ? '#ffffff' : '#cc0000';
  const bodyWidth = candleWidth * 0.75;
  ctx.fillRect(
    x + (candleWidth - bodyWidth) / 2,
    bodyTopY,
    bodyWidth,
    Math.max(bodyHeight, 1)
  );

  // Draw body border
  ctx.strokeStyle = candle.color === 'bullish' ? '#ffffff' : '#ff0000';
  ctx.lineWidth = 1;
  ctx.strokeRect(
    x + (candleWidth - bodyWidth) / 2,
    bodyTopY,
    bodyWidth,
    Math.max(bodyHeight, 1)
  );

  ctx.restore();
}

/**
 * Draw grid lines
 */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  gridColor: string,
  minPrice: number,
  maxPrice: number,
  candleWidth: number
): void {
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 1;

  // Horizontal grid lines (price levels)
  const priceStep = (maxPrice - minPrice) / 10;
  for (let i = 0; i <= 10; i++) {
    const price = minPrice + i * priceStep;
    const y = priceToPixelY(price, minPrice, maxPrice, canvasHeight);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvasWidth, y);
    ctx.stroke();
  }

  // Vertical grid lines (time)
  const lineSpacing = candleWidth * 5;
  for (let x = 0; x < canvasWidth; x += lineSpacing) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvasHeight);
    ctx.stroke();
  }
}

/**
 * Draw price scale on the right
 */
export function drawPriceScale(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  minPrice: number,
  maxPrice: number,
  scaleWidth: number = 60
): void {
  const x = canvasWidth - scaleWidth;

  // Background
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x, 0, scaleWidth, canvasHeight);

  // Border
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, 0, scaleWidth, canvasHeight);

  // Price labels
  ctx.fillStyle = '#ffffff';
  ctx.font = '11px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'right';

  const priceStep = (maxPrice - minPrice) / 10;
  for (let i = 0; i <= 10; i++) {
    const price = maxPrice - i * priceStep;
    const y = priceToPixelY(price, minPrice, maxPrice, canvasHeight);
    ctx.fillText(price.toFixed(4), canvasWidth - 8, y + 4);
  }
}

/**
 * Draw time scale at the bottom
 */
export function drawTimeScale(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  numCandles: number,
  candleWidth: number,
  scaleHeight: number = 25
): void {
  const y = canvasHeight - scaleHeight;

  // Background
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(0, y, canvasWidth, scaleHeight);

  // Border
  ctx.strokeStyle = '#333333';
  ctx.lineWidth = 1;
  ctx.strokeRect(0, y, canvasWidth, scaleHeight);

  // Time labels
  ctx.fillStyle = '#ffffff';
  ctx.font = '11px Arial, Helvetica, sans-serif';
  ctx.textAlign = 'center';

  for (let i = 0; i < numCandles; i += Math.max(1, Math.floor(numCandles / 10))) {
    const x = timeToPixelX(i, candleWidth, 20);
    ctx.fillText(`${i}`, x, y + 18);
  }
}

/**
 * Draw rectangle (zone/FVG)
 */
export function drawRectangle(
  ctx: CanvasRenderingContext2D,
  drawing: DrawingObject,
  animatedOpacity: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = animatedOpacity * drawing.opacity;
  ctx.fillStyle = drawing.color;
  ctx.fillRect(
    drawing.position.x,
    drawing.position.y,
    drawing.dimensions.width,
    drawing.dimensions.height
  );

  ctx.strokeStyle = drawing.color;
  ctx.lineWidth = drawing.borderWidth;
  ctx.strokeRect(
    drawing.position.x,
    drawing.position.y,
    drawing.dimensions.width,
    drawing.dimensions.height
  );
  ctx.restore();
}

/**
 * Draw line (trendline, horizontal, vertical)
 */
export function drawLine(
  ctx: CanvasRenderingContext2D,
  drawing: DrawingObject,
  animatedOpacity: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = animatedOpacity * drawing.opacity;
  ctx.strokeStyle = drawing.color;
  ctx.lineWidth = drawing.borderWidth;

  ctx.beginPath();
  ctx.moveTo(drawing.position.x, drawing.position.y);
  ctx.lineTo(
    drawing.position.x + drawing.dimensions.width,
    drawing.position.y + drawing.dimensions.height
  );
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw text
 */
export function drawText(
  ctx: CanvasRenderingContext2D,
  drawing: DrawingObject,
  animatedOpacity: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = animatedOpacity * drawing.opacity;
  ctx.fillStyle = drawing.color;
  ctx.font = '14px sans-serif';
  ctx.fillText(drawing.content || '', drawing.position.x, drawing.position.y);
  ctx.restore();
}

/**
 * Draw arrow
 */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  drawing: DrawingObject,
  animatedOpacity: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = animatedOpacity * drawing.opacity;

  const fromX = drawing.position.x;
  const fromY = drawing.position.y;
  const toX = drawing.position.x + drawing.dimensions.width;
  const toY = drawing.position.y + drawing.dimensions.height;

  const headlen = 15;
  const angle = Math.atan2(toY - fromY, toX - fromX);

  ctx.strokeStyle = drawing.color;
  ctx.fillStyle = drawing.color;
  ctx.lineWidth = drawing.borderWidth;

  // Draw line
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  // Draw arrowhead
  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draw circle
 */
export function drawCircle(
  ctx: CanvasRenderingContext2D,
  drawing: DrawingObject,
  animatedOpacity: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = animatedOpacity * drawing.opacity;

  const radius = drawing.dimensions.width / 2;
  const centerX = drawing.position.x + radius;
  const centerY = drawing.position.y + radius;

  ctx.strokeStyle = drawing.color;
  ctx.lineWidth = drawing.borderWidth;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Main render function - draws entire chart
 */
export function renderChart(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  project: Project,
  animationValues: Map<string, any> = new Map()
): void {
  const { chart, candles, drawings } = project;

  // Clear canvas
  ctx.fillStyle = chart.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw grid
  drawGrid(
    ctx,
    canvas.width,
    canvas.height,
    chart.gridColor,
    chart.minPrice,
    chart.maxPrice,
    chart.candleWidth
  );

  // Helper function to convert price to pixel
  const priceToPixelFn = (price: number) =>
    priceToPixelY(price, chart.minPrice, chart.maxPrice, canvas.height - 25);

  // Draw candles
  candles.forEach((candle) => {
    const x = timeToPixelX(candle.timeIndex, chart.candleWidth, 20);
    const animatedOpacity = animationValues.get(`${candle.id}-opacity`) ?? 1;
    const animatedScale = animationValues.get(`${candle.id}-scale`) ?? 1;

    drawCandle(
      ctx,
      candle,
      x,
      0,
      chart.candleWidth,
      priceToPixelFn,
      animatedOpacity,
      animatedScale
    );
  });

  // Draw drawings
  drawings.forEach((drawing) => {
    const animatedOpacity = animationValues.get(`${drawing.id}-opacity`) ?? 1;

    if (drawing.type === 'rectangle') {
      drawRectangle(ctx, drawing, animatedOpacity);
    } else if (
      drawing.type === 'trendline' ||
      drawing.type === 'hline' ||
      drawing.type === 'vline'
    ) {
      drawLine(ctx, drawing, animatedOpacity);
    } else if (drawing.type === 'text') {
      drawText(ctx, drawing, animatedOpacity);
    } else if (drawing.type === 'arrow') {
      drawArrow(ctx, drawing, animatedOpacity);
    } else if (drawing.type === 'circle') {
      drawCircle(ctx, drawing, animatedOpacity);
    }
  });

  // Draw trading annotations
  drawAnnotations(
    ctx,
    project.annotations,
    priceToPixelFn,
    chart.candleWidth,
    animationValues
  );

  // Draw scales
  drawPriceScale(ctx, canvas.width, canvas.height, chart.minPrice, chart.maxPrice);
  drawTimeScale(ctx, canvas.width, canvas.height, candles.length, chart.candleWidth);
}


/**
 * Draw trading annotations (FVG, Order Blocks, etc)
 */
export function drawAnnotations(
  ctx: CanvasRenderingContext2D,
  annotations: any[],
  priceToPixelFn: (price: number) => number,
  candleWidth: number,
  animationValues: Map<string, any> = new Map()
): void {
  annotations.forEach((annotation) => {
    const animatedOpacity = animationValues.get(`${annotation.id}-opacity`) ?? 0.5;

    if (annotation.type === 'fvg' || annotation.type === 'orderblock') {
      // Draw zone between candles
      const startCandle = annotation.candleIndices[0];
      const endCandle = annotation.candleIndices[1];
      const startX = 20 + startCandle * candleWidth;
      const endX = 20 + (endCandle + 1) * candleWidth;

      const topY = priceToPixelFn(annotation.properties.highPrice || 1.0900);
      const bottomY = priceToPixelFn(annotation.properties.lowPrice || 1.0800);

      ctx.save();
      ctx.globalAlpha = animatedOpacity;
      ctx.fillStyle = annotation.properties.color;
      ctx.fillRect(startX, topY, endX - startX, bottomY - topY);
      ctx.restore();

      // Draw label
      ctx.save();
      ctx.globalAlpha = animatedOpacity;
      ctx.fillStyle = annotation.properties.color.replace('rgba(', 'rgb(').replace(', 0.1)', ')').replace(', 0.15)', ')');
      ctx.font = '10px sans-serif';
      ctx.fillText(annotation.properties.label, startX + 5, topY + 12);
      ctx.restore();
    } else if (annotation.type === 'liquidity' || annotation.type === 'bos' || annotation.type === 'mss') {
      // Draw marker line
      const candleIndex = annotation.candleIndices[0];
      const x = 20 + candleIndex * candleWidth + candleWidth / 2;

      ctx.save();
      ctx.globalAlpha = animatedOpacity;
      ctx.strokeStyle = annotation.properties.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 1000);
      ctx.stroke();
      ctx.restore();

      // Draw label
      ctx.save();
      ctx.globalAlpha = animatedOpacity;
      ctx.fillStyle = annotation.properties.color;
      ctx.font = '10px sans-serif';
      ctx.fillText(annotation.properties.label, x + 5, 20);
      ctx.restore();
    }
  });
}
