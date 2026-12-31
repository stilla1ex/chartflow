'use client';

import React, { useState, useCallback } from 'react';
import {
  X, ChevronDown, CircleCheck, RefreshCw, Plus, Sparkles,
  Play, ArrowUp, ArrowDown, Copy, Trash2, Clock, Search,
} from 'lucide-react';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Candle {
  id: number;
  open: number;
  close: number;
  high: number;
  low: number;
  start: string;
  dur: string;
  note: string;
  bullish: boolean;
}

// ── Initial data ──────────────────────────────────────────────────────────────

const INITIAL_CANDLES: Candle[] = [
  { id:11, open:1.08810, close:1.08840, high:1.08855, low:1.08790, start:'00:02.10s', dur:'0.40s', note:'Swing Low Liquidity', bullish:true },
  { id:12, open:1.08835, close:1.08890, high:1.08910, low:1.08820, start:'00:02.50s', dur:'0.45s', note:'Swing Low Float', bullish:true },
  { id:13, open:1.08885, close:1.08910, high:1.08925, low:1.08870, start:'00:02.95s', dur:'0.40s', note:'Sweep High', bullish:true },
  { id:14, open:1.08820, close:1.08635, high:1.08865, low:1.08610, start:'00:03.20s', dur:'0.85s', note:'Displacement', bullish:false },
  { id:15, open:1.08640, close:1.08580, high:1.08665, low:1.08555, start:'00:04.05s', dur:'0.60s', note:'Displacement Zone', bullish:false },
  { id:16, open:1.08585, close:1.08520, high:1.08610, low:1.08500, start:'00:04.65s', dur:'0.55s', note:'Displacement Zone', bullish:false },
  { id:17, open:1.08530, close:1.08490, high:1.08550, low:1.08470, start:'00:05.20s', dur:'0.50s', note:'Displacement Zone', bullish:false },
  { id:18, open:1.08500, close:1.08595, high:1.08620, low:1.08485, start:'00:05.70s', dur:'0.65s', note:'Pullback', bullish:true },
];

const CHART_CANDLES: [number,number,number,number,number][] = [
  [22,184,212,165,243],[49,212,141,122,226],[76,141,124,108,150],[103,124,169,112,185],[129,169,190,151,203],
  [156,189,181,171,198],[183,180,160,150,186],[209,160,140,130,167],[236,140,124,115,147],[263,124,106,89,133],
  [290,107,92,82,115],[317,91,78,66,98],[344,78,153,67,170],[370,153,178,137,188],[397,179,195,164,203],
  [424,196,214,182,225],[450,214,229,201,243],[477,229,197,187,235],[503,196,167,156,205],[530,167,176,146,186],
];

// ── Styles ────────────────────────────────────────────────────────────────────

