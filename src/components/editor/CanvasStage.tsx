'use client';

import React, { useMemo } from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { priceToPixelY, timeToPixelX, calculatePriceRange, calculateTimeRange } from '@/src/utils/chartCoords';

// ── Get scene data from store ───────────────────────────────────────────────

function getSceneData(project: any) {
  const candles: any[] = [];
  const drawings: any[] = [];
  const annotations: any[] = [];
  
  if (project?.tracks) {
    // Legacy: Get candles from tracks
    for (const track of project.tracks) {
      if (track.candles && Array.isArray(track.candles)) {
        candles.push(...track.candles);
      }
    }
  }
  
  // Modern: Get from scene structure if available
  if (project?.scene) {
    if (project.scene.candles?.length > 0) {
      return {
        candles: project.scene.candles,
        drawings: project.scene.drawings || [],
        annotations: project.scene.annotations || [],
      };
    }
  }
  
  return { candles, drawings, annotations };
}

// ── Chart SVG ─────────────────────────────────────────────────────────────────

interface ChartSVGProps {
  candles: any[];
  drawings: any[];
  annotations: any[];
  selectedIndex: number | null;
  onSelectCandle: (i: number) => void;
  width: number;
  height: number;
}

function ChartSVG({ candles, drawings, annotations, selectedIndex, onSelectCandle, width, height }: ChartSVGProps) {
  // Calculate aspect ratio for viewport
  const isVertical = height > width;
  const viewBoxWidth = isVertical ? 341 : 603;
  const viewBoxHeight = isVertical ? 603 : 341;

  // If no candles, show empty state
  if (candles.length === 0) {
    return (
      <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
        <rect width={viewBoxWidth} height={viewBoxHeight} fill="#0C0F17" />
        <text x={viewBoxWidth / 2} y={viewBoxHeight / 2} textAnchor="middle" fill="#77818B" fontSize="12">
          No candles loaded
        </text>
      </svg>
    );
  }

  // Calculate price and time ranges
  const allPrices = candles.flatMap(c => [c.open, c.high, c.low, c.close]);
  const [minPrice, maxPrice] = calculatePriceRange(allPrices);
  const allTimes = candles.map(c => c.start || c.timestamp || 0);
  const [minTime, maxTime] = calculateTimeRange(allTimes);

  // Scale drawings from canvas coordinates to viewport
  const scaleX = viewBoxWidth / width;
  const scaleY = viewBoxHeight / height;

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* Background */}
      <rect width={viewBoxWidth} height={viewBoxHeight} fill="#0C0F17" />

      {/* Grid */}
      <g opacity="0.3">
        {Array.from({ length: 10 }, (_, i) => i).map(i => (
          <line key={`h${i}`} x1={0} y1={i * (viewBoxHeight / 10)} x2={viewBoxWidth} y2={i * (viewBoxHeight / 10)} stroke="#1E2630" strokeWidth="0.5" />
        ))}
        {Array.from({ length: 10 }, (_, i) => i).map(i => (
          <line key={`v${i}`} x1={i * (viewBoxWidth / 10)} y1={0} x2={i * (viewBoxWidth / 10)} y2={viewBoxHeight} stroke="#1E2630" strokeWidth="0.5" />
        ))}
      </g>

      {/* Badge with actual dimensions */}
      <rect x={5} y={4} width={84} height={14} fill="#141C25" stroke="#2A323D" strokeWidth="0.6" rx="2" />
      <text x={47} y={13.5} textAnchor="middle" fill="#77818B" fontSize="6.5" fontFamily="'JetBrains Mono',monospace">
        {`${width} × ${height} (${width > height ? '16:9' : '9:16'})`}
      </text>

      {/* Drawings (zones, lines, arrows, boxes) */}
      {drawings.map((drawing, i) => {
        const x = drawing.x * scaleX;
        const y = drawing.y * scaleY;
        const w = drawing.width * scaleX;
        const h = drawing.height * scaleY;
        const color = drawing.color || '#FFFFFF';
        const opacity = drawing.opacity || 1;

        if (drawing.type === 'rectangle') {
          return (
            <g key={`drawing-${i}`}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                fill={color}
                opacity={opacity}
                stroke={color}
                strokeWidth={drawing.borderWidth || 1}
                rx="2"
              />
              {drawing.content && (
                <text
                  x={x + w / 2}
                  y={y - 5}
                  textAnchor="middle"
                  fill={color}
                  fontSize="8"
                  fontWeight="600"
                  opacity={opacity * 1.5}
                >
                  {drawing.content}
                </text>
              )}
            </g>
          );
        }

        if (drawing.type === 'hline') {
          return (
            <g key={`drawing-${i}`}>
              <line
                x1={0}
                y1={y}
                x2={viewBoxWidth}
                y2={y}
                stroke={color}
                strokeWidth={drawing.borderWidth || 2}
                strokeDasharray="4 4"
                opacity={opacity}
              />
              {drawing.content && (
                <text
                  x={10}
                  y={y - 5}
                  fill={color}
                  fontSize="8"
                  fontWeight="600"
                  opacity={opacity * 1.5}
                >
                  {drawing.content}
                </text>
              )}
            </g>
          );
        }

        if (drawing.type === 'arrow') {
          // Draw arrow as a line with arrowhead
          const angle = (drawing.rotation || 0) * (Math.PI / 180);
          const endX = x + Math.cos(angle) * w;
          const endY = y + Math.sin(angle) * h;
          
          return (
            <g key={`drawing-${i}`}>
              <defs>
                <marker
                  id={`arrowhead-${i}`}
                  markerWidth="10"
                  markerHeight="10"
                  refX="5"
                  refY="3"
                  orient="auto"
                  markerUnits="strokeWidth"
                >
                  <path d="M0,0 L0,6 L9,3 z" fill={color} />
                </marker>
              </defs>
              <line
                x1={x}
                y1={y}
                x2={endX}
                y2={endY}
                stroke={color}
                strokeWidth={drawing.borderWidth || 2}
                opacity={opacity}
                markerEnd={`url(#arrowhead-${i})`}
              />
              {drawing.content && (
                <text
                  x={x}
                  y={y - 8}
                  fill={color}
                  fontSize="8"
                  fontWeight="600"
                  opacity={opacity * 1.5}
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
        const color = bullish ? '#26A69A' : '#EF5350';
        const x = (i / (candles.length - 1 || 1)) * (viewBoxWidth - 20) + 10;
        const bodyTop = priceToPixelY(Math.max(candle.open, candle.close), minPrice, maxPrice, viewBoxHeight);
        const bodyBottom = priceToPixelY(Math.min(candle.open, candle.close), minPrice, maxPrice, viewBoxHeight);
        const bodyH = Math.max(bodyBottom - bodyTop, 1);
        const wickTop = priceToPixelY(candle.high, minPrice, maxPrice, viewBoxHeight);
        const wickBottom = priceToPixelY(candle.low, minPrice, maxPrice, viewBoxHeight);
        const isSelected = selectedIndex === i;

        return (
          <g key={`candle-${i}`} onClick={() => onSelectCandle(i)} style={{ cursor: 'pointer' }}>
            <line x1={x} y1={wickTop} x2={x} y2={wickBottom} stroke={color} strokeWidth="1" />
            <rect x={x - 2.5} y={bodyTop} width={5} height={bodyH} fill={color} rx="0.3" />
            {isSelected && (
              <rect x={x - 5} y={bodyTop - 4} width={10} height={bodyH + 8}
                fill="none" stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" rx="1" />
            )}
          </g>
        );
      })}

      {/* Price labels */}
      {Array.from({ length: 10 }, (_, i) => {
        const price = minPrice + (i / 9) * (maxPrice - minPrice);
        const y = priceToPixelY(price, minPrice, maxPrice, viewBoxHeight);
        return (
          <text key={`price${i}`} x={viewBoxWidth - 35} y={y + 2} fill="#77818B" fontSize="6" textAnchor="end" fontFamily="'JetBrains Mono',monospace">
            {price.toFixed(5)}
          </text>
        );
      })}

      {/* Time labels */}
      {Array.from({ length: 3 }, (_, i) => {
        const timeIdx = Math.floor((i / 2) * (candles.length - 1));
        const x = (timeIdx / (candles.length - 1 || 1)) * (viewBoxWidth - 20) + 10;
        const time = new Date((candles[timeIdx].start || candles[timeIdx].timestamp || 0)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        return (
          <text key={`time${i}`} x={x} y={viewBoxHeight - 2} fill="#77818B" fontSize="6" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">
            {time}
          </text>
        );
      })}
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
  }

  .canvas-stage-frame {
    border: 1px solid #2A323D;
    border-radius: 3px;
    overflow: hidden;
    flex-shrink: 0;
    background: #0C0F17;
  }
  
  .canvas-stage-frame.vertical {
    width: 341px;
    height: 603px;
  }
  
  .canvas-stage-frame.horizontal {
    width: 603px;
    height: 341px;
  }
  
  .canvas-stage-frame.square {
    width: 450px;
    height: 450px;
  }
`;

export function CanvasStage() {
  const currentProject = useChartStore((s) => s.currentProject);
  const [selectedCandle, setSelectedCandle] = React.useState<number | null>(null);

  // Get scene data
  const { candles, drawings, annotations } = useMemo(() => {
    return getSceneData(currentProject);
  }, [currentProject]);

  const { width, height } = currentProject?.settings || { width: 1080, height: 1920 };
  const isVertical = height > width;
  const isSquare = Math.abs(height - width) < 100;
  
  const frameClass = isSquare ? 'square' : (isVertical ? 'vertical' : 'horizontal');

  return (
    <>
      <style>{css}</style>
      <div className="canvas-stage">
        <div className={`canvas-stage-frame ${frameClass}`}>
          <ChartSVG
            candles={candles}
            drawings={drawings}
            annotations={annotations}
            selectedIndex={selectedCandle}
            onSelectCandle={setSelectedCandle}
            width={width}
            height={height}
          />
        </div>
      </div>
    </>
  );
}
