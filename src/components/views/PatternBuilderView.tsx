'use client';

import React, { useState } from 'react';
import {
  ChevronDown, ChevronRight, Play, Download, Plus, MoreHorizontal,
  ChevronsRight, ArrowRight, Search, ChevronDown as CD,
} from 'lucide-react';

// ── Shared chart SVG (reused from Export Studio) ──────────────────────────────

function PatternChartSVG({ activeStage }: { activeStage: number }) {
  const candles: [number,number,number,number,number][] = [
    [5,247,242,234,256],[13,242,218,208,251],[21,218,241,213,247],[29,241,230,223,250],
    [37,231,203,198,237],[45,203,181,173,211],[53,181,159,141,187],[61,159,140,133,168],
    [69,140,151,117,157],[77,151,169,141,183],[85,168,161,144,181],[93,162,187,152,197],
    [101,187,167,161,200],[109,168,143,138,179],[117,143,164,117,171],[126,163,199,157,202],
    [133,203,235,188,245],[141,233,250,232,270],
  ];
  const grid: React.ReactNode[] = [];
  for (let i=1;i<6;i++) grid.push(<line key={`h${i}`} x1={0} y1={i*78} x2={268} y2={i*78} stroke="#2A343F" strokeWidth="0.5"/>);
  for (let i=1;i<5;i++) grid.push(<line key={`v${i}`} x1={i*55} y1={0} x2={i*55} y2={470} stroke="#2A343F" strokeWidth="0.5"/>);

  return (
    <svg viewBox="0 0 268 470" style={{width:'100%',height:'100%',display:'block'}}>
      <rect width={268} height={470} fill="#0D1318"/>
      {grid}
      {/* Candles */}
      {candles.map(([x,o,c,h,l],i)=>{
        const bull=c<o; const col=bull?'#26A69A':'#EF5350';
        const bTop=Math.min(o,c); const bH=Math.max(Math.abs(c-o),1);
        return <g key={i}><line x1={x+3.5} y1={h} x2={x+3.5} y2={l} stroke={col} strokeWidth="1"/><rect x={x} y={bTop} width={7} height={bH} fill={col} rx="0.5"/></g>;
      })}
      {/* Price labels */}
      {[1.09100,1.09000,1.08900,1.08800,1.08700,1.08600,1.08500,1.08400,1.08300,1.08200].map((p,i)=>(
        <text key={i} x={226} y={38+i*43.5} fill="#77818B" fontSize="7" textAnchor="start" fontFamily="'JetBrains Mono',monospace">{p.toFixed(5)}</text>
      ))}
      {/* Times */}
      {[['09:00',45],['09:30',117],['12:30',189]].map(([t,x])=>(<text key={t as string} x={x as number} y={459} fill="#77818B" fontSize="7" textAnchor="middle" fontFamily="'JetBrains Mono',monospace">{t as string}</text>))}
      {/* Badge */}
      <rect x={5} y={4} width={80} height={14} fill="#141C25" stroke="#2A343F" strokeWidth="0.6" rx="2"/>
      <text x={45} y={13.5} textAnchor="middle" fill="#77818B" fontSize="6.5" fontFamily="'JetBrains Mono',monospace">1080 × 1920 (9:16)</text>
      {/* BSL */}
      <text x={94} y={106} fill="#E6E8EB" fontSize="7" fontWeight="600">Buy-side Liquidity (BSL)</text>
      <line x1={70} y1={117} x2={117} y2={117} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2"/>
      {/* Red zone — Bearish Order Block */}
      <rect x={142} y={146} width={70} height={103} fill="#EF5350" fillOpacity="0.15"/>
      <line x1={142} y1={188} x2={212} y2={188} stroke="#EF5350" strokeWidth="0.8"/>
      <rect x={144} y={152} width={66} height={22} rx="2" fill="#EF5350" fillOpacity="0.85"/>
      <text x={177} y={166} fill="#fff" fontSize="6.5" textAnchor="middle" fontWeight="600">Bearish Order Block</text>
      {/* Green zone */}
      <rect x={142} y={249} width={70} height={78} fill="#26A69A" fillOpacity="0.15"/>
      {/* FVG */}
      <rect x={142} y={206} width={79} height={30} fill="#EBAFA6" fillOpacity="0.3" stroke="#EBAFA6" strokeWidth="0.6" rx="1"/>
      <text x={181} y={218} fill="#EBAFA6" fontSize="6" textAnchor="middle" fontWeight="600">FVG</text>
      <text x={181} y={228} fill="#EBAFA6" fontSize="5" textAnchor="middle">(Fair Value Gap)</text>
      {/* Selection box */}
      <rect x={125} y={202} width={24} height={70} fill="none" stroke="#E6E8EB" strokeWidth="1" rx="1"/>
      <rect x={124} y={201} width={4} height={4} fill="#E6E8EB"/>
      <rect x={144} y={201} width={4} height={4} fill="#E6E8EB"/>
      <rect x={124} y={267} width={4} height={4} fill="#E6E8EB"/>
      <rect x={144} y={267} width={4} height={4} fill="#E6E8EB"/>
      {/* Liquidity Sweep */}
      <text x={83} y={231} fill="#EF5350" fontSize="6.5" fontWeight="600">Liquidity Sweep</text>
      <line x1={82} y1={223} x2={92} y2={202} stroke="#EF5350" strokeWidth="0.8" markerEnd="url(#pbarr)"/>
      {/* MSS */}
      <line x1={12} y1={255} x2={137} y2={255} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="3 2"/>
      <text x={76} y={254} fill="#E6E8EB" fontSize="6" textAnchor="middle" dy="-1">MSS</text>
      <text x={76} y={266} fill="#9FA8B3" fontSize="4.5" textAnchor="middle">(Market Structure Shift)</text>
      {/* Entry Zone */}
      <line x1={169} y1={279} x2={155} y2={261} stroke="#E6E8EB" strokeWidth="0.8" markerEnd="url(#pbarr)"/>
      <text x={190} y={286} fill="#E6E8EB" fontSize="6" textAnchor="start">Entry Zone</text>
      <defs>
        <marker id="pbarr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="currentColor" strokeWidth="0.8"/>
        </marker>
      </defs>
    </svg>
  );
}

