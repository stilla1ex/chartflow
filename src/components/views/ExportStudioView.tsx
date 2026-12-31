'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  SkipForward, Play, Pause, Square, Maximize, Download,
  Folder, Bell, Settings, ChevronDown,
} from 'lucide-react';

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = `
  .es-root {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
    background: #141C25;
    font-family: 'Inter', system-ui, sans-serif;
  }

  /* Project Bar */
  .es-projectbar {
    height: 64px;
    background: #141C25;
    border-bottom: 1px solid #2A343F;
    display: flex;
    align-items: center;
    padding: 0 24px;
    gap: 0;
    flex-shrink: 0;
  }
  .es-pb-title { font-size: 14px; font-weight: 600; color: #E6E8EB; }
  .es-pb-badge {
    margin-left: 12px;
    padding: 2px 8px;
    background: #1F2833;
    border: 1px solid #2A343F;
    border-radius: 4px;
    font-size: 11px;
    color: #9FA8B3;
    white-space: nowrap;
  }
  .es-pb-draft { font-size: 11px; color: #77818B; }
  .es-pb-center {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-left: auto;
    margin-right: auto;
  }
  .es-pb-timecode {
    width: 180px; height: 31px;
    background: #1F2833; border: 1px solid #2A343F; border-radius: 5px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'JetBrains Mono', monospace;
    font-size: 13px; font-weight: 500; color: #E6E8EB; gap: 4px;
  }
  .es-pb-timecode span.sep { color: #77818B; }
  .es-pb-timecode span.tot { color: #77818B; }
  .es-pb-fps { font-size: 12px; color: #77818B; }

  /* Body */
  .es-body {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* ── LEFT PANEL ── */
  .es-left {
    width: 414px;
    flex-shrink: 0;
    border-right: 1px solid #2A343F;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #141C25;
  }

  .es-left-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
  }
  .es-left-scroll::-webkit-scrollbar { width: 5px; }
  .es-left-scroll::-webkit-scrollbar-track { background: transparent; }
  .es-left-scroll::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 3px; }

  .es-config-header { margin-bottom: 20px; border-bottom: 1px solid #2A343F; padding-bottom: 16px; }
  .es-config-title { font-size: 17px; font-weight: 600; color: #E6E8EB; }
  .es-config-sub { font-size: 14px; color: #77818B; margin-top: 4px; }

  .es-section { margin-bottom: 20px; }
  .es-section-label { font-size: 14px; color: #9FA8B3; margin-bottom: 8px; }
  .es-section-title { font-size: 14px; font-weight: 600; color: #E6E8EB; margin-bottom: 8px; }

  .es-select {
    display: flex; align-items: center; justify-content: space-between;
    width: 278px; height: 29px;
    background: #1F2833; border: 1px solid #2A343F; border-radius: 5px;
    padding: 0 10px; color: #E6E8EB; font-size: 12px; cursor: pointer;
  }

  /* Radio pills */
  .es-radio-group { display: flex; gap: 10px; flex-wrap: wrap; }
  .es-radio-pill {
    height: 30px; padding: 0 14px;
    display: flex; align-items: center; gap: 7px;
    border: 1px solid #2A343F; border-radius: 15px;
    background: #1F2833; color: #9FA8B3;
    font-size: 12px; font-weight: 500; cursor: pointer;
    transition: all 150ms;
  }
  .es-radio-pill.active { background: #252C37; border-color: #6B7685; color: #E6E8EB; }
  .es-radio-dot {
    width: 12px; height: 12px; border-radius: 50%;
    border: 1.5px solid #77818B; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
  }
  .es-radio-dot.active { border-color: #2FB59C; }
  .es-radio-dot.active::after {
    content: ''; width: 6px; height: 6px;
    border-radius: 50%; background: #2FB59C; display: block;
  }

  /* Ratio cards */
  .es-ratio-group { display: flex; gap: 13px; }
  .es-ratio-card {
    width: 86px; height: 94px; /* scaled: 170/2 since we have 4 cards in 366px */
    border: 1px solid #2A343F; border-radius: 6px;
    background: #1F2833; cursor: pointer;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 6px; transition: all 150ms;
  }
  .es-ratio-card.active { background: #252C37; border-color: #6B7685; }
  .es-ratio-name { font-size: 11px; font-weight: 500; color: #E6E8EB; }
  .es-ratio-size { font-size: 10px; color: #77818B; }

  /* Button groups */
  .es-btn-group { display: flex; gap: 8px; flex-wrap: wrap; }
  .es-btn-opt {
    height: 30px; padding: 0 14px;
    border: 1px solid #2A343F; border-radius: 5px;
    background: #1F2833; color: #9FA8B3;
    font-size: 12px; font-weight: 500; cursor: pointer;
    transition: all 150ms; white-space: nowrap;
  }
  .es-btn-opt.active { background: #252C37; border-color: #6B7685; color: #E6E8EB; }

  .es-muted-label { font-size: 12px; color: #77818B; margin-top: 6px; }

  .es-divider { height: 1px; background: #2A343F; margin: 16px 0; }

  /* Inline row */
  .es-inline { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .es-inline-label { font-size: 13px; color: #9FA8B3; white-space: nowrap; }

  .es-quality-select {
    display: flex; align-items: center; gap: 6px;
    height: 28px; padding: 0 10px;
    background: #1F2833; border: 1px solid #2A343F; border-radius: 5px;
    color: #E6E8EB; font-size: 12px; cursor: pointer;
  }

  .es-slider {
    width: 145px; height: 4px;
    appearance: none; -webkit-appearance: none;
    background: linear-gradient(to right, #2FB59C 64%, #2A343F 64%);
    border-radius: 2px; outline: none; cursor: pointer;
  }
  .es-slider::-webkit-slider-thumb {
    appearance: none; width: 14px; height: 14px;
    border-radius: 50%; background: #C3CAD3; cursor: pointer;
  }

  .es-bitrate-input {
    width: 60px; height: 28px; padding: 0 8px;
    background: #1F2833; border: 1px solid #2A343F; border-radius: 5px;
    color: #E6E8EB; font-size: 12px;
  }
  .es-bitrate-unit { font-size: 12px; color: #77818B; }

  .es-codec-label { font-size: 12px; color: #77818B; }

  /* Checkboxes */
  .es-checkbox-row { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; cursor: pointer; }
  .es-checkbox {
    width: 15px; height: 15px; border-radius: 3px;
    border: 1.5px solid #2A343F; background: #1F2833;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .es-checkbox.checked { background: #2FB59C; border-color: #2FB59C; }
  .es-checkbox-label { font-size: 13px; color: #9FA8B3; }

  /* Toggle */
  .es-toggle-row { display: flex; align-items: center; gap: 10px; }
  .es-toggle {
    width: 30px; height: 16px; border-radius: 8px;
    background: #2A343F; cursor: pointer; position: relative; transition: background 150ms;
  }
  .es-toggle.on { background: #2FB59C; }
  .es-toggle-knob {
    position: absolute; top: 2px; left: 2px;
    width: 12px; height: 12px; border-radius: 50%;
    background: #E6E8EB; transition: left 150ms;
  }
  .es-toggle.on .es-toggle-knob { left: 16px; }

  /* Swatch row */
  .es-swatch-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .es-swatch {
    width: 18px; height: 18px; border-radius: 3px;
    border: 1px solid #2A343F;
  }
  .es-swatch-label { font-size: 12px; color: #9FA8B3; }

  /* Footer */
  .es-left-footer {
    border-top: 1px solid #2A343F;
    padding: 14px 24px;
    display: flex; align-items: center; gap: 12px;
    background: #141C25; flex-shrink: 0;
  }
  .es-btn-render {
    display: flex; align-items: center; gap: 8px;
    width: 198px; height: 40px; padding: 0 16px;
    background: #C3CAD3; color: #141C25;
    font-size: 13px; font-weight: 600;
    border: none; border-radius: 6px; cursor: pointer;
    transition: filter 150ms; white-space: nowrap;
  }
  .es-btn-render:hover { filter: brightness(1.08); }
  .es-btn-cancel {
    display: flex; align-items: center; justify-content: center;
    width: 81px; height: 40px;
    background: transparent; color: #E6E8EB;
    font-size: 13px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 6px; cursor: pointer;
    transition: background 150ms;
  }
  .es-btn-cancel:hover { background: #1A222C; }
  .es-file-size { margin-left: auto; font-size: 13px; color: #77818B; }

  /* ── RIGHT PANEL ── */
  .es-right {
    flex: 1;
    display: flex; flex-direction: column;
    padding: 16px;
    overflow: hidden;
    gap: 12px;
  }

  .es-preview-card {
    flex: 1;
    border: 1px solid #2A343F; border-radius: 8px;
    display: flex; flex-direction: column;
    overflow: hidden;
    background: #141C25;
    min-height: 0;
  }

  .es-preview-header {
    height: 85px; border-bottom: 1px solid #2A343F;
    padding: 0 20px; display: flex; flex-direction: column;
    justify-content: center; gap: 8px; flex-shrink: 0;
  }
  .es-preview-title { font-size: 17px; font-weight: 600; color: #E6E8EB; }
  .es-preview-frame-info { font-size: 12px; color: #77818B; }
  .es-preview-controls {
    display: flex; align-items: center; gap: 10px;
  }
  .es-transport-btn {
    background: transparent; border: none; cursor: pointer;
    color: #9FA8B3; display: flex; align-items: center;
    padding: 0; transition: color 150ms;
  }
  .es-transport-btn:hover { color: #E6E8EB; }
  .es-seek-slider {
    flex: 1; height: 6px;
    appearance: none; -webkit-appearance: none;
    border-radius: 3px;
    background: linear-gradient(to right, #2FB59C 34%, #2A343F 34%);
    outline: none; cursor: pointer;
  }
  .es-seek-slider::-webkit-slider-thumb {
    appearance: none; width: 14px; height: 14px;
    border-radius: 50%; background: #C3CAD3; cursor: pointer;
  }

  .es-preview-chart-area {
    flex: 1; display: flex; align-items: center; justify-content: center;
    padding: 16px; overflow: hidden;
  }

  .es-chart-frame {
    width: 383px; height: 671px;
    border: 1px solid #2A343F; border-radius: 4px;
    background: #0D1318; overflow: hidden; position: relative;
    flex-shrink: 0;
  }

  /* Render status */
  .es-render-status {
    border: 1px solid #2A343F; border-radius: 8px;
    padding: 14px 20px;
    display: flex; flex-direction: column; gap: 8px;
    background: #141C25; flex-shrink: 0;
  }
  .es-render-row {
    display: flex; align-items: center; justify-content: space-between;
  }
  .es-render-text { font-size: 13px; color: #9FA8B3; }
  .es-render-text strong { color: #E6E8EB; }
  .es-render-est { font-size: 12px; color: #77818B; }
  .es-render-bar-track {
    height: 8px; background: #2A343F; border-radius: 4px; overflow: hidden;
  }
  .es-render-bar-fill {
    height: 100%; background: #2FB59C; border-radius: 4px; transition: width 300ms;
  }

  /* Preview footer */
  .es-preview-footer {
    border: 1px solid #2A343F; border-radius: 8px;
    padding: 10px 20px;
    display: flex; align-items: center; gap: 10px;
    background: #141C25; flex-shrink: 0;
  }
  .es-pf-btn {
    display: flex; align-items: center; gap: 7px;
    height: 29px; padding: 0 12px;
    background: transparent; color: #9FA8B3;
    font-size: 12px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 5px;
    cursor: pointer; transition: all 150ms; white-space: nowrap;
  }
  .es-pf-btn:hover { background: #1A222C; color: #E6E8EB; }
  .es-pf-right { margin-left: auto; }
`;

