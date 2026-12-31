'use client';

import React, { useState } from 'react';
import {
  Images, Mic, AudioLines, Music, Image, ShieldCheck, LayoutPanelTop,
  Search, ArrowUpDown, ChevronDown, Play, Pause, Volume2,
  Plus, MoreHorizontal, Eye,
} from 'lucide-react';

// ── Waveform SVGs ─────────────────────────────────────────────────────────────

function Waveform({ type, color = '#2FB59C' }: { type: string; color?: string }) {
  const W = 318, H = 56, MID = H / 2;

  const drawBars = (amps: number[]) => amps.map((a, i) => {
    const x = (i / (amps.length - 1)) * W;
    return <line key={i} x1={x} y1={MID - a} x2={x} y2={MID + a} stroke={color} strokeWidth="1.5" strokeLinecap="round" />;
  });

  if (type === 'speech') {
    const amps = [2,4,8,14,20,24,22,18,14,10,8,14,20,22,24,20,16,12,8,14,18,22,24,20,16,10,8,12,16,20,22,18,14,10,6,10,14,18,20,16,12,8,4,2,6,10,14,18,20,16,12,8,4];
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  if (type === 'burst-fade') {
    const amps = [2,2,2,2,2,2,2,2,2,2,2,2,16,20,24,20,16,12,10,8,6,4,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2];
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  if (type === 'riser') {
    const amps = Array.from({length:53},(_,i)=>(i/52)*24+2);
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  if (type === 'dense') {
    const amps = Array.from({length:53},(_,i)=>10+Math.sin(i*0.9)*6+Math.cos(i*1.7)*4);
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  if (type === 'sharp-decay') {
    const amps = [2,2,2,2,2,2,2,2,2,2,24,20,16,12,8,6,4,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2];
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  if (type === 'short-burst') {
    const amps = [2,2,2,2,2,2,2,2,2,24,20,14,10,6,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2];
    return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
  }
  // default medium
  const amps = [4,8,12,16,20,18,14,10,14,18,20,16,12,16,20,18,14,10,14,18,20,16,12,8,12,16,20,18,14,10,8,12,16,20,18,14,10,8,12,16,18,14,10,8,6,4,6,8,10,8,6,4,2];
  return <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%' }}>{drawBars(amps)}</svg>;
}

function CheckerboardLogo() {
  const sq = 10;
  const cols = 36, rows = 9;
  const checks: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if ((r + c) % 2 === 0)
        checks.push(<rect key={`${r}-${c}`} x={c*sq} y={r*sq} width={sq} height={sq} fill="#555" opacity="0.3"/>);
  return (
    <svg viewBox="0 0 360 90" style={{width:'100%',height:'100%'}}>
      <rect width={360} height={90} fill="#1a222d"/>
      {checks}
      <rect x={130} y={30} width={100} height={30} rx="4" fill="#1f2d3d" opacity="0.9"/>
      <text x={180} y={50} textAnchor="middle" fill="white" fontSize="14" fontWeight="700" fontFamily="Inter">ChartFlow</text>
    </svg>
  );
}

function ChartThumbnail() {
  const pts: [number,number][] = [[20,60],[50,45],[80,55],[110,35],[140,50],[170,30],[200,40],[230,25],[260,35],[290,20]];
  return (
    <svg viewBox="0 0 320 90" style={{width:'100%',height:'100%'}}>
      <rect width={320} height={90} fill="#0d1318"/>
      {pts.slice(0,-1).map(([x0,y0],i)=>{
        const [x1,y1]=pts[i+1]; const mx=(x0+x1)/2;
        const up=y1<y0; const col=up?'#26A69A':'#EF5350';
        const bTop=Math.min(y0,y1), bH=Math.max(Math.abs(y1-y0),2);
        return <g key={i}><line x1={mx} y1={bTop-4} x2={mx} y2={bTop+bH+4} stroke={col} strokeWidth="0.8"/><rect x={mx-3} y={bTop} width={6} height={bH} fill={col} rx="0.5"/></g>;
      })}
    </svg>
  );
}

function CurvedArrow() {
  return (
    <svg viewBox="0 0 320 90" style={{width:'100%',height:'100%'}}>
      <rect width={320} height={90} fill="#1a222d"/>
      <path d="M80 70 Q160 10 240 50" fill="none" stroke="#EF5350" strokeWidth="4" strokeLinecap="round"/>
      <polygon points="230,42 250,54 240,65" fill="#EF5350"/>
    </svg>
  );
}

function MiniCandleBlock({ session }: { session?: boolean }) {
  const pts: [number,number][] = [[20,65],[45,55],[65,70],[85,45],[105,60],[125,40],[145,55],[165,35]];
  return (
    <svg viewBox="0 0 320 90" style={{width:'100%',height:'100%'}}>
      <rect width={320} height={90} fill="#0d1318"/>
      {session && <rect x={10} y={15} width={300} height={65} fill="#F59E0B" fillOpacity="0.12" rx="2"/>}
      {session && <text x={160} y={12} textAnchor="middle" fill="#F59E0B" fontSize="8" fontWeight="600">08:00–02:00</text>}
      {pts.slice(0,-1).map(([x0,y0],i)=>{
        const [x1,y1]=pts[i+1]; const mx=(x0+x1)/2;
        const up=y1<y0; const col=up?'#26A69A':'#EF5350';
        const bTop=Math.min(y0,y1), bH=Math.max(Math.abs(y1-y0),2);
        return <g key={i}><line x1={mx} y1={bTop-4} x2={mx} y2={bTop+bH+4} stroke={col} strokeWidth="0.8"/><rect x={mx-4} y={bTop} width={8} height={bH} fill={col} rx="0.5"/></g>;
      })}
    </svg>
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────

type MediaKind = 'audio' | 'image' | 'svg' | 'json';
type MediaCategory = 'voiceover' | 'sfx' | 'music' | 'image' | 'logo' | 'chart';

interface MediaItem {
  id: number;
  name: string;
  duration?: string;
  size: string;
  tags: string[];
  desc?: string;
  category: MediaCategory;
  kind: MediaKind;
  waveform?: string;
  Preview?: React.FC;
}

const ITEMS: MediaItem[] = [
  { id:1,  name:'MSS Explanation.wav',          duration:'00:32.4', size:'4.2 MB',  tags:['Voiceover'],       category:'voiceover', kind:'audio', waveform:'speech' },
  { id:2,  name:'Liquidity Sweep SFX.mp3',      duration:'00:01.8', size:'180 KB',  tags:['Sound Effect'],    desc:'Whoosh sweep chime', category:'sfx', kind:'audio', waveform:'burst-fade' },
  { id:3,  name:'Dramatic Riser.wav',           duration:'00:04.5', size:'820 KB',  tags:['Sound Effect'],    desc:'Tension build for displacement', category:'sfx', kind:'audio', waveform:'riser' },
  { id:4,  name:'Lo-Fi Trading Beat.mp3',       duration:'02:15.0', size:'12.4 MB', tags:['Background Music'],desc:'Ambient focus instrumental', category:'music', kind:'audio', waveform:'dense' },
  { id:5,  name:'Watermark_Logo_White.png',      size:'45 KB',       tags:['Logo'],                           category:'logo', kind:'image', Preview:CheckerboardLogo },
  { id:6,  name:'TradingView_Screenshot_Ref.png',size:'1.2 MB',      tags:['Image Overlay'],                  category:'image', kind:'image', Preview:ChartThumbnail },
  { id:7,  name:'Callout_Arrow_Red.svg',         size:'',            tags:['Vector','Graphic'],               category:'image', kind:'svg', Preview:CurvedArrow },
  { id:8,  name:'Bell_Notification_Ding.mp3',   duration:'00:01.2', size:'45 KB',   tags:['Sound Effect'],    desc:'Alert chime', category:'sfx', kind:'audio', waveform:'sharp-decay' },
  { id:9,  name:'London Session Block.json',    size:'',            tags:['Chart Block','Saved Block'],       desc:'Contains 12 candles + 2 annotations', category:'chart', kind:'json', Preview:()=><MiniCandleBlock session /> },
  { id:10, name:'ICT Judas Swing Template.json', size:'',           tags:['Chart Block'],                     desc:'Contains 8 candles', category:'chart', kind:'json', Preview:()=><MiniCandleBlock /> },
  { id:11, name:'Chime_Confirmation.wav',       duration:'00:00.8', size:'60 KB',   tags:['Sound Effect'],    category:'sfx', kind:'audio', waveform:'short-burst' },
  { id:12, name:'Voiceover_Intro_Hook.wav',     duration:'00:15.2', size:'1.8 MB',  tags:['Voiceover'],       category:'voiceover', kind:'audio', waveform:'speech' },
];

const SIDEBAR_ITEMS = [
  { id:'all',    label:'All Media',           Icon:Images,         count:28, cat:'' },
  { id:'voice',  label:'Voiceovers',          Icon:Mic,            count:4,  cat:'voiceover' },
  { id:'sfx',    label:'Sound Effects',       Icon:AudioLines,     count:12, cat:'sfx' },
  { id:'music',  label:'Background Music',    Icon:Music,          count:3,  cat:'music' },
  { id:'img',    label:'Image Overlays',      Icon:Image,          count:5,  cat:'image' },
  { id:'logo',   label:'Logos & Watermarks',  Icon:ShieldCheck,    count:2,  cat:'logo' },
  { id:'chart',  label:'Saved Chart Blocks',  Icon:LayoutPanelTop, count:2,  cat:'chart' },
];

const TABS = ['All Assets','Audio','Images & Graphics','Chart Blocks','Recents'];

// ── Styles ────────────────────────────────────────────────────────────────────

const css = `
  .ml-root { display:flex; flex:1; overflow:hidden; background:#0D101A; font-family:'Inter',system-ui,sans-serif; }

  .ml-sidebar {
    width:272px; flex-shrink:0; background:#121A23;
    border-right:1px solid #2A343F;
    display:flex; flex-direction:column; overflow:hidden;
  }
  .ml-sidebar-top { padding:20px 16px 0; }
  .ml-sidebar-title { font-size:17px; font-weight:500; color:#E6E8EB; }
  .ml-sidebar-sub { font-size:12px; color:#77818B; margin-top:4px; }
  .ml-sidebar-divider { height:1px; background:#2A343F; margin:14px 0 0; }

  .ml-nav { display:flex; flex-direction:column; padding:10px 12px 0; gap:2px; }
  .ml-nav-item {
    width:248px; height:40px; display:flex; align-items:center; gap:10px;
    padding:0 12px; border-radius:6px; font-size:13px; font-weight:500;
    color:#9FA8B3; cursor:pointer; background:transparent; border:none;
    transition:background 150ms, color 150ms; justify-content:flex-start;
  }
  .ml-nav-item.active { background:#27303D; color:#E6E8EB; }
  .ml-nav-item:hover:not(.active) { background:#182028; color:#E6E8EB; }
  .ml-nav-label { flex:1; text-align:left; }
  .ml-nav-count {
    min-width:22px; height:18px; padding:0 6px; background:#1A222D;
    border:1px solid #2A343F; border-radius:9px;
    font-size:11px; color:#9FA8B3; display:flex; align-items:center; justify-content:center;
  }
  .ml-nav-item.active .ml-nav-count { background:#27303D; }

  .ml-sidebar-bottom { margin-top:auto; padding:12px 16px 16px; }
  .ml-storage-wrap { width:100%; height:4px; background:#2A343F; border-radius:2px; margin:6px 0 4px; }
  .ml-storage-fill { width:24%; height:100%; background:#C3CAD3; border-radius:2px; }
  .ml-storage-label { font-size:12px; color:#77818B; }

  .ml-main { flex:1; display:flex; flex-direction:column; overflow:hidden; }

  .ml-toolbar {
    padding:14px 24px 12px; display:flex; align-items:center; gap:12px;
    border-bottom:1px solid #2A343F; flex-shrink:0;
  }
  .ml-search {
    width:402px; height:38px; background:#1A222D; border:1px solid #2A343F;
    border-radius:6px; display:flex; align-items:center; gap:8px; padding:0 12px;
    color:#77818B; flex-shrink:0;
  }
  .ml-search input { background:transparent; border:none; color:#E6E8EB; font-size:13px; outline:none; flex:1; }
  .ml-search input::placeholder { color:#77818B; }
  .ml-sort {
    margin-left:auto; display:flex; align-items:center; gap:7px;
    height:38px; padding:0 12px; background:#1A222D; border:1px solid #2A343F;
    border-radius:6px; color:#E6E8EB; font-size:13px; cursor:pointer; white-space:nowrap;
  }

  .ml-tabs {
    display:flex; align-items:center; gap:0;
    padding:0 24px; border-bottom:1px solid #2A343F;
    flex-shrink:0;
  }
  .ml-tab {
    height:40px; padding:0 16px; font-size:14px; font-weight:500;
    color:#9FA8B3; background:transparent; border:none; cursor:pointer;
    border-bottom:2px solid transparent; transition:all 150ms;
  }
  .ml-tab:first-child { padding-left:0; }
  .ml-tab.active { color:#E6E8EB; border-bottom-color:#E6E8EB; }
  .ml-tab:hover:not(.active) { color:#E6E8EB; }

  .ml-grid-area { flex:1; overflow-y:auto; padding:16px 24px; }
  .ml-grid-area::-webkit-scrollbar { width:5px; }
  .ml-grid-area::-webkit-scrollbar-track { background:transparent; }
  .ml-grid-area::-webkit-scrollbar-thumb { background:#2A343F; border-radius:3px; }

  .ml-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }

  .ml-card {
    background:#141C25; border:1px solid #2A343F; border-radius:8px;
    padding:16px; display:flex; flex-direction:column; gap:10px;
    height:260px; overflow:hidden;
  }
  .ml-card-name { font-size:15px; font-weight:500; color:#E6E8EB; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

  .ml-preview {
    height:89px; border:1px solid #2A343F; border-radius:6px;
    background:#1A222D; overflow:hidden; flex-shrink:0;
    display:flex; align-items:center; justify-content:center;
  }

  .ml-tags { display:flex; flex-wrap:wrap; gap:6px; }
  .ml-tag {
    height:22px; padding:0 8px; border-radius:4px;
    background:#1A222D; border:1px solid #2A343F;
    font-size:11px; color:#9FA8B3; display:flex; align-items:center;
  }

  .ml-desc { font-size:12px; color:#77818B; line-height:1.4; flex:1; }

  .ml-actions { display:flex; align-items:center; gap:7px; margin-top:auto; }

  .ml-btn-icon {
    width:31px; height:31px; display:flex; align-items:center; justify-content:center;
    background:#1A222D; border:1px solid #2A343F; border-radius:5px;
    cursor:pointer; color:#9FA8B3; transition:all 150ms; flex-shrink:0;
  }
  .ml-btn-icon:hover { background:#27303D; color:#E6E8EB; }

  .ml-btn-add {
    flex:1; height:31px; display:flex; align-items:center; justify-content:center;
    background:#1A222D; border:1px solid #2A343F; border-radius:5px;
    cursor:pointer; color:#E6E8EB; font-size:12px; font-weight:500;
    transition:background 150ms; white-space:nowrap;
  }
  .ml-btn-add:hover { background:#27303D; }
  .ml-btn-add.confirm { background:#21A77C22; border-color:#21A77C; color:#21A77C; }

  .ml-volume-slider {
    flex:1; height:3px; appearance:none; -webkit-appearance:none;
    background:linear-gradient(to right,#2FB59C 80%,#2A343F 80%);
    border-radius:2px; outline:none; cursor:pointer;
  }
  .ml-volume-slider::-webkit-slider-thumb {
    appearance:none; width:11px; height:11px;
    border-radius:50%; background:#C3CAD3; cursor:pointer;
  }

  .ml-meta-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .ml-meta { font-size:11px; color:#77818B; }

  /* ProjectBar extra buttons */
  .ml-pb-btn-outlined {
    display:flex; align-items:center; gap:7px;
    height:36px; padding:0 14px;
    background:transparent; color:#EF5350;
    font-size:13px; font-weight:500;
    border:1px solid #EF5350; border-radius:6px; cursor:pointer;
    transition:background 150ms; white-space:nowrap;
  }
  .ml-pb-btn-outlined:hover { background:#EF535015; }

  .ml-pb-btn-primary {
    display:flex; align-items:center; gap:7px;
    height:36px; padding:0 14px;
    background:#D7DDE4; color:#0D101A;
    font-size:13px; font-weight:600;
    border:none; border-radius:6px; cursor:pointer;
    transition:filter 150ms; white-space:nowrap;
  }
  .ml-pb-btn-primary:hover { filter:brightness(1.08); }
`;

// ── Card ──────────────────────────────────────────────────────────────────────

function MediaCard({ item, playing, onPlay, onAdd, added }: {
  item: MediaItem;
  playing: boolean;
  onPlay: () => void;
  onAdd: () => void;
  added: boolean;
}) {
  const isAudio = item.kind === 'audio';
  const isJson = item.kind === 'json';
  const noEllipsis = item.kind === 'svg';

  return (
    <div className="ml-card">
      <div className="ml-card-name">{item.name}</div>

      {/* Preview area */}
      <div className="ml-preview">
        {item.Preview ? (
          <item.Preview />
        ) : item.waveform ? (
          <div style={{ width:'100%', height:'100%', padding:'4px 8px' }}>
            <Waveform type={item.waveform} />
          </div>
        ) : null}
      </div>

      {/* Meta */}
      <div className="ml-meta-row">
        {item.duration && <span className="ml-meta">{item.duration}</span>}
        {item.size && <span className="ml-meta">{item.size}</span>}
        <div className="ml-tags">
          {item.tags.map(t => <span key={t} className="ml-tag">{t}</span>)}
        </div>
      </div>

      {/* Description */}
      {item.desc && <div className="ml-desc">{item.desc}</div>}

      {/* Actions */}
      <div className="ml-actions">
        {isAudio && (
          <button className="ml-btn-icon" onClick={onPlay}>
            {playing ? <Pause size={14} strokeWidth={1.5}/> : <Play size={14} strokeWidth={1.5}/>}
          </button>
        )}
        {playing && isAudio && (
          <>
            <Volume2 size={13} strokeWidth={1.5} style={{ color:'#9FA8B3', flexShrink:0 }} />
            <input type="range" className="ml-volume-slider" defaultValue={80} />
          </>
        )}
        <button className={`ml-btn-add${added ? ' confirm' : ''}`} onClick={onAdd}>
          {added ? '✓ Added' : 'Add to Timeline'}
        </button>
        {!noEllipsis && (
          <button className="ml-btn-icon">
            <MoreHorizontal size={14} strokeWidth={1.5}/>
          </button>
        )}
        {(item.kind === 'image' || isJson) && !noEllipsis && (
          <button className="ml-btn-icon">
            <Eye size={14} strokeWidth={1.5}/>
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export function MediaLibraryView() {
  const [sidebarActive, setSidebarActive] = useState('all');
  const [activeTab, setActiveTab] = useState('All Assets');
  const [search, setSearch] = useState('');
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());

  const togglePlay = (id: number) => setPlayingId(p => p === id ? null : id);
  const addToTimeline = (id: number) => {
    setAddedIds(s => new Set([...s, id]));
    setTimeout(() => setAddedIds(s => { const n = new Set(s); n.delete(id); return n; }), 2000);
  };

  const sidebarItem = SIDEBAR_ITEMS.find(s => s.id === sidebarActive);
  const catFilter = sidebarItem?.cat || '';

  const filtered = ITEMS.filter(item => {
    const q = search.toLowerCase();
    const matchSearch = !q || item.name.toLowerCase().includes(q) || item.tags.some(t => t.toLowerCase().includes(q));
    const matchCat = !catFilter || item.category === catFilter;
    const matchTab = activeTab === 'All Assets' ? true
      : activeTab === 'Audio' ? item.kind === 'audio'
      : activeTab === 'Images & Graphics' ? (item.kind === 'image' || item.kind === 'svg')
      : activeTab === 'Chart Blocks' ? item.kind === 'json'
      : true;
    return matchSearch && matchCat && matchTab;
  });

  return (
    <>
      <style>{css}</style>

      {/* ProjectBar extra buttons — injected via portal-like approach using a render slot */}
      <div style={{ display:'none' }} id="ml-projectbar-actions" />

      <div className="ml-root">
        {/* Sidebar */}
        <div className="ml-sidebar">
          <div className="ml-sidebar-top">
            <div className="ml-sidebar-title">Media &amp; Audio Library</div>
            <div className="ml-sidebar-sub">28 Assets • 240 MB / 1 GB</div>
          </div>
          <div className="ml-sidebar-divider" />

          <div className="ml-nav">
            {SIDEBAR_ITEMS.map(({ id, label, Icon, count }) => (
              <button
                key={id}
                className={`ml-nav-item${sidebarActive === id ? ' active' : ''}`}
                onClick={() => setSidebarActive(id)}
              >
                <Icon size={16} strokeWidth={1.5} />
                <span className="ml-nav-label">{label}</span>
                <span className="ml-nav-count">{count}</span>
              </button>
            ))}
          </div>

          <div className="ml-sidebar-bottom">
            <div className="ml-sidebar-divider" style={{ marginBottom: 12 }} />
            <div className="ml-storage-wrap"><div className="ml-storage-fill" /></div>
            <div className="ml-storage-label">Storage: 24% of 1 GB used</div>
          </div>
        </div>

        {/* Main */}
        <div className="ml-main">
          {/* Toolbar */}
          <div className="ml-toolbar">
            <div className="ml-search">
              <Search size={15} strokeWidth={1.5} />
              <input
                placeholder="Search media, audio, SFX, overlays..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="ml-sort">
              <ArrowUpDown size={14} strokeWidth={1.5} style={{ color:'#77818B' }} />
              <span>Sort: Date Added</span>
              <ChevronDown size={12} strokeWidth={1.5} style={{ color:'#77818B' }} />
            </div>
          </div>

          {/* Tabs */}
          <div className="ml-tabs">
            {TABS.map(tab => (
              <button
                key={tab}
                className={`ml-tab${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="ml-grid-area">
            <div className="ml-grid">
              {filtered.map(item => (
                <MediaCard
                  key={item.id}
                  item={item}
                  playing={playingId === item.id}
                  onPlay={() => togglePlay(item.id)}
                  onAdd={() => addToTimeline(item.id)}
                  added={addedIds.has(item.id)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
