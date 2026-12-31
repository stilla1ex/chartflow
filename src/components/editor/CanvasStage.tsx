'use client';

import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { priceToPixelY, timeToPixelX, calculatePriceRange, calculateTimeRange } from '@/src/utils/chartCoords';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Candle {
  id: string;
  open: number;
  high: number;
  low: number;
  close: number;
  start: number;
  duration: number;
  colors?: { wick: string; body: string };
}

interface Drawing {
  id: string;
  type: 'hline' | 'rectangle' | 'arrow';
  color: string;
  opacity: number;
  borderWidth: number;
  content?: string;
  // For hline
  price?: number;
  startTime?: number;
  endTime?: number;
  // For rectangle/arrow
  highPrice?: number;
  lowPrice?: number;
  startPrice?: number;
  endPrice?: number;
}

// ── Get scene data from store ───────────────────────────────────────────────

function getSceneData(project: any): { candles: Candle[]; drawings: Drawing[] } {
  const tracks: any[] = project?.tracks ?? [];
  return {
    candles: tracks.flatMap((t) => t.candles ?? []),
    drawings: tracks.flatMap((t) => (t.drawings ?? []).map((d: any) => d.source ?? d)),
  };
}

// ── Chart SVG ─────────────────────────────────────────────────────────────────

interface ChartSVGProps {
  candles: Candle[];
  drawings: Drawing[];
  width: number;
  height: number;
  viewWidth: number;
  viewHeight: number;
}

