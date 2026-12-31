'use client';

import React, { useState } from 'react';

// ── Candle data ───────────────────────────────────────────────────────────────

type CandleData = [number, number, number, number, number]; // [x, open, close, high, low]

const CANDLES: CandleData[] = [
  [5,221,217,209,229],[12,218,195,184,227],[19,196,216,190,222],[26,216,205,199,224],
  [34,207,182,177,212],[41,182,162,153,191],[48,162,142,126,169],[55,142,125,121,149],
  [62,126,136,105,141],[69,135,152,130,163],[76,150,143,128,163],[84,145,168,135,176],
  [91,168,149,143,180],[98,150,128,123,160],[105,128,147,105,157],[112,146,178,141,182],
  [120,183,211,168,221],[127,209,224,204,246],
];

// ── Grid lines ────────────────────────────────────────────────────────────────

function GridLines() {
  const hLines: React.ReactNode[] = [];
  const vLines: React.ReactNode[] = [];
  for (let i = 1; i < 7; i++) hLines.push(
    <line key={i} x1={0} y1={i * 60} x2={239} y2={i * 60} stroke="#1E2630" strokeWidth="0.5" />
  );
  for (let i = 1; i < 6; i++) vLines.push(
    <line key={i} x1={i * 40} y1={0} x2={i * 40} y2={422} stroke="#1E2630" strokeWidth="0.5" />
  );
  return <>{hLines}{vLines}</>;
}

// ── Chart SVG ─────────────────────────────────────────────────────────────────

interface ChartSVGProps {
  selectedIndex: number | null;
  onSelectCandle: (i: number) => void;
}

function ChartSVG({ selectedIndex, onSelectCandle }: ChartSVGProps) {
  const priceLabels = [
    '1.09100','1.09000','1.08900','1.08800','1.08700',
    '1.08600','1.08500','1.08400','1.08300','1.08200',
  ];

  return (
    <svg viewBox="0 0 239 422" style={{ width: '100%', height: '100%', display: 'block' }}>
      {/* Background */}
      <rect width={239} height={422} fill="#0C0F17" />

      {/* Grid */}
      <GridLines />

      {/* Badge */}
      <rect x={5} y={4} width={84} height={14} fill="#141C25" stroke="#2A323D" strokeWidth="0.6" rx="2" />
      <text x={47} y={13.5} textAnchor="middle" fill="#77818B" fontSize="6.5" fontFamily="'JetBrains Mono',monospace">1080 × 1920 (9:16)</text>

      {/* Candles */}
      {CANDLES.map(([x, o, c, h, l], i) => {
        const bullish = c < o;
        const color = bullish ? '#26A69A' : '#EF5350';
        const bodyTop = Math.min(o, c);
        const bodyH = Math.max(Math.abs(c - o), 1);
        const isSelected = selectedIndex === i;
        return (
          <g key={i} onClick={() => onSelectCandle(i)} style={{ cursor: 'pointer' }}>
            <line x1={x + 2.5} y1={h} x2={x + 2.5} y2={l} stroke={color} strokeWidth="1" />
            <rect x={x} y={bodyTop} width={5} height={bodyH} fill={color} rx="0.3" />
            {isSelected && (
              <rect x={x - 2} y={bodyTop - 4} width={9} height={bodyH + 8}
                fill="none" stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" rx="1" />
            )}
          </g>
        );
      })}

      {/* Price labels */}
      {priceLabels.map((p, i) => (
        <text key={i} x={217} y={34 + i * 39} fill="#77818B" fontSize="6" textAnchor="start" fontFamily="'JetBrains Mono',monospace">{p}</text>
      ))}

      {/* Time labels */}
      <text x={40}  y={413} fill="#77818B" fontSize="6" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">09:00</text>
      <text x={105} y={413} fill="#77818B" fontSize="6" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">09:30</text>
      <text x={169} y={413} fill="#77818B" fontSize="6" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">12:30</text>

      {/* BSL */}
      <text x={84} y={95} textAnchor="middle" fill="#E6E8EB" fontSize="6.5" fontWeight="600">Buy-side Liquidity (BSL)</text>
      <line x1={62} y1={105} x2={105} y2={105} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2" />

      {/* Short Position red zone */}
      <rect x={126} y={130} width={64} height={93} fill="#EF5350" fillOpacity="0.12" />
      <line x1={126} y1={168} x2={190} y2={168} stroke="#EF5350" strokeWidth="0.8" />
      <rect x={130} y={136} width={56} height={19} rx="2" fill="#EF5350" fillOpacity="0.85" />
      <text x={158} y={148} textAnchor="middle" fill="#fff" fontSize="6" fontWeight="600">Short Position</text>

      {/* Green zone */}
      <rect x={126} y={223} width={64} height={71} fill="#26A69A" fillOpacity="0.12" />

      {/* FVG box */}
      <rect x={129} y={184} width={68} height={28} fill="#F9C6B8" fillOpacity="0.3" stroke="#F9C6B8" strokeWidth="0.6" rx="1" />
      <text x={163} y={195} textAnchor="middle" fill="#F9C6B8" fontSize="6" fontWeight="600">FVG</text>
      <text x={163} y={204} textAnchor="middle" fill="#F9C6B8" fontSize="5">(Fair Value Gap)</text>

      {/* Selection box */}
      <rect x={111} y={181} width={22} height={63} fill="none" stroke="#E6E8EB" strokeWidth="1" rx="1" />
      <rect x={110} y={180} width={4} height={4} fill="#E6E8EB" />
      <rect x={128} y={180} width={4} height={4} fill="#E6E8EB" />
      <rect x={110} y={240} width={4} height={4} fill="#E6E8EB" />
      <rect x={128} y={240} width={4} height={4} fill="#E6E8EB" />

      {/* Liquidity Sweep */}
      <text x={75} y={208} textAnchor="middle" fill="#EF5350" fontSize="6" fontWeight="600">Liquidity Sweep</text>
      <line x1={72} y1={200} x2={82} y2={180} stroke="#EF5350" strokeWidth="0.8" markerEnd="url(#csarr)" />

      {/* MSS */}
      <line x1={11} y1={229} x2={126} y2={229} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2" />
      <text x={68} y={228} textAnchor="middle" fill="#E6E8EB" fontSize="5.5" dy="-1">MSS</text>
      <text x={68} y={239} textAnchor="middle" fill="#9FA8B3" fontSize="4.5">(Market Structure Shift)</text>

      {/* Tooltip */}
      <rect x={46} y={250} width={150} height={16} fill="#1A2130" stroke="#3A4555" strokeWidth="0.6" rx="2" />
      <text x={121} y={261} textAnchor="middle" fill="#C9CED6" fontSize="6" fontWeight="500">Candle #14 (Bearish Displacement)</text>

      <defs>
        <marker id="csarr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#EF5350" strokeWidth="0.8" />
        </marker>
      </defs>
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
  const [selectedCandle, setSelectedCandle] = useState<number | null>(13); // #14 pre-selected

  return (
    <>
      <style>{css}</style>
      <div className="canvas-stage">
        <div className="canvas-stage-frame">
          <ChartSVG selectedIndex={selectedCandle} onSelectCandle={setSelectedCandle} />
        </div>
      </div>
    </>
  );
}
