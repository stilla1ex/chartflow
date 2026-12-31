'use client';

import React from 'react';

function buildCandles(pts: [number, number][], bullish = '#26A69A', bearish = '#EF5350') {
  return pts.slice(0, -1).map(([x0, y0], i) => {
    const [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    const up = y1 < y0;
    const color = up ? bullish : bearish;
    const bodyTop = Math.min(y0, y1);
    const bodyH = Math.max(Math.abs(y1 - y0), 1);
    const wick = bodyH * 0.55;
    return (
      <g key={i}>
        <line x1={mx} y1={bodyTop - wick} x2={mx} y2={bodyTop + bodyH + wick} stroke={color} strokeWidth="0.8" />
        <rect x={mx - 2} y={bodyTop} width={4} height={bodyH} fill={color} rx="0.3" />
      </g>
    );
  });
}

function Grid({ w, h }: { w: number; h: number }) {
  const lines: React.ReactNode[] = [];
  for (let c = 1; c < 6; c++) lines.push(<line key={`c${c}`} x1={w * c / 6} y1={0} x2={w * c / 6} y2={h} stroke="#2A343F" strokeWidth="0.5" />);
  for (let r = 1; r < 5; r++) lines.push(<line key={`r${r}`} x1={0} y1={h * r / 5} x2={w} y2={h * r / 5} stroke="#2A343F" strokeWidth="0.5" />);
  return <g>{lines}</g>;
}

function ArrMarker({ id, color = '#E6E8EB' }: { id: string; color?: string }) {
  return (
    <marker id={id} markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
      <path d="M0 0 L4 2 L0 4" fill="none" stroke={color} strokeWidth="0.8" />
    </marker>
  );
}

function Frame({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ display: 'block', width: '100%', height: '100%', borderRadius: 4 }}>
      <rect width={w} height={h} fill="#141C25" rx="4" />
      <Grid w={w} h={h} />
      {children}
    </svg>
  );
}

// 1 — Liquidity Sweep & MSS Reversal (Red & Green Candles)
export function TC1() {
  const pts: [number, number][] = [[4,91],[14,56],[22,74],[33,95],[53,45],[60,70],[71,106]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#10B981', '#EF4444')}
      <line x1={16} y1={39} x2={53} y2={39} stroke="#E6E8EB" strokeWidth="0.9" />
      <text x={34} y={31} textAnchor="middle" fill="#E6E8EB" fontSize="6" fontWeight="600">BSL</text>
      <line x1={31} y1={106} x2={67} y2={106} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      <text x={49} y={113} textAnchor="middle" fill="#E6E8EB" fontSize="5">MSS</text>
      <text x={83} y={52} textAnchor="middle" fill="#EF4444" fontSize="4.5" fontWeight="600">Liquidity</text>
      <text x={83} y={58} textAnchor="middle" fill="#EF4444" fontSize="4.5" fontWeight="600">Sweep</text>
      <line x1={61} y1={41} x2={73} y2={81} stroke="#EF4444" strokeWidth="0.8" markerEnd="url(#tc1a)" />
      <rect x={68} y={84} width={33} height={18} fill="#EBAFA6" fillOpacity="0.3" stroke="#EBAFA6" strokeWidth="0.6" rx="1" />
      <text x={84} y={95} textAnchor="middle" fill="#EBAFA6" fontSize="5" fontWeight="600">FVG</text>
      <defs><ArrMarker id="tc1a" color="#EF4444" /></defs>
    </Frame>
  );
}

// 2 — Bullish BOS & Order Block Entry (Teal & Red)
export function TC2() {
  const pts: [number, number][] = [[3,132],[7,138],[19,106],[35,72],[47,84],[60,98],[69,88],[79,63],[86,31]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#0891B2', '#EC4899')}
      <text x={58} y={51} textAnchor="middle" fill="#E6E8EB" fontSize="6" fontWeight="600">BOS</text>
      <line x1={36} y1={58} x2={79} y2={58} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      <rect x={14} y={109} width={77} height={19} fill="#0891B2" fillOpacity="0.2" stroke="#0891B2" strokeWidth="0.6" rx="1" />
      <text x={52} y={120} textAnchor="middle" fill="#0891B2" fontSize="4.5" fontWeight="600">Bullish Order Block</text>
      <line x1={76} y1={113} x2={66} y2={101} stroke="#E6E8EB" strokeWidth="0.8" markerEnd="url(#tc2a)" />
      <defs><ArrMarker id="tc2a" /></defs>
    </Frame>
  );
}

// 3 — Fair Value Gap Mitigation (Orange & Blue)
export function TC3() {
  const pts: [number, number][] = [[4,74],[13,52],[27,32],[36,77],[45,127],[63,99],[74,123]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#F59E0B', '#3B82F6')}
      <rect x={38} y={72} width={63} height={20} fill="#F59E0B" fillOpacity="0.3" stroke="#F59E0B" strokeWidth="0.6" rx="1" />
      <text x={84} y={83} textAnchor="middle" fill="#F59E0B" fontSize="5" fontWeight="600">FVG</text>
      <line x1={79} y1={127} x2={90} y2={95} stroke="#E6E8EB" strokeWidth="0.8" markerEnd="url(#tc3a)" />
      <defs><ArrMarker id="tc3a" /></defs>
    </Frame>
  );
}