// ── Tree data ─────────────────────────────────────────────────────────────────

const TREE = [
  { group: 'Market Structure', items: ['Break of Structure (BOS)','Market Structure Shift (MSS)','Change of Character (CHOCH)','Swing High / Low Formation','Trend Phase (Expansion / Retracement)'] },
  { group: 'Liquidity Concepts', items: ['Liquidity Sweep (BSL / SSL)','Equal Highs (EOH) Grab','Equal Lows (EQL) Grab','Inducement / Trap','Trendline Liquidity (TLL)'] },
  { group: 'Imbalances & Zones', items: ['Fair Value Gap (FVG)','Order Block (OB)','Breaker Block','Mitigation Block','Volume Imbalance'] },
  { group: 'Advanced Setups', items: ['Silver Bullet Setup','Judas Swing','Turtle Soup','2022 Model Execution','London Open Raid'] },
];

const STAGES = [
  { id:1, label:'Stage 1: Equal Highs' },
  { id:2, label:'Stage 2: Sweep' },
  { id:3, label:'Stage 3: MSS' },
  { id:4, label:'Stage 4: FVG Entry' },
];

interface StageCard {
  num: number;
  title: string;
  time: string;
  anim: string;
}

const INITIAL_STAGE_CARDS: StageCard[] = [
  { num:1, title:'Form Equal Highs (Candles 1-8)', time:'00:00 - 00:02.5s', anim:'Sequential Reveal' },
  { num:2, title:'Liquidity Grab (Sweep Candle)',   time:'00:02.5 - 00:03.8s', anim:'Wick Expansion' },
  { num:3, title:'Bearish Displacement & MSS',      time:'00:03.8 - 00:05.2s', anim:'Body Growth & Line Draw' },
  { num:4, title:'FVG Formation & Highlight',       time:'00:05.2 - 00:06.8s', anim:'Fade & Box Expand' },
  { num:5, title:'Trade Entry / Retest',            time:'00:06.8 - 00:09.0s', anim:'Short Position Fade' },
];

// ── Styles ────────────────────────────────────────────────────────────────────

