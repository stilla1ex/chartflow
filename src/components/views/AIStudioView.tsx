'use client';

import React, { useState, useEffect } from 'react';
import {
  Type, Image, Mic, ChevronDown, WandSparkles, AudioLines,
  Play, Pause, Volume2, Send, Download, RefreshCw, Pencil,
  History, ChartCandlestick, Video,
} from 'lucide-react';

// ── Waveform ─────────────────────────────────────────────────────────────────

function MiniWaveform({ w = 120, color = '#2FB59C' }: { w?: number; color?: string }) {
  const H = 16, MID = 8;
  const amps = [2,3,5,8,10,12,10,8,10,12,10,8,6,8,10,12,10,8,6,4,6,8,10,8,6,4,2,3,5,4,2];
  const step = w / (amps.length - 1);
  return (
    <svg width={w} height={H} style={{ display: 'block' }}>
      {amps.map((a, i) => (
        <line key={i} x1={i*step} y1={MID-a} x2={i*step} y2={MID+a}
          stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      ))}
    </svg>
  );
}

// ── Scaled chart SVG ──────────────────────────────────────────────────────────

function AIChartSVG() {
  // Original Export Studio candles transformed: x' = 4+(x-5)*0.765, y' = 85+(y-117)*0.77
  const src: [number,number,number,number,number][] = [
    [5,247,242,234,256],[13,242,218,208,251],[21,218,241,213,247],[29,241,230,223,250],
    [37,231,203,198,237],[45,203,181,173,211],[53,181,159,141,187],[61,159,140,133,168],
    [69,140,151,117,157],[77,151,169,141,183],[85,168,161,144,181],[93,162,187,152,197],
    [101,187,167,161,200],[109,168,143,138,179],[117,143,164,117,171],[126,163,199,157,202],
    [133,203,235,188,245],[141,233,250,232,270],
  ];
  const tx = (x: number) => 4 + (x - 5) * 0.765;
  const ty = (y: number) => 85 + (y - 117) * 0.77;

  const grid: React.ReactNode[] = [];
  for (let i = 1; i < 6; i++) grid.push(<line key={`h${i}`} x1={0} y1={i*58} x2={204} y2={i*58} stroke="#1E2630" strokeWidth="0.5"/>);
  for (let i = 1; i < 5; i++) grid.push(<line key={`v${i}`} x1={i*42} y1={0} x2={i*42} y2={351} stroke="#1E2630" strokeWidth="0.5"/>);

  return (
    <svg viewBox="0 0 204 351" style={{ width:'100%', height:'100%', display:'block' }}>
      <rect width={204} height={351} fill="#0D1318"/>
      {grid}

      {/* Candles */}
      {src.map(([x,o,c,h,l], i) => {
        const cx=tx(x), co=ty(o), cc=ty(c), ch=ty(h), cl=ty(l);
        const bull=cc<co; const col=bull?'#26A69A':'#EF5350';
        const bTop=Math.min(co,cc); const bH=Math.max(Math.abs(cc-co),1);
        return <g key={i}><line x1={cx+2.5} y1={ch} x2={cx+2.5} y2={cl} stroke={col} strokeWidth="0.8"/><rect x={cx} y={bTop} width={5} height={bH} fill={col} rx="0.3"/></g>;
      })}

      {/* Badge */}
      <rect x={3} y={3} width={62} height={11} fill="#141C25" stroke="#2A343F" strokeWidth="0.5" rx="2"/>
      <text x={34} y={10.5} textAnchor="middle" fill="#77818B" fontSize="5" fontFamily="'JetBrains Mono',monospace">1080 × 1920 (9:16)</text>

      {/* Price labels */}
      {[1.09100,1.09000,1.08900,1.08800,1.08700,1.08600,1.08500,1.08400,1.08300,1.08200,1.08100].map((p,i)=>(
        <text key={i} x={184} y={29+i*29} fill="#77818B" fontSize="5" textAnchor="start" fontFamily="'JetBrains Mono',monospace">{p.toFixed(5)}</text>
      ))}

      {/* Times */}
      <text x={35} y={343} fill="#77818B" fontSize="5" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">09:00</text>
      <text x={90} y={343} fill="#77818B" fontSize="5" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">09:30</text>
      <text x={144} y={343} fill="#77818B" fontSize="5" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">12:30</text>

      {/* EQH / BSL */}
      <text x={72} y={76} fill="#E6E8EB" fontSize="5" textAnchor="middle" fontWeight="600">EQH / Buy-side Liquidity</text>
      <line x1={53} y1={85} x2={89} y2={85} stroke="#E6E8EB" strokeWidth="0.7" strokeDasharray="2 1.5"/>

      {/* Red zone + green zone */}
      <rect x={108} y={128} width={53} height={56} fill="#EF5350" fillOpacity="0.15"/>
      <rect x={108} y={184} width={53} height={50} fill="#26A69A" fillOpacity="0.15"/>

      {/* Bearish FVG */}
      <rect x={109} y={152} width={59} height={23} fill="#EBAFA6" fillOpacity="0.3" stroke="#EBAFA6" strokeWidth="0.5" rx="1"/>
      <text x={138} y={161} fill="#EBAFA6" fontSize="5" textAnchor="middle" fontWeight="600">Bearish FVG</text>
      <text x={138} y={169} fill="#EBAFA6" fontSize="4.5" textAnchor="middle">(Fair Value Gap)</text>

      {/* Selection box */}
      <rect x={95} y={149} width={18} height={54} fill="none" stroke="#E6E8EB" strokeWidth="0.8" rx="1"/>
      <rect x={94} y={148} width={3} height={3} fill="#E6E8EB"/>
      <rect x={110} y={148} width={3} height={3} fill="#E6E8EB"/>
      <rect x={94} y={200} width={3} height={3} fill="#E6E8EB"/>
      <rect x={110} y={200} width={3} height={3} fill="#E6E8EB"/>

      {/* Liquidity Sweep */}
      <text x={137} y={99} fill="#EF5350" fontSize="5" fontWeight="600" textAnchor="middle">Liquidity Sweep</text>
      <text x={137} y={106} fill="#EF5350" fontSize="4.5" textAnchor="middle">(1.09020)</text>
      <line x1={116} y1={106} x2={102} y2={122} stroke="#EF5350" strokeWidth="0.7" markerEnd="url(#aiarr)"/>

      {/* MSS */}
      <line x1={9} y1={189} x2={104} y2={189} stroke="#E6E8EB" strokeWidth="0.7" strokeDasharray="2 1.5"/>
      <text x={58} y={188} fill="#E6E8EB" fontSize="5" textAnchor="middle" dy="-1">MSS</text>
      <text x={58} y={197} fill="#9FA8B3" fontSize="4" textAnchor="middle">(Market Structure Shift)</text>

      {/* Timecode badge */}
      <rect x={68} y={319} width={68} height={12} fill="#141C25" stroke="#2A343F" strokeWidth="0.5" rx="2"/>
      <text x={102} y={326} textAnchor="middle" fill="#9FA8B3" fontSize="4.5" fontFamily="'JetBrains Mono',monospace">00:04.12 / 00:12.00</text>

      <defs>
        <marker id="aiarr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#EF5350" strokeWidth="0.8"/>
        </marker>
      </defs>
    </svg>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const css = `
  .ai-root { display:flex; flex-direction:column; flex:1; overflow:hidden; background:#0D101A; font-family:'Inter',system-ui,sans-serif; }

  .ai-page-header {
    padding:16px 24px 14px; border-bottom:1px solid #2A343F;
    display:flex; align-items:flex-start; gap:24px; flex-shrink:0;
  }
  .ai-ph-title { font-size:19px; font-weight:600; color:#E6E8EB; }
  .ai-ph-sub   { font-size:14px; color:#77818B; margin-top:3px; }

  .ai-ph-templates { display:flex; flex-direction:column; gap:6px; }
  .ai-ph-templates-label { font-size:13px; color:#9FA8B3; }
  .ai-chips { display:flex; gap:8px; flex-wrap:nowrap; }
  .ai-chip {
    height:26px; padding:0 10px; border-radius:5px;
    background:#1A222D; border:1px solid #2A343F;
    color:#9FA8B3; font-size:12px; cursor:pointer; white-space:nowrap;
    transition:all 150ms;
  }
  .ai-chip:hover { background:#27303D; color:#E6E8EB; }
  .ai-chip.active { background:#27303D; color:#E6E8EB; border-color:#3A444F; }

  .ai-ph-right { margin-left:auto; display:flex; align-items:center; gap:10px; flex-shrink:0; }
  .ai-engine-badge {
    height:34px; padding:0 12px; border-radius:6px;
    background:#12332B; color:#4FD1A5;
    font-size:12px; font-weight:500;
    display:flex; align-items:center; gap:7px; border:none; white-space:nowrap;
  }
  .ai-btn-outlined {
    display:flex; align-items:center; gap:7px;
    height:34px; padding:0 14px;
    background:transparent; color:#E6E8EB; font-size:13px; font-weight:500;
    border:1px solid #2A343F; border-radius:6px; cursor:pointer; white-space:nowrap;
  }
  .ai-btn-outlined:hover { background:#1A222D; }

  /* Body */
  .ai-body { display:flex; flex:1; overflow:hidden; }

  /* Left column */
  .ai-left {
    width:600px; flex-shrink:0; border-right:1px solid #2A343F;
    overflow-y:auto; padding:16px;
    display:flex; flex-direction:column; gap:12px;
  }
  .ai-left::-webkit-scrollbar { width:4px; }
  .ai-left::-webkit-scrollbar-thumb { background:#2A343F; border-radius:2px; }

  .ai-card {
    background:#141C25; border:1px solid #2A343F; border-radius:8px; padding:16px;
  }
  .ai-card-title { font-size:15px; font-weight:600; color:#E6E8EB; margin-bottom:14px; }

  /* Input tabs */
  .ai-input-tabs {
    display:flex; border:1px solid #2A343F; border-radius:6px; overflow:hidden; margin-bottom:14px;
  }
  .ai-input-tab {
    flex:1; height:34px; display:flex; align-items:center; justify-content:center;
    gap:7px; font-size:13px; font-weight:500; color:#9FA8B3;
    background:#1A222D; border:none; cursor:pointer; transition:all 150ms;
  }
  .ai-input-tab + .ai-input-tab { border-left:1px solid #2A343F; }
  .ai-input-tab.active { background:#27303D; color:#E6E8EB; }

  .ai-label { font-size:13px; font-weight:500; color:#E6E8EB; margin-bottom:6px; }
  .ai-label-muted { font-size:11px; color:#77818B; margin-bottom:6px; }

  .ai-textarea {
    width:100%; height:96px; background:#1A222D; border:1px solid #2A343F; border-radius:5px;
    color:#E6E8EB; font-size:12px; padding:10px; resize:none; outline:none;
    font-family:'Inter',system-ui,sans-serif; line-height:1.5;
  }
  .ai-textarea:focus { border-color:#3A444F; }

  .ai-select {
    width:100%; height:34px; background:#1A222D; border:1px solid #2A343F; border-radius:5px;
    color:#E6E8EB; font-size:13px; padding:0 10px;
    display:flex; align-items:center; justify-content:space-between; cursor:pointer;
  }

  .ai-checkbox-row { display:flex; align-items:center; gap:8px; cursor:pointer; margin-top:10px; }
  .ai-checkbox {
    width:16px; height:16px; border-radius:3px; background:#18A57A; border:none;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .ai-checkbox-label { font-size:13px; color:#9FA8B3; }

  .ai-btn-generate {
    width:100%; height:34px; display:flex; align-items:center; justify-content:center;
    gap:8px; background:#18A57A; color:#fff; font-size:13px; font-weight:600;
    border:none; border-radius:6px; cursor:pointer; margin-top:14px;
    transition:filter 150ms;
  }
  .ai-btn-generate:hover { filter:brightness(1.1); }
  .ai-btn-generate.loading { opacity:0.7; cursor:wait; }

  /* Scene breakdown */
  .ai-scene { margin-bottom:10px; }
  .ai-scene-time { font-size:11px; color:#77818B; margin-bottom:2px; }
  .ai-scene-text { font-size:13px; color:#E6E8EB; line-height:1.4; }

  .ai-audio-box {
    display:flex; align-items:center; gap:10px;
    background:#1A222D; border:1px solid #2A343F; border-radius:6px;
    padding:10px 12px; margin-top:12px;
  }
  .ai-audio-text { font-size:12px; color:#9FA8B3; flex:1; line-height:1.4; }

  /* Right card */
  .ai-right {
    flex:1; display:flex; flex-direction:column; overflow:hidden;
    margin:12px; border:1px solid #2A343F; border-radius:8px; background:#141C25;
  }

  .ai-right-header {
    padding:0 20px; height:56px; border-bottom:1px solid #2A343F;
    display:flex; align-items:center; gap:12px; flex-shrink:0;
  }
  .ai-right-title { font-size:16px; font-weight:600; color:#E6E8EB; flex:1; }
  .ai-gen-badge {
    height:26px; padding:0 10px; border-radius:5px;
    background:#12332B; color:#4FD1A5; font-size:12px; font-weight:500;
    display:flex; align-items:center;
  }
  .ai-btn-edit {
    display:flex; align-items:center; gap:7px; height:30px; padding:0 12px;
    background:transparent; color:#E6E8EB; font-size:12px; font-weight:500;
    border:1px solid #2A343F; border-radius:5px; cursor:pointer; white-space:nowrap;
  }
  .ai-btn-edit:hover { background:#1A222D; }

  .ai-right-body { flex:1; display:flex; overflow:hidden; }

  .ai-chart-area {
    flex:1; display:flex; align-items:center; justify-content:center; overflow:hidden;
  }
  .ai-chart-frame {
    width:291px; height:501px; border:1px solid #2A343F; border-radius:4px;
    background:#0D1318; overflow:hidden; flex-shrink:0;
  }

  /* Player */
  .ai-player {
    padding:0 20px; height:42px; border-top:1px solid #2A343F;
    display:flex; align-items:center; gap:10px; flex-shrink:0;
  }
  .ai-transport-btn {
    background:transparent; border:none; cursor:pointer;
    color:#9FA8B3; display:flex; align-items:center; padding:0;
    transition:color 150ms;
  }
  .ai-transport-btn:hover { color:#E6E8EB; }
  .ai-seek {
    flex:1; height:4px; appearance:none; -webkit-appearance:none;
    border-radius:2px; outline:none; cursor:pointer;
  }
  .ai-seek::-webkit-slider-thumb {
    appearance:none; width:12px; height:12px; border-radius:50%; background:#C3CAD3; cursor:pointer;
  }
  .ai-loop-btn {
    display:flex; align-items:center; gap:5px; height:26px; padding:0 10px;
    background:#1A222D; border:1px solid #2A343F; border-radius:4px;
    color:#9FA8B3; font-size:12px; cursor:pointer; white-space:nowrap;
  }
  .ai-frame-info { font-size:11px; color:#77818B; white-space:nowrap; font-family:'JetBrains Mono',monospace; }

  /* Scene tracks */
  .ai-tracks {
    padding:10px 20px 0; border-top:1px solid #2A343F; flex-shrink:0;
  }
  .ai-tracks-title { font-size:12px; font-weight:600; color:#9FA8B3; margin-bottom:6px; }
  .ai-track-row {
    display:flex; align-items:center; gap:10px;
    height:28px; border-top:1px solid #2A343F; padding:0 0;
  }
  .ai-track-row:first-child { border-top:none; }
  .ai-track-label {
    display:flex; align-items:center; gap:6px;
    width:160px; flex-shrink:0; font-size:12px; color:#9FA8B3;
  }
  .ai-track-content { flex:1; font-size:12px; color:#E6E8EB; display:flex; align-items:center; gap:10px; }

  /* Footer */
  .ai-footer {
    padding:10px 20px; border-top:1px solid #2A343F;
    display:flex; align-items:center; gap:10px; flex-shrink:0;
  }
  .ai-btn-send {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 16px;
    background:#18A57A; color:#fff; font-size:13px; font-weight:600;
    border:none; border-radius:6px; cursor:pointer; white-space:nowrap;
  }
  .ai-btn-send:hover { filter:brightness(1.1); }
  .ai-btn-footer {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 14px;
    background:transparent; color:#E6E8EB; font-size:13px; font-weight:500;
    border:1px solid #2A343F; border-radius:6px; cursor:pointer; white-space:nowrap;
  }
  .ai-btn-footer:hover { background:#1A222D; }
  .ai-footer-right { margin-left:auto; display:flex; gap:10px; }
`;

const PROMPT_TEMPLATES: Record<string, string> = {
  'SMC Breakdown': 'Generate a 12-second vertical 9:16 video on EUR/USD showing the London session opening liquidity sweep. Form equal highs at 1.08900, sweep the highs with an aggressive 15-pip stop hunt wick, displace hard bearish through 1.08650 creating an MSS, leave a distinct Bearish FVG, and show a short entry on the retest with stop above the sweep high and 1:3 RR.',
  'Liquidity Grab': 'Generate a 10-second 9:16 video on GBP/USD showing a sell-side liquidity grab. Equal lows at 1.26500 swept aggressively, then price displaces upward through the last swing high with a bullish FVG forming.',
  'News Event Reaction': 'Create a 15-second 9:16 animation showing NFP news reaction on XAUUSD. Price spikes down through key structure, sweeps liquidity, reverses sharply creating a displacement and breaker block.',
  'Multi-Timeframe Analysis': 'Build a 20-second 9:16 animation showing multi-timeframe analysis on EUR/USD. 4H shows bullish BOS, 1H shows pullback into OB, 15M shows sweep + MSS entry with FVG fill.',
};

const SCENES = [
  { time:'0:00 - 0:03s', text:'Price consolidates at Asia range highs, forming equal highs (EQH / Buy-side Liquidity).' },
  { time:'0:03 - 0:05s', text:'London open spikes upward, sweeping buy-side liquidity above 1.08900.' },
  { time:'0:05 - 0:07s', text:'Aggressive bearish displacement breaks swing low, confirming Market Structure Shift (MSS).' },
  { time:'0:07 - 0:10s', text:'Price retraces into the newly formed Bearish FVG, triggering short entry setup.' },
  { time:'0:10 - 0:12s', text:'Displacement continues downward toward Sell-side Liquidity target.' },
];

const TRACKS = [
  { Icon: AudioLines,       label:'Audio / Voiceover',  content:'AI Voiceover — Generated', waveform: true },
  { Icon: ChartCandlestick, label:'Candle Sequence',    content:'32 Candles (Generated OHLC)', waveform: false },
  { Icon: Pencil,           label:'Annotations',        content:'BSL, Sweep, MSS, FVG', waveform: false },
  { Icon: Video,            label:'Camera',             content:'Pan & Focus on Sweep → FVG', waveform: false },
];

interface AIStudioViewProps {
  onOpenEditor?: (projectId: string) => void;
  onOpenExport?: () => void;
}

export function AIStudioView({ onOpenEditor, onOpenExport }: AIStudioViewProps) {
  const [inputTab, setInputTab] = useState('text');
  const [activeChip, setActiveChip] = useState('SMC Breakdown');
  const [prompt, setPrompt] = useState(PROMPT_TEMPLATES['SMC Breakdown']);
  const [voiceover, setVoiceover] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(true); // start in generated state
  const [seekPct, setSeekPct] = useState(34);

  const handleChip = (chip: string) => {
    setActiveChip(chip);
    setPrompt(PROMPT_TEMPLATES[chip] || '');
  };

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2000);
  };
  
  const handleEditInTimeline = () => {
    // TODO: Create project from AI-generated content
    console.warn('Edit in timeline not yet implemented');
  };
  
  const handleSendToEditor = () => {
    // TODO: Create project from AI-generated content and open editor
    console.warn('Send to editor not yet implemented');
  };

  return (
    <>
      <style>{css}</style>
      <div className="ai-root">
        {/* Page header */}
        <div className="ai-page-header">
          <div>
            <div className="ai-ph-title">AI Studio &amp; Script-to-Animation</div>
            <div className="ai-ph-sub">Generate editable trading chart animations from text scripts, screenshots, or voiceovers</div>
          </div>

          <div className="ai-ph-templates">
            <div className="ai-ph-templates-label">Prompt Templates:</div>
            <div className="ai-chips">
              {Object.keys(PROMPT_TEMPLATES).map(chip => (
                <button key={chip} className={`ai-chip${activeChip === chip ? ' active' : ''}`}
                  onClick={() => handleChip(chip)}>{chip}</button>
              ))}
            </div>
          </div>

          <div className="ai-ph-right">
            <div className="ai-engine-badge">
              <WandSparkles size={13} strokeWidth={1.5}/>
              AI Engine: ChartFlow-v2.4
            </div>
            <button className="ai-btn-outlined">
              <History size={14} strokeWidth={1.5}/>
              View Prompt History
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="ai-body">
          {/* Left */}
          <div className="ai-left">
            {/* Card 1 */}
            <div className="ai-card">
              <div className="ai-card-title">AI Generation Controls</div>

              <div className="ai-input-tabs">
                {[
                  { id:'text', label:'Text Prompt to Chart',    Icon: Type },
                  { id:'image', label:'Chart Screenshot Upload', Icon: Image },
                  { id:'voice', label:'Voiceover Sync',          Icon: Mic },
                ].map(({ id, label, Icon }) => (
                  <button key={id} className={`ai-input-tab${inputTab === id ? ' active' : ''}`}
                    onClick={() => setInputTab(id)}>
                    <Icon size={13} strokeWidth={1.5}/>{label}
                  </button>
                ))}
              </div>

              <div className="ai-label">Prompt Input</div>
              <textarea className="ai-textarea" value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="Describe your trading animation..." />

              <div className="ai-label" style={{ marginTop:12 }}>Style &amp; Context</div>
              <div className="ai-select">
                <span style={{ fontSize:13, color:'#E6E8EB' }}>Smart Money Concepts (SMC) • Forex</span>
                <ChevronDown size={13} strokeWidth={1.5} style={{ color:'#77818B', flexShrink:0 }}/>
              </div>

              <div className="ai-label" style={{ marginTop:12 }}>Voiceover Sync</div>
              <div className="ai-checkbox-row" onClick={() => setVoiceover(v => !v)}>
                <div className="ai-checkbox">
                  {voiceover && <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6l3 3L10 3" stroke="#fff" strokeWidth="1.5" fill="none"/></svg>}
                </div>
                <span className="ai-checkbox-label">Generate narration script &amp; synthetic voiceover</span>
              </div>

              <button
                className={`ai-btn-generate${generating ? ' loading' : ''}`}
                onClick={handleGenerate}
                disabled={generating}
              >
                <WandSparkles size={15} strokeWidth={1.5}/>
                {generating ? 'Generating...' : 'Generate Animation Sequence'}
              </button>
            </div>

            {/* Card 2 */}
            {generated && (
              <div className="ai-card">
                <div className="ai-card-title">Generated Script &amp; Scene Breakdown</div>
                {SCENES.map((scene, i) => (
                  <div key={i} className="ai-scene">
                    <div className="ai-scene-time">Scene {i+1}: {scene.time}</div>
                    <div className="ai-scene-text">{scene.text}</div>
                  </div>
                ))}
                <div className="ai-audio-box">
                  <AudioLines size={16} strokeWidth={1.5} style={{ color:'#2FB59C', flexShrink:0 }}/>
                  <div className="ai-audio-text">
                    "Notice how price sweeps the equal highs before the aggressive displacement down..."
                  </div>
                  <MiniWaveform w={80} />
                </div>
              </div>
            )}
          </div>

          {/* Right card */}
          {generated && (
            <div className="ai-right">
              {/* Header */}
              <div className="ai-right-header">
                <div className="ai-right-title">Generated Preview — EUR/USD London Session Sweep</div>
                <div className="ai-gen-badge">Generated • 100% Editable</div>
                <button className="ai-btn-edit" onClick={handleEditInTimeline}>
                  <Pencil size={13} strokeWidth={1.5}/>Edit in Main Timeline
                </button>
              </div>

              {/* Chart */}
              <div className="ai-right-body">
                <div className="ai-chart-area">
                  <div className="ai-chart-frame">
                    <AIChartSVG />
                  </div>
                </div>
              </div>

              {/* Player */}
              <div className="ai-player">
                <button className="ai-transport-btn"><Play size={15} strokeWidth={1.5}/></button>
                <button className="ai-transport-btn"><Pause size={15} strokeWidth={1.5}/></button>
                <button className="ai-transport-btn"><Volume2 size={14} strokeWidth={1.5}/></button>
                <input type="range" className="ai-seek" min={0} max={100} value={seekPct}
                  style={{ background:`linear-gradient(to right,#2FB59C ${seekPct}%,#2A343F ${seekPct}%)` }}
                  onChange={e => setSeekPct(+e.target.value)} />
                <button className="ai-loop-btn">Loop</button>
                <span className="ai-frame-info">Frame: 124 / 360</span>
                <span className="ai-frame-info">30 FPS</span>
              </div>

              {/* Scene tracks */}
              <div className="ai-tracks">
                <div className="ai-tracks-title">Generated Scene Tracks</div>
                {TRACKS.map(({ Icon, label, content, waveform }) => (
                  <div key={label} className="ai-track-row">
                    <div className="ai-track-label">
                      <Icon size={13} strokeWidth={1.5} style={{ color:'#9FA8B3', flexShrink:0 }}/>
                      {label}
                    </div>
                    <div className="ai-track-content">
                      <span>{content}</span>
                      {waveform && <MiniWaveform w={200} />}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="ai-footer">
                <button className="ai-btn-send" onClick={handleSendToEditor}>
                  <Send size={14} strokeWidth={1.5}/>Send to Main Editor Timeline
                </button>
                <div className="ai-footer-right">
                  <button className="ai-btn-footer" onClick={onOpenExport}>
                    <Download size={14} strokeWidth={1.5}/>Export directly to MP4
                  </button>
                  <button className="ai-btn-footer" onClick={handleGenerate}>
                    <RefreshCw size={14} strokeWidth={1.5}/>Discard / Regenerate
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