// 4 — Multi-Timeframe MSS Breakdown (Violet & Green)
export function TC4() {
  const pts4h: [number, number][] = [[2,59],[13,70],[39,32],[54,51],[64,52],[86,22]];
  const pts15m: [number, number][] = [[7,113],[32,143],[43,123],[61,143],[81,106]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts4h, '#8B5CF6', '#EC4899')}
      <text x={50} y={9} textAnchor="middle" fill="#9FA8B3" fontSize="5" fontWeight="600">4H Structure</text>
      <rect x={46} y={39} width={27} height={20} fill="none" stroke="#9FA8B3" strokeWidth="0.6" strokeDasharray="2 1" rx="1" />
      {/* projection lines */}
      <line x1={46} y1={59} x2={6} y2={86} stroke="#9FA8B3" strokeWidth="0.4" strokeDasharray="2 2" />
      <line x1={73} y1={59} x2={96} y2={86} stroke="#9FA8B3" strokeWidth="0.4" strokeDasharray="2 2" />
      {/* inset frame */}
      <rect x={6} y={86} width={90} height={71} fill="#192128" stroke="#2A343F" strokeWidth="0.6" rx="2" />
      <text x={51} y={94} textAnchor="middle" fill="#9FA8B3" fontSize="4.5" fontWeight="600">15M MSS & Entry</text>
      {buildCandles(pts15m, '#10B981', '#F97316')}
      <line x1={48} y1={110} x2={58} y2={110} stroke="#E6E8EB" strokeWidth="0.7" markerEnd="url(#tc4a)" />
      <line x1={68} y1={128} x2={78} y2={128} stroke="#E6E8EB" strokeWidth="0.7" markerEnd="url(#tc4a)" />
      <defs><ArrMarker id="tc4a" /></defs>
    </Frame>
  );
}

// 5 — Equal Highs & Sell-Side Sweep (Red/Green Mix)
export function TC5() {
  const pts: [number, number][] = [[4,47],[24,122],[35,101],[49,74],[64,115],[67,127],[80,83],[91,33]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#06B6D4', '#F43F5E')}
      <text x={65} y={58} textAnchor="middle" fill="#E6E8EB" fontSize="5" fontWeight="600">MSS</text>
      <line x1={47} y1={66} x2={80} y2={66} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      <line x1={56} y1={69} x2={67} y2={99} stroke="#F43F5E" strokeWidth="0.8" markerEnd="url(#tc5a)" />
      <line x1={22} y1={131} x2={71} y2={131} stroke="#9FA8B3" strokeWidth="0.8" />
      <text x={44} y={139} textAnchor="middle" fill="#9FA8B3" fontSize="5">SSL</text>
      <defs><ArrMarker id="tc5a" color="#F43F5E" /></defs>
    </Frame>
  );
}

// 6 — Breaker Block Retest Setup (Green & Pink)
export function TC6() {
  const pts: [number, number][] = [[2,106],[15,136],[24,111],[36,68],[47,86],[58,70],[68,90],[79,61],[90,29]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#14B8A6', '#E879F9')}
      <rect x={16} y={109} width={71} height={19} fill="#9FA8B3" fillOpacity="0.15" stroke="#9FA8B3" strokeWidth="0.5" rx="1" />
      <polyline points="68,97 76,115 87,77" fill="none" stroke="#14B8A6" strokeWidth="0.8" markerEnd="url(#tc6a)" />
      <defs><ArrMarker id="tc6a" color="#14B8A6" /></defs>
    </Frame>
  );
}

// 7 — Classic BOS (wide) - White Bullish & Red Bearish
export function TC7() {
  const pts: [number, number][] = [[23,121],[44,87],[62,94],[81,66],[101,101],[125,64],[133,67],[148,39],[170,72],[185,39],[201,44],[214,17]];
  return (
    <Frame w={243} h={141}>
      {buildCandles(pts, '#FBBF24', '#EF5350')}
      <line x1={82} y1={59} x2={121} y2={59} stroke="#E6E8EB" strokeWidth="0.7" strokeDasharray="2 1" />
      <text x={91} y={50} textAnchor="middle" fill="#E6E8EB" fontSize="5.5" fontWeight="600">Higher Highs</text>
      <text x={149} y={26} textAnchor="middle" fill="#E6E8EB" fontSize="5.5" fontWeight="600">Higher Highs</text>
      <line x1={125} y1={76} x2={169} y2={76} stroke="#E6E8EB" strokeWidth="0.7" strokeDasharray="2 1" />
      <text x={145} y={84} textAnchor="middle" fill="#E6E8EB" fontSize="5.5" fontWeight="600">BOS</text>
      <text x={104} y={111} textAnchor="middle" fill="#9FA8B3" fontSize="5">Higher Lows</text>
      <text x={207} y={59} textAnchor="middle" fill="#FBBF24" fontSize="5" fontWeight="600">Continuation</text>
    </Frame>
  );
}

// 8 — London Session Sweep & Displace (Purple & Amber)
export function TC8() {
  const pts: [number, number][] = [[2,77],[14,90],[36,44],[49,83],[57,115],[68,94],[81,139]];
  return (
    <Frame w={101} h={164}>
      {buildCandles(pts, '#A855F7', '#FBBF24')}
      <rect x={21} y={31} width={58} height={105} fill="#E6E8EB" fillOpacity="0.03" stroke="#2A343F" strokeWidth="0.4" />
      <text x={50} y={24} textAnchor="middle" fill="#9FA8B3" fontSize="5" fontWeight="600">London Session</text>
      <line x1={50} y1={45} x2={66} y2={86} stroke="#FBBF24" strokeWidth="0.8" markerEnd="url(#tc8a)" />
      <text x={87} y={62} textAnchor="middle" fill="#9FA8B3" fontSize="4.5">Sweep of</text>
      <text x={87} y={68} textAnchor="middle" fill="#9FA8B3" fontSize="4.5">Asia</text>
      <defs><ArrMarker id="tc8a" color="#FBBF24" /></defs>
    </Frame>
  );
}