const css = `
  .pb-root { display:flex; flex:1; overflow:hidden; background:#0D101A; font-family:'Inter',system-ui,sans-serif; }

  /* ── Page header ── */
  .pb-page-header {
    padding:18px 24px 14px;
    border-bottom:1px solid #2A343F;
    display:flex; align-items:center; gap:16px; flex-shrink:0;
    background:#0D101A;
  }
  .pb-page-title { font-size:19px; font-weight:600; color:#E6E8EB; }
  .pb-page-sub { font-size:14px; color:#77818B; margin-top:3px; }
  .pb-search {
    width:375px; height:38px; background:#1A222D; border:1px solid #2A343F;
    border-radius:6px; display:flex; align-items:center; gap:8px; padding:0 12px; flex-shrink:0;
  }
  .pb-search input { background:transparent; border:none; color:#E6E8EB; font-size:13px; outline:none; flex:1; }
  .pb-search input::placeholder { color:#77818B; }
  .pb-header-right { margin-left:auto; display:flex; align-items:center; gap:10px; }
  .pb-btn-green {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 14px;
    background:#18A57A; color:#fff; font-size:13px; font-weight:600;
    border:none; border-radius:6px; cursor:pointer; white-space:nowrap;
  }
  .pb-btn-outlined {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 14px;
    background:transparent; color:#E6E8EB; font-size:13px; font-weight:500;
    border:1px solid #2A343F; border-radius:6px; cursor:pointer; white-space:nowrap;
  }
  .pb-btn-outlined:hover { background:#1A222D; }
  .pb-select {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 12px;
    background:#1A222D; border:1px solid #2A343F; border-radius:6px;
    color:#E6E8EB; font-size:13px; cursor:pointer; white-space:nowrap;
  }

  /* ── Body: 3 columns ── */
  .pb-body { display:flex; flex:1; overflow:hidden; }

  /* ── Left panel ── */
  .pb-left {
    width:384px; flex-shrink:0; background:#121A23;
    border-right:1px solid #2A343F; display:flex; flex-direction:column; overflow:hidden;
  }
  .pb-left-header {
    height:63px; border-bottom:1px solid #2A343F; padding:0 20px;
    display:flex; align-items:center; font-size:16px; font-weight:600; color:#E6E8EB; flex-shrink:0;
  }
  .pb-tree { flex:1; overflow-y:auto; padding:12px 0; }
  .pb-tree::-webkit-scrollbar { width:4px; }
  .pb-tree::-webkit-scrollbar-thumb { background:#2A343F; border-radius:2px; }

  .pb-group-header {
    display:flex; align-items:center; gap:8px; padding:8px 16px 6px;
    font-size:14px; font-weight:600; color:#E6E8EB; cursor:pointer;
    transition:background 150ms;
  }
  .pb-group-header:hover { background:#182028; }

  .pb-tree-items { padding-left:30px; position:relative; }
  .pb-tree-guide {
    position:absolute; left:30px; top:0; bottom:0; width:1px; background:#2A343F;
  }

  .pb-tree-item {
    height:31px; display:flex; align-items:center; justify-content:space-between;
    padding:0 10px 0 14px; font-size:14px; color:#9FA8B3;
    cursor:pointer; border-radius:5px; transition:all 150ms;
    position:relative;
  }
  .pb-tree-item:hover:not(.active) { background:#182028; color:#E6E8EB; }
  .pb-tree-item.active {
    background:#27303D; color:#E6E8EB;
    border:1px solid #3A444F;
  }
  .pb-tree-dot {
    width:7px; height:7px; border-radius:50%; background:#E6E8EB; flex-shrink:0;
  }

  /* ── Center ── */
  .pb-center {
    flex:1; background:#0D101A; display:flex; flex-direction:column; overflow:hidden;
    border-right:1px solid #2A343F;
  }
  .pb-center-header {
    height:63px; border-bottom:1px solid #2A343F; padding:0 20px;
    display:flex; align-items:center; font-size:16px; font-weight:600; color:#E6E8EB; flex-shrink:0;
  }
  .pb-toolbar {
    height:56px; border-bottom:1px solid #2A343F; padding:0 20px;
    display:flex; align-items:center; gap:10px; flex-shrink:0;
  }
  .pb-toolbar-divider { width:1px; height:28px; background:#2A343F; }
  .pb-stage-pill {
    height:30px; padding:0 12px; border-radius:15px;
    background:#1A222D; border:1px solid #2A343F;
    color:#9FA8B3; font-size:12px; font-weight:500; cursor:pointer;
    transition:all 150ms; white-space:nowrap;
  }
  .pb-stage-pill.active { background:#27303D; color:#E6E8EB; border-color:#3A444F; }
  .pb-stage-pill:hover:not(.active) { background:#1E2834; color:#E6E8EB; }
  .pb-arrow-sep { color:#9FA8B3; font-size:14px; }

  .pb-canvas-area {
    flex:1; display:flex; align-items:center; justify-content:center;
    overflow:hidden; padding:16px;
  }
  .pb-chart-frame {
    width:383px; height:671px; border:1px solid #2A343F; border-radius:4px;
    background:#0D1318; overflow:hidden; flex-shrink:0;
  }

  /* ── Right panel ── */
  .pb-right {
    width:480px; flex-shrink:0; background:#121A23;
    display:flex; flex-direction:column; overflow:hidden;
  }
  .pb-right-header {
    height:63px; border-bottom:1px solid #2A343F; padding:0 24px;
    display:flex; align-items:center; font-size:16px; font-weight:600; color:#E6E8EB; flex-shrink:0;
  }
  .pb-right-body { flex:1; overflow-y:auto; padding:16px 24px; }
  .pb-right-body::-webkit-scrollbar { width:4px; }
  .pb-right-body::-webkit-scrollbar-thumb { background:#2A343F; border-radius:2px; }

  .pb-section-title { font-size:14px; font-weight:600; color:#E6E8EB; margin-bottom:10px; }

  .pb-stage-card {
    background:#141C25; border:1px solid #2A343F; border-radius:6px;
    padding:12px 14px; display:flex; align-items:flex-start; gap:12px; margin-bottom:8px;
  }
  .pb-stage-num {
    width:22px; height:22px; border-radius:50%; background:#1A222D; border:1px solid #2A343F;
    display:flex; align-items:center; justify-content:center;
    font-size:11px; font-weight:600; color:#9FA8B3; flex-shrink:0; margin-top:1px;
  }
  .pb-stage-info { flex:1; }
  .pb-stage-title { font-size:14px; font-weight:600; color:#E6E8EB; margin-bottom:4px; }
  .pb-stage-meta { font-size:12px; color:#77818B; }

  .pb-add-stage {
    display:flex; align-items:center; gap:6px;
    height:32px; padding:0 14px; border:1px dashed #2A343F;
    border-radius:6px; background:transparent; color:#9FA8B3;
    font-size:13px; cursor:pointer; transition:all 150ms;
    margin-top:4px;
  }
  .pb-add-stage:hover { background:#182028; color:#E6E8EB; border-color:#3A444F; }

  .pb-divider { height:1px; background:#2A343F; margin:14px 0; }

  /* Rules & Variables */
  .pb-rule-row {
    display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;
  }
  .pb-rule-label { font-size:13px; color:#9FA8B3; }

  .pb-mini-select {
    display:flex; align-items:center; gap:6px; height:30px; padding:0 10px;
    background:#1A222D; border:1px solid #2A343F; border-radius:5px;
    color:#E6E8EB; font-size:12px; cursor:pointer; white-space:nowrap; width:263px;
    justify-content:space-between;
  }

  .pb-mini-slider {
    appearance:none; -webkit-appearance:none; height:4px; border-radius:2px;
    outline:none; cursor:pointer; flex:1;
  }
  .pb-mini-slider::-webkit-slider-thumb {
    appearance:none; width:12px; height:12px; border-radius:50%; background:#C3CAD3; cursor:pointer;
  }
  .pb-slider-row { display:flex; align-items:center; gap:8px; width:263px; }
  .pb-slider-val { font-size:12px; color:#E6E8EB; white-space:nowrap; min-width:36px; text-align:right; }

  /* Chips */
  .pb-chips { display:flex; gap:6px; flex-wrap:wrap; }
  .pb-chip {
    height:22px; padding:0 8px; border-radius:4px;
    background:#1A222D; border:1px solid #2A343F;
    font-size:11px; color:#E6E8EB; display:flex; align-items:center;
  }

  /* Checkbox */
  .pb-checkbox-wrap { display:flex; align-items:center; gap:8px; }
  .pb-checkbox {
    width:16px; height:16px; border-radius:4px; background:#18A57A; border:none;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }

  /* Footer */
  .pb-right-footer {
    border-top:1px solid #2A343F; padding:14px 24px;
    display:flex; align-items:center; gap:10px; flex-shrink:0;
  }
  .pb-footer-outlined {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 14px;
    background:transparent; color:#E6E8EB; font-size:13px; font-weight:500;
    border:1px solid #2A343F; border-radius:6px; cursor:pointer;
  }
  .pb-footer-green {
    display:flex; align-items:center; gap:7px; height:34px; padding:0 14px;
    background:#18A57A; color:#fff; font-size:13px; font-weight:600;
    border:none; border-radius:6px; cursor:pointer;
  }
`;