const css = `
  .cb-overlay {
    position: fixed; inset: 0; background: rgba(5,8,16,0.75);
    display: flex; flex-direction: column; align-items: stretch;
    z-index: 200; overflow: hidden;
    font-family: 'Inter', system-ui, sans-serif;
    padding: 12px;
    gap: 10px;
  }

  .cb-title-bar {
    background: #141C25; border: 1px solid #2A343F; border-radius: 8px;
    height: 56px; padding: 0 20px;
    display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
  }
  .cb-title { font-size: 19px; font-weight: 600; color: #E6E8EB; }
  .cb-close {
    width: 32px; height: 32px; border-radius: 6px; background: transparent;
    border: 1px solid #2A343F; cursor: pointer; color: #9FA8B3;
    display: flex; align-items: center; justify-content: center;
    transition: all 150ms;
  }
  .cb-close:hover { background: #1A222D; color: #E6E8EB; }

  .cb-panels { display: flex; gap: 10px; flex: 1; overflow: hidden; }

  .cb-panel {
    background: #141C25; border: 1px solid #2A343F; border-radius: 8px;
    padding: 20px; display: flex; flex-direction: column; overflow: hidden;
  }

  .cb-panel-left  { width: 390px; flex-shrink: 0; overflow-y: auto; }
  .cb-panel-mid   { flex: 1; min-width: 0; }
  .cb-panel-right { width: 380px; flex-shrink: 0; display: flex; flex-direction: column; overflow: hidden; }

  .cb-panel::-webkit-scrollbar { width: 4px; }
  .cb-panel::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 2px; }

  .cb-panel-title { font-size: 16px; font-weight: 600; color: #E6E8EB; margin-bottom: 14px; flex-shrink: 0; }
  .cb-section-title { font-size: 14px; font-weight: 600; color: #E6E8EB; margin: 14px 0 8px; }

  /* Shared controls */
  .cb-select {
    width: 100%; height: 32px; background: #1A222D; border: 1px solid #2A343F;
    border-radius: 5px; color: #E6E8EB; font-size: 12px; padding: 0 10px;
    display: flex; align-items: center; justify-content: space-between; cursor: pointer;
    transition: border-color 150ms;
  }
  .cb-select:hover { border-color: #3A444F; }

  .cb-label { font-size: 12px; color: #9FA8B3; margin-bottom: 4px; }

  .cb-input-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 8px; }

  .cb-input-group { display: flex; flex-direction: column; gap: 4px; }

  .cb-number-wrap { display: flex; align-items: center; }
  .cb-number {
    flex: 1; height: 32px; background: #1A222D; border: 1px solid #2A343F;
    border-right: none; border-radius: 5px 0 0 5px; color: #E6E8EB;
    font-size: 12px; padding: 0 8px; outline: none;
    font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums;
  }
  .cb-number:focus { border-color: #3A444F; }
  .cb-steppers { display: flex; flex-direction: column; }
  .cb-stepper {
    width: 20px; height: 16px; background: #1A222D; border: 1px solid #2A343F;
    cursor: pointer; color: #9FA8B3; font-size: 9px;
    display: flex; align-items: center; justify-content: center;
    transition: all 100ms;
  }
  .cb-stepper:first-child { border-radius: 0 5px 0 0; }
  .cb-stepper:last-child  { border-radius: 0 0 5px 0; border-top: none; }
  .cb-stepper:hover { background: #27303D; color: #E6E8EB; }

  .cb-readonly-grid {
    display: grid; grid-template-columns: 1fr 1fr; gap: 0;
    border: 1px solid #2A343F; border-radius: 5px; overflow: hidden; margin-bottom: 6px;
  }
  .cb-ro-cell {
    padding: 6px 10px; display: flex; align-items: center; justify-content: space-between;
    border-bottom: 1px solid #2A343F; border-right: 1px solid #2A343F;
  }
  .cb-ro-cell:nth-child(even) { border-right: none; }
  .cb-ro-cell:nth-last-child(-n+2) { border-bottom: none; }
  .cb-ro-cell-label { font-size: 11px; color: #77818B; }
  .cb-ro-cell-val { font-size: 12px; color: #E6E8EB; font-variant-numeric: tabular-nums; }

  .cb-direction-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 6px 10px; border: 1px solid #2A343F; border-radius: 5px; margin-bottom: 6px;
  }
  .cb-badge-bearish {
    background: #3A1215; color: #EF4A45; font-size: 11px; font-weight: 600;
    padding: 2px 8px; border-radius: 4px; border: 1px solid #EF4A4544;
  }
  .cb-badge-bullish {
    background: #0E2D20; color: #1FA882; font-size: 11px; font-weight: 600;
    padding: 2px 8px; border-radius: 4px; border: 1px solid #1FA88244;
  }

  .cb-validation {
    display: flex; align-items: center; gap: 8px;
    background: #0E2D20; border: 1px solid #1FA88244; border-radius: 5px;
    padding: 8px 12px; margin-bottom: 10px;
    font-size: 11px; color: #4FD1A5;
  }

  .cb-color-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .cb-color-label { font-size: 12px; color: #9FA8B3; width: 72px; flex-shrink: 0; }
  .cb-color-input {
    display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 8px;
    background: #1A222D; border: 1px solid #2A343F; border-radius: 5px; flex: 1;
  }
  .cb-swatch { width: 16px; height: 16px; border-radius: 3px; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.1); }
  .cb-hex { background: transparent; border: none; color: #E6E8EB; font-size: 12px; font-family: 'JetBrains Mono', monospace; outline: none; width: 60px; }

  .cb-slider-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .cb-slider-label { font-size: 12px; color: #9FA8B3; width: 100px; flex-shrink: 0; }
  .cb-slider {
    flex: 1; height: 3px; appearance: none; -webkit-appearance: none;
    border-radius: 2px; outline: none; cursor: pointer;
  }
  .cb-slider::-webkit-slider-thumb { appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #C3CAD3; cursor: pointer; }
  .cb-slider-val { font-size: 12px; color: #E6E8EB; min-width: 36px; text-align: right; font-variant-numeric: tabular-nums; }

  .cb-anim-row { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
  .cb-anim-label { font-size: 12px; color: #9FA8B3; width: 100px; flex-shrink: 0; }
  .cb-anim-input {
    flex: 1; height: 32px; background: #1A222D; border: 1px solid #2A343F; border-radius: 5px;
    color: #E6E8EB; font-size: 12px; padding: 0 10px; display: flex; align-items: center; justify-content: space-between; cursor: pointer;
  }
  .cb-time-input {
    width: 90px; height: 32px; background: #1A222D; border: 1px solid #2A343F; border-radius: 5px;
    color: #E6E8EB; font-size: 12px; padding: 0 8px; outline: none;
    font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums;
  }

  .cb-btn-row { display: flex; gap: 10px; margin-top: 12px; flex-shrink: 0; }
  .cb-btn-outlined {
    flex: 1; height: 34px; display: flex; align-items: center; justify-content: center;
    gap: 7px; background: transparent; color: #E6E8EB; font-size: 12px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 6px; cursor: pointer; white-space: nowrap;
    transition: background 150ms;
  }
  .cb-btn-outlined:hover { background: #1A222D; }

  /* Middle panel */
  .cb-gen-row { display: flex; align-items: flex-end; gap: 8px; margin-bottom: 10px; }
  .cb-gen-col { display: flex; flex-direction: column; gap: 4px; }

  .cb-chart-wrap {
    flex: 1; border: 1px solid #2A343F; border-radius: 6px; overflow: hidden;
    background: #0D1318; min-height: 0;
  }

  .cb-play-row { display: flex; align-items: center; gap: 10px; padding: 10px 0 0; flex-shrink: 0; }
  .cb-play-btn {
    display: flex; align-items: center; gap: 7px; height: 30px; padding: 0 12px;
    background: transparent; color: #E6E8EB; font-size: 12px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 5px; cursor: pointer; white-space: nowrap;
  }
  .cb-seek { flex: 1; height: 3px; appearance: none; -webkit-appearance: none; border-radius: 2px; outline: none; cursor: pointer; }
  .cb-seek::-webkit-slider-thumb { appearance: none; width: 12px; height: 12px; border-radius: 50%; background: #C3CAD3; cursor: pointer; }
  .cb-speed-label { font-size: 12px; color: #77818B; white-space: nowrap; }

  .cb-progress-box {
    border: 1px solid #2A343F; border-radius: 6px; padding: 10px 14px;
    margin-top: 8px; flex-shrink: 0;
  }
  .cb-progress-label { font-size: 11px; color: #77818B; margin-bottom: 4px; }
  .cb-progress-time { font-size: 12px; color: #E6E8EB; margin-bottom: 6px; font-variant-numeric: tabular-nums; }
  .cb-progress-track { height: 5px; background: #2A343F; border-radius: 3px; }
  .cb-progress-fill { height: 100%; background: #18A57A; border-radius: 3px; }

  /* Right panel */
  .cb-search {
    display: flex; align-items: center; gap: 7px; height: 32px; padding: 0 10px;
    background: #1A222D; border: 1px solid #2A343F; border-radius: 5px; margin-bottom: 10px;
  }
  .cb-search input { background: transparent; border: none; color: #E6E8EB; font-size: 12px; outline: none; flex: 1; }
  .cb-search input::placeholder { color: #77818B; }

  .cb-table-wrap { flex: 1; overflow-y: auto; border: 1px solid #2A343F; border-radius: 6px; min-height: 0; }
  .cb-table-wrap::-webkit-scrollbar { width: 4px; }
  .cb-table-wrap::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 2px; }

  .cb-table-head {
    display: grid; grid-template-columns: 36px 70px 1fr 76px 52px;
    background: #1A222D; padding: 0 10px; position: sticky; top: 0; z-index: 1;
  }
  .cb-th { height: 36px; display: flex; align-items: center; font-size: 11px; font-weight: 600; color: #9FA8B3; }

  .cb-row {
    display: grid; grid-template-columns: 36px 70px 1fr 76px 52px;
    padding: 8px 10px; border-top: 1px solid #2A343F; cursor: pointer;
    transition: background 150ms; position: relative;
  }
  .cb-row:hover:not(.selected) { background: #1A222D; }
  .cb-row.selected { background: #16323C; }
  .cb-row.selected::before {
    content: ''; position: absolute; left: 0; top: 0; bottom: 0;
    width: 3px; background: #2A8FA8; border-radius: 0 2px 2px 0;
  }

  .cb-cell { display: flex; flex-direction: column; justify-content: center; }
  .cb-cell-id { font-size: 12px; font-weight: 600; color: #E6E8EB; font-variant-numeric: tabular-nums; }
  .cb-badge-row { display: flex; align-items: center; gap: 5px; }
  .cb-ohlc-main { font-size: 11px; color: #E6E8EB; font-variant-numeric: tabular-nums; }
  .cb-ohlc-note { font-size: 10px; color: #77818B; }
  .cb-time-cell { font-size: 11px; color: #E6E8EB; font-variant-numeric: tabular-nums; }

  .cb-action-row { display: flex; align-items: center; gap: 6px; padding: 8px 0; flex-shrink: 0; }
  .cb-action-btn {
    width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;
    background: transparent; border: 1px solid #2A343F; border-radius: 5px;
    cursor: pointer; color: #9FA8B3; transition: all 150ms;
  }
  .cb-action-btn:hover { background: #1A222D; color: #E6E8EB; }
  .cb-action-btn.danger:hover { background: #3A1215; color: #EF4A45; }
  .cb-bulk-btn {
    display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 12px;
    background: transparent; border: 1px solid #2A343F; border-radius: 5px;
    color: #9FA8B3; font-size: 12px; cursor: pointer; margin-left: auto; white-space: nowrap;
  }
  .cb-bulk-btn:hover { background: #1A222D; color: #E6E8EB; }

  .cb-footer-row { display: flex; gap: 8px; padding-top: 8px; flex-shrink: 0; }
  .cb-btn-green {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    flex: 1; height: 34px; background: #18A57A; color: #fff;
    font-size: 12px; font-weight: 600; border: none; border-radius: 6px;
    cursor: pointer; white-space: nowrap; transition: filter 150ms;
  }
  .cb-btn-green:hover { filter: brightness(1.1); }
  .cb-btn-cancel {
    display: flex; align-items: center; justify-content: center;
    width: 120px; height: 34px; background: transparent; color: #E6E8EB;
    font-size: 12px; font-weight: 500; border: 1px solid #2A343F; border-radius: 6px;
    cursor: pointer; white-space: nowrap; flex-shrink: 0;
  }
  .cb-btn-cancel:hover { background: #1A222D; }
`;