// ── Ratio icon shapes ─────────────────────────────────────────────────────────

function RatioIcon({ type }: { type: string }) {
  if (type === '9:16') return <svg width="16" height="26" viewBox="0 0 16 26"><rect x="1" y="1" width="14" height="24" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
  if (type === '16:9') return <svg width="26" height="16" viewBox="0 0 26 16"><rect x="1" y="1" width="24" height="14" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
  if (type === '1:1') return <svg width="20" height="20" viewBox="0 0 20 20"><rect x="1" y="1" width="18" height="18" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
  return <svg width="18" height="22" viewBox="0 0 18 22"><rect x="1" y="1" width="16" height="20" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
}

// ── Candle chart SVG ──────────────────────────────────────────────────────────

function ExportChartSVG() {
  const candles: [number, number, number, number, number][] = [
    [5,247,242,234,256],[13,242,218,208,251],[21,218,241,213,247],[29,241,230,223,250],
    [37,231,203,198,237],[45,203,181,173,211],[53,181,159,141,187],[61,159,140,133,168],
    [69,140,151,117,157],[77,151,169,141,183],[85,168,161,144,181],[93,162,187,152,197],
    [101,187,167,161,200],[109,168,143,138,179],[117,143,164,117,171],[126,163,199,157,202],
    [133,203,235,188,245],[141,233,250,232,270],
  ];
  const gridLines: React.ReactNode[] = [];
  for (let i = 1; i < 6; i++) {
    gridLines.push(<line key={`h${i}`} x1={0} y1={i * 78} x2={268} y2={i * 78} stroke="#2A343F" strokeWidth="0.5" />);
    gridLines.push(<line key={`v${i}`} x1={i * 44} y1={0} x2={i * 44} y2={470} stroke="#2A343F" strokeWidth="0.5" />);
  }

  return (
    <svg viewBox="0 0 268 470" style={{ width: '100%', height: '100%' }}>
      <rect width={268} height={470} fill="#0D1318" />
      {gridLines}

      {/* Candles */}
      {candles.map(([x, o, c, h, l], i) => {
        const bullish = c < o;
        const color = bullish ? '#26A69A' : '#EF5350';
        const bodyTop = Math.min(o, c);
        const bodyH = Math.max(Math.abs(c - o), 1);
        return (
          <g key={i}>
            <line x1={x + 3.5} y1={h} x2={x + 3.5} y2={l} stroke={color} strokeWidth="1" />
            <rect x={x} y={bodyTop} width={7} height={bodyH} fill={color} rx="0.5" />
          </g>
        );
      })}

      {/* Price labels */}
      {[1.09100,1.09000,1.08900,1.08800,1.08700,1.08600,1.08500,1.08400,1.08300,1.08200].map((p, i) => (
        <text key={i} x={226} y={38 + i * 43.5} fill="#77818B" fontSize="7" textAnchor="start">{p.toFixed(5)}</text>
      ))}

      {/* Time labels */}
      {[['09:00', 45], ['09:30', 117], ['12:30', 189]].map(([t, x]) => (
        <text key={t as string} x={x as number} y={459} fill="#77818B" fontSize="7" textAnchor="middle">{t}</text>
      ))}

      {/* BSL */}
      <text x={94} y={106} fill="#E6E8EB" fontSize="7" fontWeight="600">Buy-side Liquidity (BSL)</text>
      <line x1={70} y1={117} x2={117} y2={117} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2" />

      {/* Short Position red zone */}
      <rect x={142} y={146} width={70} height={103} fill="#EF5350" fillOpacity="0.15" />
      <line x1={142} y1={188} x2={212} y2={188} stroke="#EF5350" strokeWidth="0.8" />
      <rect x={148} y={152} width={58} height={22} rx="2" fill="#EF5350" fillOpacity="0.8" />
      <text x={177} y={166} fill="#E6E8EB" fontSize="7" textAnchor="middle" fontWeight="600">Short Position</text>

      {/* Green zone */}
      <rect x={142} y={249} width={70} height={78} fill="#26A69A" fillOpacity="0.15" />

      {/* FVG box */}
      <rect x={142} y={206} width={79} height={30} fill="#EBAFA6" fillOpacity="0.3" stroke="#EBAFA6" strokeWidth="0.6" rx="1" />
      <text x={181} y={218} fill="#EBAFA6" fontSize="6" textAnchor="middle" fontWeight="600">FVG</text>
      <text x={181} y={228} fill="#EBAFA6" fontSize="5" textAnchor="middle">(Fair Value Gap)</text>

      {/* Selection box on candle ~126-141 */}
      <rect x={125} y={202} width={24} height={70} fill="none" stroke="#E6E8EB" strokeWidth="1" rx="1" />
      <rect x={124} y={201} width={4} height={4} fill="#E6E8EB" />
      <rect x={144} y={201} width={4} height={4} fill="#E6E8EB" />
      <rect x={124} y={267} width={4} height={4} fill="#E6E8EB" />
      <rect x={144} y={267} width={4} height={4} fill="#E6E8EB" />

      {/* Liquidity Sweep */}
      <text x={83} y={231} fill="#EF5350" fontSize="6.5" fontWeight="600">Liquidity Sweep</text>
      <line x1={82} y1={223} x2={92} y2={202} stroke="#EF5350" strokeWidth="0.8" markerEnd="url(#esarr)" />

      {/* MSS */}
      <line x1={12} y1={255} x2={137} y2={255} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2" />
      <text x={76} y={255} fill="#E6E8EB" fontSize="6" textAnchor="middle" dy="-2">MSS</text>
      <text x={76} y={266} fill="#9FA8B3" fontSize="5" textAnchor="middle">(Market Structure Shift)</text>

      {/* Timecode badge */}
      <rect x={212} y={447} width={48} height={16} fill="#141C25" stroke="#2A343F" strokeWidth="0.5" rx="2" />
      <text x={236} y={458} fill="#9FA8B3" fontSize="6" textAnchor="middle" fontFamily="'JetBrains Mono', monospace">00:04.12</text>

      <defs>
        <marker id="esarr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#EF5350" strokeWidth="0.8" />
        </marker>
      </defs>
    </svg>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

export function ExportStudioView() {
  const [format, setFormat]       = useState('MP4 (H.264)');
  const [ratio, setRatio]         = useState('9:16');
  const [resolution, setRes]      = useState('1080p (Full HD)');
  const [fps, setFps]             = useState('30 FPS');
  const [quality, setQuality]     = useState(64);
  const [voiceover, setVoiceover] = useState(true);
  const [bgTrack, setBgTrack]     = useState(false);
  const [watermark, setWatermark] = useState(false);
  const [seekPct, setSeekPct]     = useState(34);
  const [renderPct, setRenderPct] = useState(42);
  const [rendering, setRendering] = useState(false);
  const rafRef = useRef<number | null>(null);

  const totalFrames = 360;
  const currentFrame = Math.round((seekPct / 100) * totalFrames);
  const renderFrames = Math.round((renderPct / 100) * totalFrames);

  const startRender = useCallback(() => {
    setRendering(true);
    setRenderPct(42);
    const step = () => {
      setRenderPct((p) => {
        if (p >= 100) { setRendering(false); return 100; }
        rafRef.current = requestAnimationFrame(step);
        return p + 0.3;
      });
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const stopRender = useCallback(() => {
    setRendering(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const dimMap: Record<string, string> = {
    '720p': '720 × 1280 px',
    '1080p (Full HD)': '1080 × 1920 px',
    '1440p (2K)': '1440 × 2560 px',
    '4K (Ultra HD)': '2160 × 3840 px',
  };

  const timeFromFrames = (f: number) => {
    const s = f / 30;
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toFixed(2).padStart(5, '0');
    return `${m}:${sec}`;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="es-root">
        {/* Project Bar */}
        <div className="es-projectbar">
          <div>
            <div className="es-pb-title">EUR/USD Liquidity Sweep &amp; MSS Breakdown</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
              <span className="es-pb-badge">1080x1920 • 9:16 Vertical</span>
              <span className="es-pb-draft">Draft saved</span>
            </div>
          </div>
          <div className="es-pb-center">
            <SkipForward size={15} strokeWidth={1.5} style={{ color: '#9FA8B3' }} />
            <div className="es-pb-timecode">
              <span>00:04.12</span>
              <span className="sep"> / </span>
              <span className="tot">00:12.00</span>
            </div>
            <span className="es-pb-fps">• FPS: 30 • 360 frames total</span>
          </div>
        </div>

        {/* Body */}
        <div className="es-body">
          {/* ── LEFT PANEL ── */}
          <div className="es-left">
            <div className="es-left-scroll">
              {/* Header */}
              <div className="es-config-header">
                <div className="es-config-title">Export Configuration</div>
                <div className="es-config-sub">EUR/USD Liquidity Sweep &amp; MSS Breakdown</div>
              </div>

              {/* Presets */}
              <div className="es-section">
                <div className="es-section-label">Export Presets</div>
                <div className="es-select">
                  <span style={{ fontSize: 12 }}>Standard HD (9:16 Vertical, 30 FPS)</span>
                  <ChevronDown size={12} strokeWidth={1.5} style={{ color: '#77818B' }} />
                </div>
              </div>

              {/* Formats */}
              <div className="es-section">
                <div className="es-section-label">Formats</div>
                <div className="es-radio-group">
                  {['MP4 (H.264)', 'GIF (Animated)', 'PNG Snapshot', 'PNG Sequence'].map((f) => (
                    <div key={f} className={`es-radio-pill${format === f ? ' active' : ''}`} onClick={() => setFormat(f)}>
                      <div className={`es-radio-dot${format === f ? ' active' : ''}`} />
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio */}
              <div className="es-section">
                <div className="es-section-label">Aspect Ratio</div>
                <div className="es-ratio-group">
                  {[
                    { type: '9:16', name: '9:16 Vertical', size: '1080×1920' },
                    { type: '16:9', name: '16:9 Widescreen', size: '1920×1080' },
                    { type: '1:1', name: '1:1 Square', size: '1080×1080' },
                    { type: '4:5', name: '4:5 Portrait', size: '1080×1350' },
                  ].map(({ type, name, size }) => (
                    <div key={type} className={`es-ratio-card${ratio === type ? ' active' : ''}`} onClick={() => setRatio(type)}>
                      <RatioIcon type={type} />
                      <div className="es-ratio-name">{name}</div>
                      <div className="es-ratio-size">{size}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resolution */}
              <div className="es-section">
                <div className="es-section-label">Resolution</div>
                <div className="es-btn-group">
                  {['720p', '1080p (Full HD)', '1440p (2K)', '4K (Ultra HD)'].map((r) => (
                    <div key={r} className={`es-btn-opt${resolution === r ? ' active' : ''}`} onClick={() => setRes(r)}>{r}</div>
                  ))}
                </div>
                <div className="es-muted-label">Dimensions: {dimMap[resolution]}</div>
              </div>

              {/* FPS */}
              <div className="es-section">
                <div className="es-section-label">Frame Rate (FPS)</div>
                <div className="es-btn-group">
                  {['24 FPS', '30 FPS', '50 FPS', '60 FPS'].map((f) => (
                    <div key={f} className={`es-btn-opt${fps === f ? ' active' : ''}`} onClick={() => setFps(f)}>{f}</div>
                  ))}
                </div>
              </div>

              <div className="es-divider" />

              {/* Video Settings */}
              <div className="es-section">
                <div className="es-section-title">Video Settings</div>
                <div className="es-inline" style={{ marginBottom: 8 }}>
                  <span className="es-inline-label">Quality:</span>
                  <div className="es-quality-select">
                    <span>High Quality (CRF 20)</span>
                    <ChevronDown size={11} strokeWidth={1.5} style={{ color: '#77818B' }} />
                  </div>
                  <input type="range" className="es-slider" min={0} max={100} value={quality}
                    onChange={(e) => setQuality(+e.target.value)}
                    style={{ background: `linear-gradient(to right, #2FB59C ${quality}%, #2A343F ${quality}%)` }}
                  />
                  <span className="es-inline-label">Bitrate:</span>
                  <input className="es-bitrate-input" type="text" defaultValue="12.5" />
                  <span className="es-bitrate-unit">Mbps</span>
                </div>
                <div className="es-codec-label">Codec: H.264 / AAC Audio</div>
              </div>

              <div className="es-divider" />

              {/* Audio Settings */}
              <div className="es-section">
                <div className="es-section-title">Audio Settings</div>
                <div className="es-checkbox-row" onClick={() => setVoiceover(v => !v)}>
                  <div className={`es-checkbox${voiceover ? ' checked' : ''}`}>
                    {voiceover && <svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" fill="none" /></svg>}
                  </div>
                  <span className="es-checkbox-label">Include Voiceover (MSS Explanation.wav)</span>
                </div>
                <div className="es-checkbox-row" onClick={() => setBgTrack(v => !v)}>
                  <div className={`es-checkbox${bgTrack ? ' checked' : ''}`}>
                    {bgTrack && <svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" fill="none" /></svg>}
                  </div>
                  <span className="es-checkbox-label">Background Track</span>
                </div>
                <div className="es-codec-label">Audio Bitrate: 320 kbps</div>
              </div>

              <div className="es-divider" />

              {/* Branding */}
              <div className="es-section">
                <div className="es-section-title">Branding &amp; Background</div>
                <div className="es-swatch-row">
                  <div className="es-swatch" style={{ background: '#0B0E14' }} />
                  <span className="es-swatch-label">Background: Dark Charcoal (#0B0E14)</span>
                </div>
                <div className="es-toggle-row" style={{ marginBottom: 8 }}>
                  <div className={`es-toggle${watermark ? ' on' : ''}`} onClick={() => setWatermark(v => !v)}>
                    <div className="es-toggle-knob" />
                  </div>
                  <span className="es-swatch-label">Watermark Toggle: {watermark ? 'On' : 'Off'}</span>
                </div>
                <div className="es-codec-label">Frame Range: All Frames (00:00 - 00:12.00)</div>
              </div>
            </div>

            {/* Footer */}
            <div className="es-left-footer">
              <button className="es-btn-render" onClick={rendering ? stopRender : startRender}>
                <Play size={15} strokeWidth={1.5} />
                Render Video (MP4)
              </button>
              <button className="es-btn-cancel" onClick={stopRender}>Cancel</button>
              <span className="es-file-size">~14.2 MB</span>
            </div>
          </div>

          {/* ── RIGHT PANEL ── */}
          <div className="es-right">
            <div className="es-preview-card">
              {/* Preview header */}
              <div className="es-preview-header">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="es-preview-title">Live Export Preview</span>
                  <span className="es-preview-frame-info">
                    Frame {currentFrame} / {totalFrames} ({timeFromFrames(currentFrame)}) • 9:16 Vertical Overlay Guide
                  </span>
                </div>
                <div className="es-preview-controls">
                  {[Play, Pause, Square].map((Icon, i) => (
                    <button key={i} className="es-transport-btn">
                      <Icon size={16} strokeWidth={1.5} />
                    </button>
                  ))}
                  <input
                    type="range" className="es-seek-slider"
                    min={0} max={100} value={seekPct}
                    onChange={(e) => setSeekPct(+e.target.value)}
                    style={{ background: `linear-gradient(to right, #2FB59C ${seekPct}%, #2A343F ${seekPct}%)` }}
                  />
                </div>
              </div>

              {/* Chart */}
              <div className="es-preview-chart-area">
                <div className="es-chart-frame">
                  <ExportChartSVG />
                </div>
              </div>
            </div>

            {/* Render status */}
            <div className="es-render-status">
              <div className="es-render-row">
                <span className="es-render-text">
                  Rendering: <strong>{Math.round(renderPct)}% complete ({renderFrames} / {totalFrames} frames)</strong>
                </span>
                <span className="es-render-est">
                  Estimated: {Math.round(18 * (1 - renderPct / 100))}s remaining • 20.5 fps rendering
                </span>
              </div>
              <div className="es-render-bar-track">
                <div className="es-render-bar-fill" style={{ width: `${renderPct}%` }} />
              </div>
            </div>

            {/* Footer */}
            <div className="es-preview-footer">
              <button className="es-pf-btn"><Maximize size={14} strokeWidth={1.5} />Preview Frame</button>
              <button className="es-pf-btn"><Download size={14} strokeWidth={1.5} />Download Snapshot (PNG)</button>
              <button className="es-pf-btn es-pf-right"><Folder size={14} strokeWidth={1.5} />Open Output Folder</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
