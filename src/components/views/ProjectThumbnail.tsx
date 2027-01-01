'use client';

import React, { useMemo } from 'react';
import { priceToPixelY, timeToPixelX, calculatePriceRange, calculateTimeRange, normalizeRect } from '@/src/utils/chartCoords';
import type { SceneDocumentType } from '@chartflow/shared';

interface ProjectThumbnailProps {
  preview: {
    candles: any[];
    drawings: any[];
  } | null | undefined;
  width: number;
  height: number;
}

interface Candle {
  id: string;
  open: number;
  high: number;
  low: number;
  close: number;
  start?: number;
  duration?: number;
  colors?: { wick: string; body: string };
}

interface Drawing {
  id: string;
  type: string;
  color?: string;
  opacity?: number;
  borderWidth?: number;
  content?: string;
  price?: number;
  startTime?: number;
  endTime?: number;
  highPrice?: number;
  lowPrice?: number;
  startPrice?: number;
  endPrice?: number;
}

function ChartContent({ candles, drawings, viewWidth, viewHeight }: {
  candles: Candle[];
  drawings: Drawing[];
  viewWidth: number;
  viewHeight: number;
}) {
  // If no candles, show empty placeholder
  if (candles.length === 0) {
    return (
      <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
        <rect width={viewWidth} height={viewHeight} fill="#141C25" />
        <text x={viewWidth / 2} y={viewHeight / 2} textAnchor="middle" fill="#77818B" fontSize="12" fontWeight="500">
          No Data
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
  const [minPrice, maxPrice] = calculatePriceRange(allPrices, 3);

  // Calculate time range
  const allTimes = candles.map(c => c.start || 0);
  const [minTime, maxTime] = calculateTimeRange(allTimes);

  // Chart area dimensions (no axes for thumbnail)
  const chartWidth = viewWidth;
  const chartHeight = viewHeight;
  const chartX = 0;
  const chartY = 0;

  return (
    <svg viewBox={`0 0 ${viewWidth} ${viewHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* Background */}
      <rect width={viewWidth} height={viewHeight} fill="#141C25" />

      {/* Grid */}
      <g opacity="0.15">
        {Array.from({ length: 6 }, (_, i) => {
          const y = chartY + (i / 5) * chartHeight;
          return (
            <line key={`h${i}`} x1={chartX} y1={y} x2={chartX + chartWidth} y2={y} stroke="#2A343F" strokeWidth="0.5" />
          );
        })}
        {Array.from({ length: 6 }, (_, i) => {
          const x = chartX + (i / 5) * chartWidth;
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
              <line
                key={`drawing-${i}`}
                x1={chartX}
                y1={y}
                x2={chartX + chartWidth}
                y2={y}
                stroke={color}
                strokeWidth={drawing.borderWidth || 2}
                strokeDasharray="6 4"
                opacity={opacity}
              />
            );
          }

          if (drawing.type === 'rectangle' && drawing.highPrice !== undefined && drawing.lowPrice !== undefined) {
            const y1 = chartY + priceToPixelY(drawing.highPrice, minPrice, maxPrice, chartHeight);
            const y2 = chartY + priceToPixelY(drawing.lowPrice, minPrice, maxPrice, chartHeight);
            const x1 = chartX + timeToPixelX(drawing.startTime || 0, minTime, maxTime, chartWidth);
            const x2 = chartX + timeToPixelX(drawing.endTime || maxTime, minTime, maxTime, chartWidth);
            
            const { y: rectY, height: h } = normalizeRect(y1, y2);
            const w = Math.max(x2 - x1, 1);
            
            return (
              <rect
                key={`drawing-${i}`}
                x={x1}
                y={rectY}
                width={w}
                height={h}
                fill={color}
                opacity={opacity}
                stroke={color}
                strokeWidth={drawing.borderWidth || 1}
                rx="1"
              />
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
              </g>
            );
          }

          return null;
        })}

        {/* Candles */}
        {candles.map((candle, i) => {
          const bullish = candle.close >= candle.open;
          const wickColor = candle.colors?.wick || (bullish ? '#26A69A' : '#EF4444');
          const bodyColor = candle.colors?.body || (bullish ? '#26A69A' : '#EF4444');
          const candleTime = candle.start || 0;
          const x = chartX + timeToPixelX(candleTime, minTime, maxTime, chartWidth);
          const bodyTop = chartY + priceToPixelY(Math.max(candle.open, candle.close), minPrice, maxPrice, chartHeight);
          const bodyBottom = chartY + priceToPixelY(Math.min(candle.open, candle.close), minPrice, maxPrice, chartHeight);
          const { y: candleBodyY, height: candleBodyH } = normalizeRect(bodyTop, bodyBottom);
          const wickTop = chartY + priceToPixelY(candle.high, minPrice, maxPrice, chartHeight);
          const wickBottom = chartY + priceToPixelY(candle.low, minPrice, maxPrice, chartHeight);

          return (
            <g key={`candle-${i}`}>
              <line x1={x} y1={wickTop} x2={x} y2={wickBottom} stroke={wickColor} strokeWidth="1.2" />
              <rect x={x - 2} y={candleBodyY} width={4} height={candleBodyH} fill={bodyColor} rx="0.5" />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function ProjectThumbnail({ preview, width, height }: ProjectThumbnailProps) {
  const { candles, drawings } = useMemo(() => {
    if (!preview) return { candles: [], drawings: [] };
    
    return {
      candles: preview.candles || [],
      drawings: preview.drawings || [],
    };
  }, [preview]);

  return (
    <ChartContent
      candles={candles}
      drawings={drawings}
      viewWidth={width}
      viewHeight={height}
    />
  );
}