function ChartSVG({ candles, drawings, width, height, viewWidth, viewHeight }: ChartSVGProps) {
  // If no candles, show empty state
  if (candles.length === 0) {
    return (
      <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
        <rect width={viewWidth} height={viewHeight} fill="#0C0F17" />
        <text x={viewWidth / 2} y={viewHeight / 2} textAnchor="middle" fill="#77818B" fontSize="12">
          No candles loaded
        </text>
      </svg>
    );
  }

  // Calculate price range from candles AND drawings
  const candlePrices = candles.flatMap(c => [c.open, c.high, c.low, c.close]);
  const drawingPrices = drawings.flatMap(d => {
    const prices: number[] = [];
    if (d.price !== undefined) prices.push(d.price);
    if (d.highPrice !== undefined) prices.push(d.highPrice);
    if (d.lowPrice !== undefined) prices.push(d.lowPrice);
    if (d.startPrice !== undefined) prices.push(d.startPrice);
    if (d.endPrice !== undefined) prices.push(d.endPrice);
    return prices;
  });
  const allPrices = [...candlePrices, ...drawingPrices];
  const [minPrice, maxPrice] = calculatePriceRange(allPrices, 3); // 3% padding

  // Calculate time range
  const allTimes = candles.map(c => c.start || 0);
  const [minTime, maxTime] = calculateTimeRange(allTimes);

  // Chart area dimensions (leave space for axes)
  const leftMargin = 10;
  const rightMargin = 50;
  const topMargin = 20;
  const bottomMargin = 25;
  const chartWidth = viewWidth - leftMargin - rightMargin;
  const chartHeight = viewHeight - topMargin - bottomMargin;
  const chartX = leftMargin;
  const chartY = topMargin;

  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* Background */}
      <rect width={viewWidth} height={viewHeight} fill="#0C0F17" />

      {/* Grid */}
      <g opacity="0.15">
        {Array.from({ length: 10 }, (_, i) => {
          const y = chartY + (i / 9) * chartHeight;
          return (
            <line key={`h${i}`} x1={chartX} y1={y} x2={chartX + chartWidth} y2={y} stroke="#2A343F" strokeWidth="0.5" />
          );
        })}
        {Array.from({ length: 10 }, (_, i) => {
          const x = chartX + (i / 9) * chartWidth;
          return (
            <line key={`v${i}`} x1={x} y1={chartY} x2={x} y2={chartY + chartHeight} stroke="#2A343F" strokeWidth="0.5" />
          );
        })}
      </g>

      {/* Clip path for chart area */}
      <defs>
        <clipPath id="chartClip">
          <rect x={chartX} y={chartY} width={chartWidth} height={chartHeight} />
        </clipPath>
      </defs>

      <g clipPath="url(#chartClip)">
        {/* Drawings (behind candles) */}
        {drawings.map((drawing, i) => {
          const color = drawing.color || '#FFFFFF';
          const opacity = drawing.opacity || 1;

          if (drawing.type === 'hline' && drawing.price !== undefined) {
            const y = chartY + priceToPixelY(drawing.price, minPrice, maxPrice, chartHeight);
            return (
              <g key={`drawing-${i}`}>
                <line
                  x1={chartX}
                  y1={y}
                  x2={chartX + chartWidth}
                  y2={y}
                  stroke={color}
                  strokeWidth={drawing.borderWidth || 2}
                  strokeDasharray="6 4"
                  opacity={opacity}
                />
                {drawing.content && (
                  <text
                    x={chartX + 5}
                    y={y - 4}
                    fill={color}
                    fontSize="10"
                    fontWeight="600"
                    opacity={Math.min(opacity * 1.5, 1)}
                  >
                    {drawing.content}
                  </text>
                )}
              </g>
            );
          }

          if (drawing.type === 'rectangle' && drawing.highPrice !== undefined && drawing.lowPrice !== undefined) {
            const y1 = chartY + priceToPixelY(drawing.highPrice, minPrice, maxPrice, chartHeight);
            const y2 = chartY + priceToPixelY(drawing.lowPrice, minPrice, maxPrice, chartHeight);
            const x1 = chartX + timeToPixelX(drawing.startTime || 0, minTime, maxTime, chartWidth);
            const x2 = chartX + timeToPixelX(drawing.endTime || maxTime, minTime, maxTime, chartWidth);
            const h = y2 - y1;
            const w = x2 - x1;
            
            return (
              <g key={`drawing-${i}`}>
                <rect
                  x={x1}
                  y={y1}
                  width={w}
                  height={h}
                  fill={color}
                  opacity={opacity}
                  stroke={color}
                  strokeWidth={drawing.borderWidth || 1}
                  rx="1"
                />
                {drawing.content && (
                  <text
                    x={x1 + w / 2}
                    y={y1 - 3}
                    textAnchor="middle"
                    fill={color}
                    fontSize="10"
                    fontWeight="600"
                    opacity={Math.min(opacity * 2, 1)}
                  >
                    {drawing.content}
                  </text>
                )}
              </g>
            );
          }

          if (drawing.type === 'arrow' && drawing.startPrice !== undefined && drawing.endPrice !== undefined) {
            const y1 = chartY + priceToPixelY(drawing.startPrice, minPrice, maxPrice, chartHeight);
            const y2 = chartY + priceToPixelY(drawing.endPrice, minPrice, maxPrice, chartHeight);
            const x1 = chartX + timeToPixelX(drawing.startTime || 0, minTime, maxTime, chartWidth);
            const x2 = chartX + timeToPixelX(drawing.endTime || maxTime, minTime, maxTime, chartWidth);
            
            return (
              <g key={`drawing-${i}`}>
                <defs>
                  <marker
                    id={`arrowhead-${i}`}
                    markerWidth="8"
                    markerHeight="8"
                    refX="6"
                    refY="3"
                    orient="auto"
                    markerUnits="strokeWidth"
                  >
                    <path d="M0,0 L0,6 L8,3 z" fill={color} />
                  </marker>
                </defs>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color}
                  strokeWidth={drawing.borderWidth || 2}
                  opacity={opacity}
                  markerEnd={`url(#arrowhead-${i})`}
                />
                {drawing.content && (
                  <text
                    x={x1}
                    y={y1 - 5}
                    fill={color}
                    fontSize="10"
                    fontWeight="600"
                    opacity={Math.min(opacity * 1.5, 1)}
                  >
                    {drawing.content}
                  </text>
                )}
              </g>
            );
          }

          return null;
        })}

        {/* Candles */}
        {candles.map((candle, i) => {
          const bullish = candle.close >= candle.open;
          // Use colors from candle data if available, otherwise use defaults
          const wickColor = candle.colors?.wick || (bullish ? '#26A69A' : '#EF4444');
          const bodyColor = candle.colors?.body || (bullish ? '#26A69A' : '#EF4444');
          const candleTime = candle.start || 0;
          const x = chartX + timeToPixelX(candleTime, minTime, maxTime, chartWidth);
          const bodyTop = chartY + priceToPixelY(Math.max(candle.open, candle.close), minPrice, maxPrice, chartHeight);
          const bodyBottom = chartY + priceToPixelY(Math.min(candle.open, candle.close), minPrice, maxPrice, chartHeight);
          const bodyH = Math.max(bodyBottom - bodyTop, 1);
          const wickTop = chartY + priceToPixelY(candle.high, minPrice, maxPrice, chartHeight);
          const wickBottom = chartY + priceToPixelY(candle.low, minPrice, maxPrice, chartHeight);

          return (
            <g key={`candle-${i}`}>
              <line x1={x} y1={wickTop} x2={x} y2={wickBottom} stroke={wickColor} strokeWidth="1.2" />
              <rect x={x - 2} y={bodyTop} width={4} height={bodyH} fill={bodyColor} rx="0.5" />
            </g>
          );
        })}
      </g>

      {/* Price axis (right) */}
      {Array.from({ length: 8 }, (_, i) => {
        const priceFraction = i / 7;
        const price = minPrice + priceFraction * (maxPrice - minPrice);
        const y = chartY + chartHeight * (1 - priceFraction);
        return (
          <text
            key={`price${i}`}
            x={chartX + chartWidth + 3}
            y={y + 3}
            fill="#77818B"
            fontSize="10"
            fontFamily="'JetBrains Mono',monospace"
          >
            {price.toFixed(5)}
          </text>
        );
      })}

      {/* Time axis (bottom) */}
      {Array.from({ length: 4 }, (_, i) => {
        const timeFraction = i / 3;
        const time = minTime + timeFraction * (maxTime - minTime);
        const x = chartX + timeFraction * chartWidth;
        const date = new Date(time);
        const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
        return (
          <text
            key={`time${i}`}
            x={x}
            y={chartY + chartHeight + 15}
            fill="#77818B"
            fontSize="10"
            textAnchor="middle"
            fontFamily="'JetBrains Mono',monospace"
          >
            {timeStr}
          </text>
        );
      })}

      {/* Dimensions badge */}
      <rect x={5} y={4} width={90} height={16} fill="#141C25" stroke="#2A323D" strokeWidth="0.6" rx="2" />
      <text x={50} y={14} textAnchor="middle" fill="#77818B" fontSize="10" fontFamily="'JetBrains Mono',monospace">
        {`${width} × ${height} (${width > height ? '16:9' : height > width ? '9:16' : '1:1'})`}
      </text>
    </svg>
  );
}