// ── Chart SVG ─────────────────────────────────────────────────────────────────

function GroupChartSVG({ selectedId, onSelect }: { selectedId: number; onSelect: (id: number) => void }) {
  const grid: React.ReactNode[] = [];
  for (let i = 1; i < 6; i++) grid.push(<line key={`h${i}`} x1={0} y1={i*52} x2={553} y2={i*52} stroke="#1E2630" strokeWidth="0.5"/>);
  for (let i = 1; i < 10; i++) grid.push(<line key={`v${i}`} x1={i*55} y1={0} x2={i*55} y2={309} stroke="#1E2630" strokeWidth="0.5"/>);

  return (
    <svg viewBox="0 0 553 309" style={{ width:'100%', height:'100%', display:'block' }}>
      <rect width={553} height={309} fill="#0D1318"/>
      {grid}

      {/* Swing High/Low dashed lines */}
      <line x1={0} y1={53} x2={553} y2={53} stroke="#E6E8EB" strokeWidth="0.7" strokeDasharray="4 2"/>
      <text x={9} y={43} fill="#E6E8EB" fontSize="8" fontWeight="500">Swing High</text>

      <line x1={0} y1={244} x2={553} y2={244} stroke="#9FA8B3" strokeWidth="0.7" strokeDasharray="4 2"/>
      <text x={9} y={254} fill="#9FA8B3" fontSize="8">Swing Low</text>

      {/* Red zone */}
      <rect x={350} y={131} width={203} height={32} fill="#EF4A45" fillOpacity="0.12" stroke="#EF4A45" strokeWidth="0.6" strokeDasharray="3 2"/>

      {/* Candles */}
      {CHART_CANDLES.map(([x,o,c,h,l], i) => {
        const id = i + 1;
        const bull = c < o;
        const color = bull ? '#1FA882' : '#EF4A45';
        const bTop = Math.min(o,c), bH = Math.max(Math.abs(c-o), 1);
        const isSelected = id === selectedId;
        return (
          <g key={i} onClick={() => onSelect(id)} style={{ cursor:'pointer' }}>
            <line x1={x+9.5} y1={h} x2={x+9.5} y2={l} stroke={color} strokeWidth="1"/>
            <rect x={x} y={bTop} width={19} height={bH} fill={color} rx="0.5"
              stroke={isSelected ? '#E6E8EB' : 'none'} strokeWidth={isSelected ? 1 : 0}/>
          </g>
        );
      })}

      {/* Selection box around candle #14 (index 13, x=344) */}
      {(() => {
        const idx = selectedId - 1;
        const c = CHART_CANDLES[Math.max(0, Math.min(19, idx))];
        if (!c) return null;
        const [x,,,,] = c;
        return (
          <g>
            <rect x={x-6} y={63} width={31} height={123} fill="none" stroke="#E6E8EB" strokeWidth="0.9" strokeDasharray="3 2" rx="1"/>
            {[[x-7,62],[x+22,62],[x-7,185],[x+22,185],[x+7,62],[x+7,185],
              [x-7,122],[x+23,122]].map(([hx,hy],i)=>(
              <rect key={i} x={hx} y={hy} width={5} height={5} fill="#E6E8EB" rx="0.5"/>
            ))}
          </g>
        );
      })()}

      {/* X labels */}
      {CHART_CANDLES.map(([x,,], i) => {
        const id = i + 1;
        const isSel = id === selectedId;
        return (
          <text key={i} x={x+9.5} y={296} textAnchor="middle" fill={isSel ? '#E6E8EB' : '#77818B'}
            fontSize={isSel ? 8.5 : 7.5} fontWeight={isSel ? '600' : '400'}>
            #{id}
          </text>
        );
      })}
    </svg>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────

interface CandlestickBuilderViewProps {
  onClose: () => void;
  onInsert: () => void;
}

export function CandlestickBuilderView({ onClose, onInsert }: CandlestickBuilderViewProps) {
  const [candles, setCandles] = useState<Candle[]>(INITIAL_CANDLES);
  const [selectedId, setSelectedId] = useState(14);
  const [search, setSearch] = useState('');
  const [seekPct, setSeekPct] = useState(34);
  const [bodyWidth, setBodyWidth] = useState(32);
  const [wickThick, setWickThick] = useState(13);

  const selected = candles.find(c => c.id === selectedId) ?? candles[3];
  const isBullish = selected.close >= selected.open;

  const moveUp = () => {
    const idx = candles.findIndex(c => c.id === selectedId);
    if (idx <= 0) return;
    const n = [...candles];
    [n[idx-1], n[idx]] = [n[idx], n[idx-1]];
    setCandles(n);
  };

  const moveDown = () => {
    const idx = candles.findIndex(c => c.id === selectedId);
    if (idx >= candles.length - 1) return;
    const n = [...candles];
    [n[idx], n[idx+1]] = [n[idx+1], n[idx]];
    setCandles(n);
  };

  const copyCandle = () => {
    const c = candles.find(c => c.id === selectedId);
    if (!c) return;
    const newId = Math.max(...candles.map(c=>c.id)) + 1;
    setCandles(cs => [...cs, { ...c, id: newId, note: c.note + ' (copy)' }]);
  };

  const deleteCandle = () => {
    setCandles(cs => cs.filter(c => c.id !== selectedId));
    setSelectedId(candles[0]?.id ?? 11);
  };

  const filtered = candles.filter(c =>
    !search || `#${c.id}`.includes(search) || c.note.toLowerCase().includes(search.toLowerCase())
  );

  const sliderBg = (p: number) => `linear-gradient(to right, #C3CAD3 ${p}%, #2A343F ${p}%)`;

  const SelectBox = ({ value, w }: { value: string; w?: number | string }) => (
    <div className="cb-select" style={w ? { width: typeof w === 'number' ? w : w } : {}}>
      <span style={{ fontSize:12, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{value}</span>
      <ChevronDown size={12} strokeWidth={1.5} style={{ color:'#77818B', flexShrink:0 }}/>
    </div>
  );

  return (
    <>
      <style>{css}</style>
      <div className="cb-overlay">
        {/* Title bar */}
        <div className="cb-title-bar">
          <div className="cb-title">Candlestick Builder &amp; Group Sequence Generator</div>
          <button className="cb-close" onClick={onClose}><X size={16} strokeWidth={1.5}/></button>
        </div>

        {/* Three panels */}
        <div className="cb-panels">
          {/* ── LEFT: Individual Candle Inspector ── */}
          <div className="cb-panel cb-panel-left">
            <div className="cb-panel-title">Individual Candle Inspector</div>

            <SelectBox value={`Active Candle: #${selected.id} (${selected.bullish ? 'Bullish' : 'Bearish Displacement'})`} />

            <div className="cb-section-title">OHLC Data Matrix</div>
            <div className="cb-input-row">
              {[
                { label:'Open',  val: selected.open.toFixed(5) },
                { label:'High',  val: selected.high.toFixed(5) },
              ].map(({ label, val }) => (
                <div key={label} className="cb-input-group">
                  <div className="cb-label">{label}</div>
                  <div className="cb-number-wrap">
                    <input className="cb-number" defaultValue={val} />
                    <div className="cb-steppers">
                      <button className="cb-stepper">▲</button>
                      <button className="cb-stepper">▼</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cb-input-row">
              {[
                { label:'Low',   val: selected.low.toFixed(5) },
                { label:'Close', val: selected.close.toFixed(5) },
              ].map(({ label, val }) => (
                <div key={label} className="cb-input-group">
                  <div className="cb-label">{label}</div>
                  <div className="cb-number-wrap">
                    <input className="cb-number" defaultValue={val} />
                    <div className="cb-steppers">
                      <button className="cb-stepper">▲</button>
                      <button className="cb-stepper">▼</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="cb-readonly-grid">
              <div className="cb-ro-cell"><span className="cb-ro-cell-label">Body</span><span className="cb-ro-cell-val">18.5 pips</span></div>
              <div className="cb-ro-cell"><span className="cb-ro-cell-label">Total Range</span><span className="cb-ro-cell-val">25.5 pips</span></div>
              <div className="cb-ro-cell"><span className="cb-ro-cell-label">Upper Wick</span><span className="cb-ro-cell-val">4.5 pips</span></div>
              <div className="cb-ro-cell"><span className="cb-ro-cell-label">Lower Wick</span><span className="cb-ro-cell-val">2.5 pips</span></div>
            </div>
            <div className="cb-direction-row">
              <span style={{ fontSize:12, color:'#9FA8B3' }}>Direction</span>
              <span className={isBullish ? 'cb-badge-bullish' : 'cb-badge-bearish'}>
                {isBullish ? 'Bullish (Green)' : 'Bearish (Red)'}
              </span>
            </div>

            <div className="cb-validation">
              <CircleCheck size={14} strokeWidth={1.5}/>
              OHLC Math Validated (high &gt;= open/close, low &lt;= open/close)
            </div>

            <div className="cb-section-title">Styling &amp; Appearance</div>
            <div className="cb-color-row">
              <span className="cb-color-label">Body Color</span>
              <div className="cb-color-input">
                <div className="cb-swatch" style={{ background:'#EF4444' }}/>
                <input className="cb-hex" defaultValue="#EF4444" readOnly/>
              </div>
              <span className="cb-color-label" style={{ textAlign:'right' }}>Wick Color</span>
              <div className="cb-color-input">
                <div className="cb-swatch" style={{ background:'#F87171' }}/>
                <input className="cb-hex" defaultValue="#F87171" readOnly/>
              </div>
            </div>
            <div className="cb-slider-row">
              <span className="cb-slider-label">Body Width</span>
              <input type="range" className="cb-slider" min={0} max={100} value={bodyWidth}
                style={{ background: sliderBg(bodyWidth) }}
                onChange={e => setBodyWidth(+e.target.value)} />
              <span className="cb-slider-val">14 px</span>
            </div>
            <div className="cb-slider-row">
              <span className="cb-slider-label">Wick Thickness</span>
              <input type="range" className="cb-slider" min={0} max={100} value={wickThick}
                style={{ background: sliderBg(wickThick) }}
                onChange={e => setWickThick(+e.target.value)} />
              <span className="cb-slider-val">1.5 px</span>
            </div>

            <div className="cb-section-title">Animation Settings</div>
            <div className="cb-anim-row">
              <span className="cb-anim-label">Animation Mode</span>
              <div className="cb-anim-input"><span>Body Growth → Wick Reveal</span><ChevronDown size={11} strokeWidth={1.5} style={{ color:'#77818B' }}/></div>
            </div>
            <div className="cb-anim-row">
              <span className="cb-anim-label">Start</span>
              <input className="cb-time-input" defaultValue="00:03.20s"/>
              <span className="cb-anim-label" style={{ textAlign:'center', width:60 }}>Duration</span>
              <input className="cb-time-input" defaultValue="0.85s"/>
            </div>
            <div className="cb-anim-row">
              <span className="cb-anim-label">Easing</span>
              <div className="cb-anim-input"><span>Ease In-Out (Bezier)</span><ChevronDown size={11} strokeWidth={1.5} style={{ color:'#77818B' }}/></div>
            </div>
            <div className="cb-anim-row">
              <span className="cb-anim-label">Reveal Style</span>
              <div className="cb-anim-input"><span style={{ fontSize:11 }}>Live Formation (Progressive OHLC)</span><ChevronDown size={11} strokeWidth={1.5} style={{ color:'#77818B' }}/></div>
            </div>

            <div className="cb-btn-row">
              <button className="cb-btn-outlined"><RefreshCw size={13} strokeWidth={1.5}/>Update Candle #{selected.id}</button>
              <button className="cb-btn-outlined"><Plus size={13} strokeWidth={1.5}/>Add New Candle (+)</button>
            </div>
          </div>

          {/* ── MIDDLE: Group Candle Generator ── */}
          <div className="cb-panel cb-panel-mid">
            <div className="cb-panel-title">Group Candle Generator &amp; Preview</div>
            <SelectBox value="Preset: EUR/USD Bearish Displacement Sequence (20 Candles)" />

            <div className="cb-gen-row" style={{ marginTop:12 }}>
              <div className="cb-gen-col">
                <div className="cb-label">Generate Trend</div>
                <SelectBox value="Bearish / Downtrend" w={170} />
              </div>
              <div className="cb-gen-col">
                <div className="cb-label">Volatility</div>
                <SelectBox value="Medium-High" w={130} />
              </div>
              <div className="cb-gen-col">
                <div className="cb-label">Candle Count</div>
                <div className="cb-number-wrap" style={{ width:100 }}>
                  <input className="cb-number" defaultValue="20" style={{ borderRadius:'5px 0 0 5px' }}/>
                  <div className="cb-steppers">
                    <button className="cb-stepper">▲</button>
                    <button className="cb-stepper">▼</button>
                  </div>
                </div>
              </div>
              <div className="cb-gen-col">
                <div className="cb-label">Randomness</div>
                <SelectBox value="Low" w={100} />
              </div>
              <button style={{
                display:'flex', alignItems:'center', gap:7, height:32, padding:'0 14px',
                background:'#1A222D', border:'1px solid #2A343F', borderRadius:5,
                color:'#E6E8EB', fontSize:12, fontWeight:500, cursor:'pointer',
                whiteSpace:'nowrap', alignSelf:'flex-end',
              }}>
                <Sparkles size={13} strokeWidth={1.5}/>Generate Sequence
              </button>
            </div>

            <div style={{ height:1, background:'#2A343F', margin:'10px 0 8px' }}/>
            <div className="cb-section-title" style={{ margin:'0 0 8px' }}>Interactive Stage Preview</div>

            <div className="cb-chart-wrap">
              <GroupChartSVG selectedId={selectedId} onSelect={setSelectedId} />
            </div>

            <div className="cb-play-row">
              <button className="cb-play-btn"><Play size={13} strokeWidth={1.5}/>Play Build Sequence</button>
              <input type="range" className="cb-seek" min={0} max={100} value={seekPct}
                style={{ background: sliderBg(seekPct) }}
                onChange={e => setSeekPct(+e.target.value)} />
              <span className="cb-speed-label">Speed: 1x</span>
            </div>

            <div className="cb-progress-box">
              <div className="cb-progress-label">Cumulative Animation sequence time</div>
              <div className="cb-progress-time">00:00.00s to 00:06.80s</div>
              <div className="cb-progress-track">
                <div className="cb-progress-fill" style={{ width:'71%' }}/>
              </div>
            </div>
          </div>

          {/* ── RIGHT: Sequence List ── */}
          <div className="cb-panel cb-panel-right">
            <div className="cb-panel-title">Sequence List ({candles.length} Candles)</div>

            <div className="cb-search">
              <Search size={13} strokeWidth={1.5} style={{ color:'#77818B', flexShrink:0 }}/>
              <input placeholder="Search candle #..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <div className="cb-table-wrap">
              <div className="cb-table-head">
                <div className="cb-th">ID</div>
                <div className="cb-th">Type</div>
                <div className="cb-th">OHLC</div>
                <div className="cb-th">Start</div>
                <div className="cb-th">Dur.</div>
              </div>
              {filtered.map(c => (
                <div key={c.id}
                  className={`cb-row${c.id === selectedId ? ' selected' : ''}`}
                  onClick={() => setSelectedId(c.id)}
                >
                  <div className="cb-cell"><span className="cb-cell-id">#{c.id}</span></div>
                  <div className="cb-cell">
                    <div className="cb-badge-row">
                      <span className={c.bullish ? 'cb-badge-bullish' : 'cb-badge-bearish'}>
                        {c.bullish ? 'Bullish' : 'Bearish'}
                      </span>
                    </div>
                  </div>
                  <div className="cb-cell">
                    <div className="cb-ohlc-main">
                      {c.open.toFixed(5)} - {c.close.toFixed(5)}
                    </div>
                    <div className="cb-ohlc-note">{c.note}</div>
                  </div>
                  <div className="cb-cell"><span className="cb-time-cell">{c.start}</span></div>
                  <div className="cb-cell"><span className="cb-time-cell">{c.dur}</span></div>
                </div>
              ))}
            </div>

            <div className="cb-action-row">
              <button className="cb-action-btn" onClick={moveUp} title="Move Up"><ArrowUp size={14} strokeWidth={1.5}/></button>
              <button className="cb-action-btn" onClick={moveDown} title="Move Down"><ArrowDown size={14} strokeWidth={1.5}/></button>
              <button className="cb-action-btn" onClick={copyCandle} title="Copy"><Copy size={14} strokeWidth={1.5}/></button>
              <button className="cb-action-btn danger" onClick={deleteCandle} title="Delete"><Trash2 size={14} strokeWidth={1.5}/></button>
              <button className="cb-bulk-btn"><Clock size={13} strokeWidth={1.5}/>Bulk adjust timing</button>
            </div>

            <div style={{ height:1, background:'#2A343F', margin:'4px 0' }}/>

            <div className="cb-footer-row">
              <button className="cb-btn-green" onClick={onInsert}>Insert Sequence into Timeline</button>
              <button className="cb-btn-cancel" onClick={onClose}>Cancel / Discard</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
