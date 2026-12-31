'use client';

import React from 'react';

// ── Helpers ──────────────────────────────────────────────────────────────────

function buildCandlesFromPath(pts: [number, number][], bullishColor = '#26A69A', bearishColor = '#EF5350') {
  const candles: React.ReactNode[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const mx = (x0 + x1) / 2;
    const bullish = y1 < y0;
    const color = bullish ? bullishColor : bearishColor;
    const bodyTop = Math.min(y0, y1);
    const bodyH = Math.max(Math.abs(y1 - y0), 1);
    const wickExtra = bodyH * 0.6;
    candles.push(
      <g key={i}>
        <line x1={mx} y1={bodyTop - wickExtra} x2={mx} y2={bodyTop + bodyH + wickExtra} stroke={color} strokeWidth="0.8" />
        <rect x={mx - 2} y={bodyTop} width={4} height={bodyH} fill={color} rx="0.3" />
      </g>
    );
  }
  return candles;
}

function Grid({ w, h, cols = 6, rows = 5 }: { w: number; h: number; cols?: number; rows?: number }) {
  const lines: React.ReactNode[] = [];
  for (let c = 1; c < cols; c++) {
    const x = (w / cols) * c;
    lines.push(<line key={`c${c}`} x1={x} y1={0} x2={x} y2={h} stroke="#2A343F" strokeWidth="0.5" />);
  }
  for (let r = 1; r < rows; r++) {
    const y = (h / rows) * r;
    lines.push(<line key={`r${r}`} x1={0} y1={y} x2={w} y2={y} stroke="#2A343F" strokeWidth="0.5" />);
  }
  return <g>{lines}</g>;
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

// ── Chart 1 — EUR/USD Liquidity Sweep ────────────────────────────────────────

export function Chart1() {
  const pts: [number, number][] = [[1,108],[7,93],[16,98],[22,80],[33,44],[39,56],[48,70],[57,42],[63,66],[68,95],[77,122]];
  return (
    <Frame w={108} h={165}>
      {buildCandlesFromPath(pts)}
      {/* BSL label + arrow */}
      <line x1={33} y1={34} x2={76} y2={34} stroke="#E6E8EB" strokeWidth="0.8" markerEnd="url(#arr1)" strokeDasharray="2 1" />
      <text x={52} y={28} textAnchor="middle" fill="#E6E8EB" fontSize="6" fontWeight="600">BSL</text>
      {/* Orange dashed line */}
      <line x1={21} y1={99} x2={63} y2={99} stroke="#F59E0B" strokeWidth="0.8" strokeDasharray="2 1" />
      {/* MSS white dashed */}
      <line x1={4} y1={112} x2={75} y2={112} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      <text x={38} y={110} textAnchor="middle" fill="#E6E8EB" fontSize="5">MSS</text>
      {/* FVG box */}
      <rect x={72} y={84} width={35} height={17} fill="#EBAFA6" fillOpacity="0.3" stroke="#EBAFA6" strokeWidth="0.6" rx="1" />
      <text x={89} y={94} textAnchor="middle" fill="#EBAFA6" fontSize="5" fontWeight="600">FVG</text>
      {/* Small arrow */}
      <line x1={39} y1={94} x2={45} y2={81} stroke="#F59E0B" strokeWidth="0.8" markerEnd="url(#arr1)" />
      {/* Dot */}
      <circle cx={63} cy={82} r={2} fill="#E6E8EB" />
      <defs>
        <marker id="arr1" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#E6E8EB" strokeWidth="0.8" />
        </marker>
      </defs>
    </Frame>
  );
}

// ── Chart 2 — XAUUSD BOS ─────────────────────────────────────────────────────

export function Chart2() {
  const pts: [number, number][] = [[3,137],[13,122],[22,101],[32,67],[40,83],[48,102],[58,84],[67,74],[75,84],[82,55],[96,27]];
  return (
    <Frame w={108} h={165}>
      {buildCandlesFromPath(pts)}
      {/* BOS label */}
      <text x={55} y={56} textAnchor="middle" fill="#E6E8EB" fontSize="6" fontWeight="600">BOS</text>
      <line x1={36} y1={66} x2={78} y2={66} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      {/* Pink zone */}
      <rect x={20} y={109} width={76} height={18} fill="#EF5350" fillOpacity="0.15" rx="1" />
      {/* Arrow */}
      <line x1={78} y1={105} x2={95} y2={63} stroke="#26A69A" strokeWidth="0.8" markerEnd="url(#arr2)" />
      <defs>
        <marker id="arr2" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#26A69A" strokeWidth="0.8" />
        </marker>
      </defs>
    </Frame>
  );
}

// ── Chart 3 — London Session FVG (wide) ──────────────────────────────────────

export function Chart3() {
  const pts: [number, number][] = [[2,72],[20,80],[30,76],[42,101],[68,82],[78,78],[90,100],[107,72],[122,52],[135,30],[145,45],[158,42],[168,68],[190,128],[202,112],[228,127],[236,112],[250,140]];
  return (
    <Frame w={321} h={158}>
      {buildCandlesFromPath(pts)}
      {/* Lighter band */}
      <rect x={97} y={0} width={108} height={158} fill="#E6E8EB" fillOpacity="0.03" />
      {/* FVG box */}
      <rect x={97} y={60} width={148} height={23} fill="#EBAFA6" fillOpacity="0.25" stroke="#EBAFA6" strokeWidth="0.6" rx="1" />
      <text x={211} y={71} textAnchor="middle" fill="#EBAFA6" fontSize="6" fontWeight="600">Fair Value Gap</text>
    </Frame>
  );
}

// ── Chart 4 — GBP/JPY Order Block ────────────────────────────────────────────

export function Chart4() {
  const pts: [number, number][] = [[3,90],[10,95],[23,132],[30,108],[40,92],[48,64],[56,70],[65,90],[73,88],[82,55],[97,22]];
  return (
    <Frame w={108} h={165}>
      {buildCandlesFromPath(pts)}
      {/* Zone */}
      <rect x={15} y={103} width={82} height={24} fill="#9FA8B3" fillOpacity="0.15" stroke="#9FA8B3" strokeWidth="0.5" rx="1" />
      {/* Arrow path */}
      <polyline points="73,82 81,101 95,60" fill="none" stroke="#26A69A" strokeWidth="0.8" markerEnd="url(#arr4)" />
      <defs>
        <marker id="arr4" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#26A69A" strokeWidth="0.8" />
        </marker>
      </defs>
    </Frame>
  );
}

// ── Chart 5 — BTC/USD Liquidity ───────────────────────────────────────────────

export function Chart5() {
  const pts: [number, number][] = [[2,70],[18,108],[33,50],[40,62],[50,100],[60,90],[70,115],[78,108],[88,75],[101,32]];
  return (
    <Frame w={108} h={165}>
      {buildCandlesFromPath(pts)}
      {/* Liquidity sweep label */}
      <text x={62} y={28} textAnchor="middle" fill="#E6E8EB" fontSize="5" fontWeight="600">Liquidity Sweep</text>
      <line x1={33} y1={39} x2={93} y2={39} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" />
      {/* Arrow */}
      <line x1={52} y1={63} x2={76} y2={86} stroke="#EF5350" strokeWidth="0.8" markerEnd="url(#arr5)" />
      {/* Equal lows */}
      <line x1={15} y1={124} x2={87} y2={124} stroke="#9FA8B3" strokeWidth="0.8" />
      <text x={51} y={133} textAnchor="middle" fill="#9FA8B3" fontSize="5">Equal Lows</text>
      <defs>
        <marker id="arr5" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
          <path d="M0 0 L4 2 L0 4" fill="none" stroke="#EF5350" strokeWidth="0.8" />
        </marker>
      </defs>
    </Frame>
  );
}

// ── Chart 6 — EUR/GBP CHOCH Multi-TF ─────────────────────────────────────────

function MiniTFChart({ pts, label, choch }: { pts: [number,number][]; label: string; choch?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <svg viewBox="0 0 75 145" style={{ width: 107, height: 207, borderRadius: 4, display: 'block' }}>
        <rect width={75} height={145} fill="#141C25" rx="3" />
        <Grid w={75} h={145} cols={4} rows={5} />
        {buildCandlesFromPath(pts)}
        {choch && (
          <>
            <text x={54} y={30} textAnchor="middle" fill="#E6E8EB" fontSize="5" fontWeight="600">CHOCH</text>
            <line x1={38} y1={41} x2={74} y2={41} stroke="#E6E8EB" strokeWidth="0.8" strokeDasharray="2 1" markerEnd="url(#arr6)" />
          </>
        )}
        <defs>
          <marker id="arr6" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto">
            <path d="M0 0 L4 2 L0 4" fill="none" stroke="#E6E8EB" strokeWidth="0.8" />
          </marker>
        </defs>
      </svg>
      <span style={{ fontSize: 11, color: '#77818B' }}>{label}</span>
    </div>
  );
}

export function Chart6() {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', justifyContent: 'center' }}>
      <MiniTFChart label="4H" pts={[[3,118],[12,122],[22,85],[33,82],[45,105],[65,125],[73,105]]} />
      <MiniTFChart label="3H" pts={[[3,95],[12,70],[30,50],[40,80],[52,105],[62,95],[72,60]]} />
      <MiniTFChart label="10M" pts={[[3,50],[12,85],[22,60],[33,52],[50,110],[60,115],[72,70]]} choch />
      <MiniTFChart label="15M" pts={[[3,60],[12,80],[32,45],[42,55],[62,25],[73,12]]} />
    </div>
  );
}
