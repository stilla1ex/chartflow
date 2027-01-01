'use client';

import { useState, useEffect } from 'react';

interface ChartMockupProps {
  activeFocus: string;
  onFocusChange: (focus: string) => void;
}

export function ChartMockup({ activeFocus, onFocusChange }: ChartMockupProps) {
  const [playheadPos, setPlayheadPos] = useState(22);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlayheadPos((prev) => {
        const next = prev + 0.3;
        return next > 80 ? 22 : next;
      });
    }, 30);

    return () => clearInterval(interval);
  }, []);

  return (
    <div 
      className="max-w-5xl mx-auto rounded-2xl p-3"
      style={{
        background: '#11161d',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)'
      }}
    >
      {/* Top Bar */}
      <div 
        className="flex items-center justify-between gap-2 px-3 py-2 mb-3 pb-2"
        style={{
          color: '#6e7887',
          fontSize: '12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.18)' }}></div>
          <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.18)' }}></div>
          <div className="w-2 h-2 rounded-full" style={{ background: 'rgba(255, 255, 255, 0.18)' }}></div>
          <span className="ml-2 text-xs">ChartFlow Studio · EUR/USD Liquidity Sweep & MSS</span>
        </div>
        <button 
          className="px-3 py-1.5 rounded text-xs"
          style={{
            background: 'rgba(45, 212, 191, 0.12)',
            border: '1px solid rgba(45, 212, 191, 0.35)',
            color: '#5EEAD4',
            fontFamily: 'monospace',
            fontSize: '11px'
          }}
        >
          00:04.12 / 00:12.00 · Play
        </button>
      </div>

      {/* Main Grid - 3 Columns */}
      <div 
        className="grid gap-2 p-2 rounded-lg"
        style={{
          gridTemplateColumns: '130px 1fr 140px',
          background: '#0c1015',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          minHeight: '300px'
        }}
      >
        {/* LEFT COLUMN - Sidebar */}
        <div 
          className="flex flex-col gap-2 p-2"
          style={{
            background: '#0d1318',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '5px'
          }}
        >
          <div className="text-xs mb-1" style={{ color: '#6e7887' }}>◄ Options</div>
          <div className="space-y-1.5">
            {[70, 90, 60, 82].map((w, i) => (
              <div 
                key={i}
                className="h-1.5 rounded"
                style={{ width: `${w}%`, background: 'rgba(255, 255, 255, 0.08)' }}
              ></div>
            ))}
          </div>
          <div className="mt-auto pt-2 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <div className="text-xs" style={{ color: '#6e7887' }}>Presets</div>
          </div>
        </div>

        {/* CENTER COLUMN - Main Chart */}
        <div 
          className="relative p-3 rounded-lg flex flex-col"
          style={{
            background: '#0a0f16',
            border: '1px solid rgba(255, 255, 255, 0.05)'
          }}
        >
          {/* Interactive Pins */}
          {[
            { id: 'ohlc', label: 'Interactive OHLC\nCandle Builder', pos: { top: '10%', left: '-42px' } },
            { id: 'timeline', label: 'Multi-Track Timeline\nwith Audio', pos: { bottom: '12%', left: '-42px' } },
            { id: 'smc', label: '1-Click SMC\nAnnotations\n(BSL, MSS, FVG)', pos: { top: '12%', right: '-42px' } },
            { id: 'export', label: '1080×1920\nMP4 Export', pos: { bottom: '18%', right: '-32px' } }
          ].map((pin) => (
            <button
              key={pin.id}
              onClick={() => onFocusChange(pin.id)}
              className="absolute px-2 py-1 rounded text-xs whitespace-nowrap transition-all"
              style={{
                ...pin.pos,
                background: 'rgba(15, 20, 30, 0.95)',
                border: activeFocus === pin.id ? '1px solid #2DD4BF' : '1px solid rgba(255, 255, 255, 0.15)',
                color: '#cbd5e1',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
                fontSize: '11px',
                lineHeight: '1.3',
                zIndex: 10
              }}
            >
              {pin.label}
            </button>
          ))}

          {/* Chart SVG - Candles with Annotations */}
          <svg 
            viewBox="0 0 500 180" 
            width="100%" 
            height="180" 
            style={{ flex: 1 }}
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Grid lines */}
            <line x1="0" y1="50" x2="500" y2="50" stroke="rgba(255,255,255,0.05)" strokeWidth="1" strokeDasharray="2,2" />
            <line x1="0" y1="130" x2="500" y2="130" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

            {/* LEFT CANDLES - Bullish trend (Green) */}
            <g opacity={activeFocus === 'ohlc' ? 1 : 0.2} style={{ transition: 'opacity 0.3s' }}>
              {/* Candle 1 */}
              <line x1="60" y1="20" x2="60" y2="100" stroke="#2DD4BF" strokeWidth="1" />
              <rect x="55" y="70" width="10" height="20" fill="#2DD4BF" rx="1" />
              
              {/* Candle 2 */}
              <line x1="100" y1="10" x2="100" y2="95" stroke="#2DD4BF" strokeWidth="1" />
              <rect x="95" y="50" width="10" height="25" fill="#2DD4BF" rx="1" />
              
              {/* Candle 3 */}
              <line x1="140" y1="5" x2="140" y2="90" stroke="#2DD4BF" strokeWidth="1" />
              <rect x="135" y="35" width="10" height="30" fill="#2DD4BF" rx="1" />
              
              {/* Candle 4 - Start of bearish */}
              <line x1="180" y1="25" x2="180" y2="110" stroke="#ef4444" strokeWidth="1.5" />
              <rect x="175" y="40" width="10" height="35" fill="#ef4444" rx="1" />
              
              {/* Candle 5 */}
              <line x1="220" y1="30" x2="220" y2="130" stroke="#ef4444" strokeWidth="1.5" />
              <rect x="215" y="60" width="10" height="45" fill="#ef4444" rx="1" />
              
              {/* Candle 6 */}
              <line x1="260" y1="50" x2="260" y2="140" stroke="#ef4444" strokeWidth="1.5" />
              <rect x="255" y="80" width="10" height="35" fill="#ef4444" rx="1" />
            </g>

            {/* SMC ZONES - Liquidity & Structure */}
            <g opacity={activeFocus === 'smc' ? 1 : 0.2} style={{ transition: 'opacity 0.3s' }}>
              {/* Buy-side Liquidity Zone (BSL) - Top */}
              <rect x="170" y="20" width="120" height="25" fill="rgba(45,212,191,0.15)" stroke="rgba(45,212,191,0.4)" strokeWidth="1.5" />
              <text x="230" y="32" fontSize="10" fill="#5EEAD4" textAnchor="middle" fontWeight="500">BSL</text>

              {/* Fair Value Gap (FVG) - Bearish */}
              <rect x="250" y="85" width="80" height="20" fill="rgba(239,68,68,0.18)" stroke="rgba(239,68,68,0.4)" strokeWidth="1" />
              
              {/* Order Block (OB) - Support */}
              <rect x="290" y="130" width="100" height="25" fill="rgba(45,212,191,0.12)" stroke="rgba(45,212,191,0.35)" strokeWidth="1.5" strokeDasharray="3,3" />
              <text x="340" y="148" fontSize="9" fill="#94a3b8" textAnchor="middle">Support Zone</text>
            </g>

            {/* TIMELINE/PLAYHEAD */}
            <g style={{ pointerEvents: 'none' }}>
              {/* Playhead indicator line */}
              <line 
                x1={playheadPos * 5} 
                y1="0" 
                x2={playheadPos * 5} 
                y2="180" 
                stroke="#2DD4BF" 
                strokeWidth="2" 
                opacity="0.7"
              />
              <circle 
                cx={playheadPos * 5} 
                cy="10" 
                r="4" 
                fill="#2DD4BF" 
                opacity="0.9"
              />
            </g>
          </svg>

          {/* Timeline Tracks at Bottom */}
          <div className="mt-2 space-y-1">
            <div 
              className="relative h-3 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                overflow: 'hidden'
              }}
            >
              {/* Progress bar */}
              <div 
                className="h-full"
                style={{
                  width: '44%',
                  marginLeft: '18%',
                  background: 'rgba(45, 212, 191, 0.25)',
                  borderRight: '2px solid #2DD4BF'
                }}
              ></div>
              {/* Playhead */}
              <div 
                className="absolute top-0 bottom-0 w-0.5"
                style={{
                  left: `${playheadPos}%`,
                  background: '#2DD4BF',
                  boxShadow: '0 0 6px rgba(45, 212, 191, 0.6)'
                }}
              ></div>
            </div>
            <div 
              className="h-2 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            ></div>
          </div>
        </div>

        {/* RIGHT COLUMN - Inspector/Export */}
        <div 
          className="flex flex-col gap-2 p-2"
          style={{
            background: '#0d1318',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '5px',
            fontSize: '11px'
          }}
        >
          <div style={{ color: '#2DD4BF', fontWeight: '600' }}>Export Settings</div>
          
          <div className="space-y-1.5 text-xs">
            <div style={{ color: '#6e7887' }}>Format</div>
            <div 
              className="px-2 py-1 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1'
              }}
            >
              MP4 H.264
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div style={{ color: '#6e7887' }}>Ratio</div>
            <div 
              className="px-2 py-1 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1'
              }}
            >
              9:16
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div style={{ color: '#6e7887' }}>FPS</div>
            <div 
              className="px-2 py-1 rounded"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1'
              }}
            >
              60 FPS
            </div>
          </div>

          <div className="mt-auto pt-2 border-t" style={{ borderColor: 'rgba(255, 255, 255, 0.05)' }}>
            <button
              className="w-full px-2 py-1.5 rounded text-xs font-semibold transition-all"
              style={{
                background: '#2DD4BF',
                color: '#052e2d',
                border: 'none'
              }}
              onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.filter = 'brightness(1)'}
            >
              Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