// ── Main ──────────────────────────────────────────────────────────────────────

interface PatternBuilderViewProps {
  onOpenEditor?: (projectId: string) => void;
}

export function PatternBuilderView({ onOpenEditor }: PatternBuilderViewProps) {
  const [openGroups, setOpenGroups] = useState(new Set(['Market Structure','Liquidity Concepts','Imbalances & Zones','Advanced Setups']));
  const [activeItem, setActiveItem] = useState('Break of Structure (BOS)');
  const [activeStage, setActiveStage] = useState(1);
  const [stageCards, setStageCards] = useState<StageCard[]>(INITIAL_STAGE_CARDS);
  const [sweepSize, setSweepSize] = useState(32);
  const [zoneOpacity, setZoneOpacity] = useState(30);

  const toggleGroup = (g: string) => setOpenGroups(s => {
    const n = new Set(s); if (n.has(g)) n.delete(g); else n.add(g); return n;
  });

  const addStage = () => {
    const n = stageCards.length + 1;
    setStageCards(c => [...c, { num:n, title:`Stage ${n} (Custom)`, time:'00:09.0 - 00:10.0s', anim:'Custom' }]);
  };
  
  const handleSaveAndInsert = () => {
    // TODO: Save pattern and insert into editor timeline
    console.warn('Save and insert pattern not yet implemented');
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ display:'flex', flexDirection:'column', flex:1, overflow:'hidden' }}>
        {/* Page header */}
        <div className="pb-page-header">
          <div>
            <div className="pb-page-title">Pattern Builder &amp; Concept Studio</div>
            <div className="pb-page-sub">Construct multi-stage trading setups, market structures, and animations</div>
          </div>
          <div className="pb-search">
            <Search size={15} strokeWidth={1.5} style={{ color:'#77818B', flexShrink:0 }} />
            <input placeholder="Search patterns, setups, structures..." />
          </div>
          <div className="pb-header-right">
            <button className="pb-btn-green"><Plus size={15} strokeWidth={1.5}/>Create Custom Pattern</button>
            <button className="pb-btn-outlined"><Download size={15} strokeWidth={1.5}/>Import Setup Code</button>
            <div className="pb-select">
              <span>Category: All SMC / ICT</span>
              <CD size={12} strokeWidth={1.5} style={{ color:'#77818B' }}/>
            </div>
          </div>
        </div>

        <div className="pb-body">
          {/* ── Left Panel ── */}
          <div className="pb-left">
            <div className="pb-left-header">Pattern — Pattern Library &amp; Generator</div>
            <div className="pb-tree">
              {TREE.map(({ group, items }) => (
                <div key={group}>
                  <div className="pb-group-header" onClick={() => toggleGroup(group)}>
                    {openGroups.has(group)
                      ? <ChevronDown size={14} strokeWidth={1.5} style={{ color:'#9FA8B3' }}/>
                      : <ChevronRight size={14} strokeWidth={1.5} style={{ color:'#9FA8B3' }}/>
                    }
                    {group}
                  </div>
                  {openGroups.has(group) && (
                    <div className="pb-tree-items">
                      <div className="pb-tree-guide" />
                      {items.map(item => (
                        <div
                          key={item}
                          className={`pb-tree-item${activeItem === item ? ' active' : ''}`}
                          onClick={() => setActiveItem(item)}
                        >
                          {item}
                          {activeItem === item && <div className="pb-tree-dot" />}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── Center ── */}
          <div className="pb-center">
            <div className="pb-center-header">
              Interactive Canvas — Liquidity Sweep &amp; MSS Pattern Sequence
            </div>
            <div className="pb-toolbar">
              <button className="pb-btn-outlined" style={{ height:34 }}>
                <Play size={13} strokeWidth={1.5}/>Preview Sequence
              </button>
              <div className="pb-toolbar-divider" />
              {STAGES.map((s, i) => (
                <React.Fragment key={s.id}>
                  {i > 0 && <span className="pb-arrow-sep">→</span>}
                  <button
                    className={`pb-stage-pill${activeStage === s.id ? ' active' : ''}`}
                    onClick={() => setActiveStage(s.id)}
                  >
                    {s.label}
                  </button>
                </React.Fragment>
              ))}
              <button className="pb-btn-outlined" style={{ height:30, padding:'0 10px' }}>
                <ChevronsRight size={14} strokeWidth={1.5}/>
              </button>
              <button className="pb-btn-green" style={{ height:34 }}>
                <Play size={13} strokeWidth={1.5}/>Play Phase
              </button>
            </div>
            <div className="pb-canvas-area">
              <div className="pb-chart-frame">
                <PatternChartSVG activeStage={activeStage} />
              </div>
            </div>
          </div>

          {/* ── Right Panel ── */}
          <div className="pb-right">
            <div className="pb-right-header">Pattern Properties: Liquidity Sweep &amp; MSS</div>
            <div className="pb-right-body">
              <div className="pb-section-title">Sequence Stages (Keyframed Steps)</div>
              {stageCards.map(card => (
                <div key={card.num} className="pb-stage-card">
                  <div className="pb-stage-num">{card.num}</div>
                  <div className="pb-stage-info">
                    <div className="pb-stage-title">{card.title}</div>
                    <div className="pb-stage-meta">Time: {card.time}&nbsp;&nbsp;Anim: {card.anim}</div>
                  </div>
                  <MoreHorizontal size={15} strokeWidth={1.5} style={{ color:'#77818B', flexShrink:0, marginTop:2, cursor:'pointer' }}/>
                </div>
              ))}
              <button className="pb-add-stage" onClick={addStage}>
                Add Stage <Plus size={13} strokeWidth={1.5}/>
              </button>

              <div className="pb-divider" />

              <div className="pb-section-title">Pattern Rules &amp; Variables</div>

              {/* Base Trend */}
              <div className="pb-rule-row">
                <span className="pb-rule-label">Base Trend</span>
                <div className="pb-mini-select">
                  <span>Bullish / Upward</span>
                  <CD size={12} strokeWidth={1.5} style={{ color:'#77818B' }}/>
                </div>
              </div>

              {/* Sweep Size */}
              <div className="pb-rule-row">
                <span className="pb-rule-label">Sweep Size</span>
                <div className="pb-slider-row">
                  <input type="range" className="pb-mini-slider" min={0} max={100} value={sweepSize}
                    style={{ background:`linear-gradient(to right,#C3CAD3 ${sweepSize}%,#2A343F ${sweepSize}%)` }}
                    onChange={e => setSweepSize(+e.target.value)} />
                  <span className="pb-slider-val">12 pips</span>
                </div>
              </div>

              {/* Displacement Force */}
              <div className="pb-rule-row">
                <span className="pb-rule-label">Displacement Force</span>
                <div className="pb-mini-select">
                  <span>Aggressive (3-Candle)</span>
                  <CD size={12} strokeWidth={1.5} style={{ color:'#77818B' }}/>
                </div>
              </div>

              {/* Zone Opacity */}
              <div className="pb-rule-row">
                <span className="pb-rule-label">Zone Opacity</span>
                <div className="pb-slider-row">
                  <input type="range" className="pb-mini-slider" min={0} max={100} value={zoneOpacity}
                    style={{ background:`linear-gradient(to right,#C3CAD3 ${zoneOpacity}%,#2A343F ${zoneOpacity}%)` }}
                    onChange={e => setZoneOpacity(+e.target.value)} />
                  <span className="pb-slider-val">25%</span>
                </div>
              </div>

              {/* Show Target Tags */}
              <div className="pb-rule-row">
                <span className="pb-rule-label">Show Target Tags</span>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <div className="pb-checkbox-wrap">
                    <div className="pb-checkbox">
                      <svg viewBox="0 0 12 12" width="12" height="12"><path d="M2 6l3 3L10 3" stroke="#fff" strokeWidth="1.5" fill="none"/></svg>
                    </div>
                  </div>
                  <div className="pb-chips">
                    {['BSL','MSS','FVG','OB'].map(c => <span key={c} className="pb-chip">{c}</span>)}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="pb-right-footer">
              <button className="pb-footer-outlined">
                <Play size={13} strokeWidth={1.5}/>Animate Sequence
              </button>
              <button className="pb-footer-green" onClick={handleSaveAndInsert}>
                Save &amp; Insert into Editor Timeline
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