// ── Canvas Stage ──────────────────────────────────────────────────────────────

const css = `
  .canvas-stage {
    flex: 1;
    background: #0D1018;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;
    padding: 20px;
    box-sizing: border-box;
  }

  .canvas-stage-frame {
    border: 1px solid #2A323D;
    border-radius: 3px;
    overflow: hidden;
    background: #0C0F17;
    max-width: 100%;
    max-height: 100%;
    box-sizing: border-box;
  }
`;

export function CanvasStage() {
  const currentProject = useChartStore((s) => s.currentProject);
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });

  // Get scene data
  const { candles, drawings } = useMemo(() => {
    return getSceneData(currentProject);
  }, [currentProject]);

  const { width, height } = currentProject?.settings || { width: 1080, height: 1920 };
  const projectAspectRatio = width / height;

  // Measure container and calculate frame size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 40; // padding
        const containerHeight = containerRef.current.clientHeight - 40;
        setContainerSize({ width: containerWidth, height: containerHeight });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Calculate frame dimensions to fit container while preserving aspect ratio
  const containerAspectRatio = containerSize.width / containerSize.height;
  let frameWidth: number;
  let frameHeight: number;

  if (containerAspectRatio > projectAspectRatio) {
    // Container is wider - fit to height
    frameHeight = Math.min(containerSize.height, 800);
    frameWidth = frameHeight * projectAspectRatio;
  } else {
    // Container is taller - fit to width
    frameWidth = Math.min(containerSize.width, 800);
    frameHeight = frameWidth / projectAspectRatio;
  }

  // SVG viewport size (for rendering detail) - use frame size for readable labels
  const viewWidth = frameWidth;
  const viewHeight = frameHeight;

  return (
    <>
      <style>{css}</style>
      <div className="canvas-stage" ref={containerRef}>
        <div
          className="canvas-stage-frame"
          style={{
            width: `${frameWidth}px`,
            height: `${frameHeight}px`,
          }}
        >
          <ChartSVG
            candles={candles}
            drawings={drawings}
            width={width}
            height={height}
            viewWidth={viewWidth}
            viewHeight={viewHeight}
          />
        </div>
      </div>
    </>
  );
}
