'use client';

import React from 'react';
import {
  MousePointer2, ChartCandlestick, Slash, Minus, Square,
  ArrowUpRight, Spline, Type, AlignJustify, Percent,
  CornerDownRight, Camera,
} from 'lucide-react';

// ── Custom glyphs ─────────────────────────────────────────────────────────────

function StructureGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="2" width="4" height="5" rx="0.5" />
      <rect x="6" y="5" width="4" height="5" rx="0.5" />
      <rect x="11" y="3" width="4" height="5" rx="0.5" />
      <text x="1.5" y="11.5" fontSize="3.5" fontWeight="700" fill="currentColor" stroke="none">BOS</text>
      <text x="6.5" y="14.5" fontSize="3" fontWeight="700" fill="currentColor" stroke="none">CHoCH</text>
    </svg>
  );
}

function FVGGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" strokeWidth="1.5">
      <rect x="1" y="4" width="14" height="8" rx="1" stroke="currentColor" />
      <text x="8" y="10" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="currentColor">FVG</text>
    </svg>
  );
}

function OBGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" strokeWidth="1.5">
      <rect x="1" y="4" width="14" height="8" rx="1" stroke="currentColor" />
      <text x="8" y="10" textAnchor="middle" fontSize="4.5" fontWeight="700" fill="currentColor">OB</text>
    </svg>
  );
}

// ── Tool definitions ──────────────────────────────────────────────────────────

interface ToolDef {
  id: string;
  label: string;
  Icon: React.FC<{ size?: number; strokeWidth?: number }>;
  dividerAfter?: boolean;
}

const TOOLS: ToolDef[] = [
  { id: 'select',       label: 'Select/Move',              Icon: (p) => <MousePointer2 {...p} /> },
  { id: 'candle',       label: 'Candlestick Builder',      Icon: (p) => <ChartCandlestick {...p} /> },
  { id: 'group',        label: 'Group Candle Generator',   Icon: (p) => <ChartCandlestick {...p} />, dividerAfter: true },
  { id: 'trendline',    label: 'Trendline',                Icon: (p) => <Slash {...p} /> },
  { id: 'hline',        label: 'Horizontal Line',          Icon: (p) => <Minus {...p} /> },
  { id: 'rect',         label: 'Rectangle & Zones',        Icon: (p) => <Square {...p} /> },
  { id: 'arrow',        label: 'Arrow',                    Icon: (p) => <ArrowUpRight {...p} /> },
  { id: 'path',         label: 'Path',                     Icon: (p) => <Spline {...p} /> },
  { id: 'text',         label: 'Text',                     Icon: (p) => <Type {...p} /> },
  { id: 'fib',          label: 'Fibonacci',                Icon: (p) => <AlignJustify {...p} /> },
  { id: 'position',     label: 'Long/Short Position',      Icon: (p) => <Percent {...p} />, dividerAfter: true },
  { id: 'structure',    label: 'Structure Annotations',    Icon: () => <StructureGlyph /> },
  { id: 'liquidity',    label: 'Liquidity Sweeps',         Icon: (p) => <CornerDownRight {...p} /> },
  { id: 'fvg',          label: 'Fair Value Gap (FVG)',     Icon: () => <FVGGlyph /> },
  { id: 'ob',           label: 'Order Block (OB)',         Icon: () => <OBGlyph /> },
  { id: 'camera',       label: 'Camera Focus / Spotlight', Icon: (p) => <Camera {...p} /> },
];

const css = `
  .tool-sidebar {
    width: 240px;
    flex-shrink: 0;
    background: #151A22;
    border-right: 1px solid #262D38;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 10px 12px;
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .tool-sidebar::-webkit-scrollbar { width: 4px; }
  .tool-sidebar::-webkit-scrollbar-track { background: transparent; }
  .tool-sidebar::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 2px; }

  .tool-row {
    width: 217px;
    height: 34px;
    display: flex;
    align-items: center;
    padding: 0 0 0 9px;
    gap: 10px;
    border-radius: 6px;
    cursor: pointer;
    background: transparent;
    border: none;
    color: #C9CED6;
    font-size: 13px;
    font-weight: 500;
    font-family: 'Inter', system-ui, sans-serif;
    transition: background 120ms, color 120ms;
    margin-bottom: 3px;
    text-align: left;
    white-space: nowrap;
  }

  .tool-row:hover:not(.tool-active) {
    background: #1E242D;
  }

  .tool-row.tool-active {
    background: #282F3A;
    color: #FFFFFF;
  }

  .tool-divider {
    height: 1px;
    background: #262D38;
    margin: 5px 0 8px;
    width: 217px;
  }

  .tool-icon {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: currentColor;
  }
`;

interface ToolSidebarProps {
  activeTool?: string;
  onToolChange?: (id: string) => void;
}

export function ToolSidebar({ activeTool = 'select', onToolChange }: ToolSidebarProps) {
  return (
    <>
      <style>{css}</style>
      <div className="tool-sidebar">
        {TOOLS.map((tool) => (
          <React.Fragment key={tool.id}>
            <button
              className={`tool-row${activeTool === tool.id ? ' tool-active' : ''}`}
              onClick={() => onToolChange?.(tool.id)}
            >
              <span className="tool-icon">
                <tool.Icon size={16} strokeWidth={1.5} />
              </span>
              {tool.label}
            </button>
            {tool.dividerAfter && <div className="tool-divider" />}
          </React.Fragment>
        ))}
      </div>
    </>
  );
}
