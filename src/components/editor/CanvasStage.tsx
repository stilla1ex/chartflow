'use client';

import React, { useMemo } from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { priceToPixelY, timeToPixelX, calculatePriceRange, calculateTimeRange } from '@/src/utils/chartCoords';

// ── Get all candles from store tracks ─────────────────────────────────────────

function getAllCandles(project: any) {
  const candles: any[] = [];
  if (project?.tracks) {
    for (const track of project.tracks) {
      if (track.candles && Array.isArray(track.candles)) {
        candles.push(...track.candles);
      }
    }
  }
  return candles;
}

// ── Chart SVG ─────────────────────────────────────────────────────────────────

interface ChartSVGProps {
  candles: any[];
  selectedIndex: number | null;
  onSelectCandle: (i: number) => void;
  width: number;
  height: number;
}

function ChartSVG({ candles, selectedIndex, onSelectCandle, width, height }: ChartSVGProps) {
  const viewBoxWidth = 239;
  const viewBoxHeight = 422;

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
  const allTimes = candles.map(c => c.timestamp);
  const [minTime, maxTime] = calculateTimeRange(allTimes);

  return (
    <svg viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`} style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* Background */}
      <rect width={viewBoxWidth} height={viewBoxHeight} fill="#0C0F17" />

      {/* Grid */}
      <g>
        {Array.from({ length: 7 }, (_, i) => i * 1).map(i => (
          <line key={`h${i}`} x1={0} y1={i * 60} x2={viewBoxWidth} y2={i * 60} stroke="#1E2630" strokeWidth="0.5" />
        ))}
        {Array.from({ length: 5 }, (_, i) => i * 1).map(i => (
          <line key={`v${i}`} x1={i * 48} y1={0} x2={i * 48} y2={viewBoxHeight} stroke="#1E2630" strokeWidth="0.5" />
        ))}
      </g>

      {/* Badge with actual dimensions */}
      <rect x={5} y={4} width={84} height={14} fill="#141C25" stroke="#2A323D" strokeWidth="0.6" rx="2" />
      <text x={47} y={13.5} textAnchor="middle" fill="#77818B" fontSize="6.5" fontFamily="'JetBrains Mono',monospace">
        {`${width} × ${height} (${width > height ? '16:9' : '9:16'})`}
      </text>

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
          <g key={i} onClick={() => onSelectCandle(i)} style={{ cursor: 'pointer' }}>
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
          <text key={`price${i}`} x={viewBoxWidth - 20} y={y + 2} fill="#77818B" fontSize="6" textAnchor="end" fontFamily="'JetBrains Mono',monospace">
            {price.toFixed(5)}
          </text>
        );
      })}

      {/* Time labels */}
      {Array.from({ length: 3 }, (_, i) => {
        const timeIdx = Math.floor((i / 2) * (candles.length - 1));
        const x = (timeIdx / (candles.length - 1 || 1)) * (viewBoxWidth - 20) + 10;
        const time = new Date(candles[timeIdx].timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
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
    width: 341px;
    height: 603px;
    border: 1px solid #2A323D;
    border-radius: 3px;
    overflow: hidden;
    flex-shrink: 0;
    background: #0C0F17;
  }
`;

export function CanvasStage() {
  const currentProject = useChartStore((s) => s.currentProject);
  const [selectedCandle, setSelectedCandle] = React.useState<number | null>(null);

  // Get all candles from project
  const candles = useMemo(() => {
    return getAllCandles(currentProject);
  }, [currentProject]);

  const { width, height } = currentProject?.settings || { width: 1080, height: 1920 };

  return (
    <>
      <style>{css}</style>
      <div className="canvas-stage">
        <div className="canvas-stage-frame">
          <ChartSVG
            candles={candles}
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
