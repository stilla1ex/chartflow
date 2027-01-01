'use client';

import React from 'react';

// Pixel-perfect SVG icons for each tool (16px viewBox, strokeWidth 1.5)
const TOOL_ICONS: Record<string, React.ReactNode> = {
  'Select/Move': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <path d="M2 2L12 12M12 2L2 12M8 1L8 15M1 8L15 8" />
    </svg>
  ),
  'Candlestick Builder': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="8" y1="2" x2="8" y2="14" />
      <rect x="5" y="6" width="6" height="6" />
    </svg>
  ),
  'Group Candle Generator': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="4" y1="2" x2="4" y2="14" />
      <rect x="2" y="6" width="4" height="6" />
      <line x1="12" y1="3" x2="12" y2="13" />
      <rect x="10" y="7" width="4" height="5" />
    </svg>
  ),
  'Trendline': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="2" y1="12" x2="14" y2="4" />
      <circle cx="2" cy="12" r="1.5" fill="currentColor" />
      <circle cx="14" cy="4" r="1.5" fill="currentColor" />
    </svg>
  ),
  'Horizontal Line': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="2" y1="8" x2="14" y2="8" />
      <circle cx="8" cy="8" r="1.5" fill="currentColor" />
    </svg>
  ),
  'Rectangle & Zones': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <rect x="3" y="4" width="10" height="8" />
    </svg>
  ),
  'Arrow': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="3" y1="13" x2="13" y2="3" />
      <path d="M13 3L10 5M13 3L11 1" />
    </svg>
  ),
  'Path': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <path d="M2 10Q6 2 10 4T14 12" />
    </svg>
  ),
  'Text': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <path d="M4 3H12M6 3V12M10 3V12M4 12H12" />
    </svg>
  ),
  'Fibonacci': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="2" y1="3" x2="14" y2="3" />
      <line x1="2" y1="6" x2="14" y2="6" />
      <line x1="2" y1="9" x2="14" y2="9" />
      <line x1="2" y1="12" x2="14" y2="12" />
    </svg>
  ),
  'Long/Short Position': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <line x1="2" y1="8" x2="14" y2="8" />
      <line x1="8" y1="3" x2="8" y2="13" />
      <circle cx="2" cy="8" r="1" fill="currentColor" />
      <circle cx="14" cy="8" r="1" fill="currentColor" />
    </svg>
  ),
  'Structure Annotations': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <rect x="2" y="2" width="3" height="12" />
      <rect x="6" y="4" width="3" height="10" />
      <rect x="10" y="3" width="3" height="11" />
    </svg>
  ),
  'Liquidity Sweeps': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <path d="M2 8L10 8M10 8L8 6M10 8L8 10" />
      <line x1="2" y1="2" x2="2" y2="14" />
    </svg>
  ),
  'Fair Value Gap (FVG)': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <rect x="4" y="6" width="8" height="4" />
      <text x="8" y="10" fontSize="6" textAnchor="middle" fill="currentColor" fontWeight="600">
        FVG
      </text>
    </svg>
  ),
  'Order Block (OB)': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <rect x="4" y="6" width="8" height="4" />
      <text x="8" y="10" fontSize="6" textAnchor="middle" fill="currentColor" fontWeight="600">
        OB
      </text>
    </svg>
  ),
  'Camera Focus / Spotlight': (
    <svg viewBox="0 0 16 16" width="14" height="14" strokeWidth="1.5" stroke="currentColor" fill="none">
      <rect x="3" y="4" width="10" height="8" rx="1" />
      <circle cx="8" cy="8" r="3" />
    </svg>
  ),
};

const TOOL_GROUPS = [
  {
    id: 'selection',
    tools: [
      { id: 'Select/Move', label: 'Select/Move', status: 'ready' },
      { id: 'Candlestick Builder', label: 'Candlestick Builder', status: 'ready' },
      { id: 'Group Candle Generator', label: 'Group Candle Generator', status: 'coming-soon' },
    ],
  },
  {
    id: 'drawing',
    tools: [
      { id: 'Trendline', label: 'Trendline', status: 'coming-soon' },
      { id: 'Horizontal Line', label: 'Horizontal Line', status: 'coming-soon' },
      { id: 'Rectangle & Zones', label: 'Rectangle & Zones', status: 'coming-soon' },
      { id: 'Arrow', label: 'Arrow', status: 'coming-soon' },
      { id: 'Path', label: 'Path', status: 'coming-soon' },
      { id: 'Text', label: 'Text', status: 'coming-soon' },
      { id: 'Fibonacci', label: 'Fibonacci', status: 'coming-soon' },
      { id: 'Long/Short Position', label: 'Long/Short Position', status: 'coming-soon' },
    ],
  },
  {
    id: 'annotations',
    tools: [
      { id: 'Structure Annotations', label: 'Structure Annotations', status: 'coming-soon' },
      { id: 'Liquidity Sweeps', label: 'Liquidity Sweeps', status: 'coming-soon' },
      { id: 'Fair Value Gap (FVG)', label: 'Fair Value Gap (FVG)', status: 'coming-soon' },
      { id: 'Order Block (OB)', label: 'Order Block (OB)', status: 'coming-soon' },
      { id: 'Camera Focus / Spotlight', label: 'Camera Focus / Spotlight', status: 'coming-soon' },
    ],
  },
];

const styles = `
  .left-toolbar {
    display: flex;
    flex-direction: column;
    width: 240px;
    height: 100%;
    background-color: #1A212B;
    border-right: 1px solid #1A1F2E;
    overflow: hidden;
    padding: 0;
    flex-shrink: 0;
  }

  .left-toolbar::-webkit-scrollbar {
    width: 4px;
  }

  .left-toolbar::-webkit-scrollbar-track {
    background: transparent;
  }

  .left-toolbar::-webkit-scrollbar-thumb {
    background: #2A3042;
    border-radius: 2px;
  }

  .left-toolbar::-webkit-scrollbar-thumb:hover {
    background: #3A4052;
  }

  .toolbar-group {
    display: flex;
    flex-direction: column;
  }

  .toolbar-group:not(:first-child) {
    border-top: 1px solid #1A1F2E;
  }

  .toolbar-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
    background-color: transparent;
    border: none;
    cursor: pointer;
    transition: all 120ms ease;
    color: #7C8FA3;
    font-size: 13px;
    font-weight: 500;
    text-align: left;
    white-space: nowrap;
    line-height: 1.4;
  }

  .toolbar-item:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .toolbar-item:disabled:hover {
    background-color: transparent;
    color: #7C8FA3;
  }

  .toolbar-status-badge {
    font-size: 10px;
    color: #9BA5B8;
    margin-left: auto;
    padding: 2px 6px;
    background-color: rgba(155, 165, 184, 0.1);
    border-radius: 3px;
    white-space: nowrap;
  }

  .toolbar-item.active {
    background-color: #2A313C;
    color: #E2E8F0;
  }

  .toolbar-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 14px;
    min-height: 14px;
    flex-shrink: 0;
    color: currentColor;
  }

  .toolbar-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
  }
`;

export function LeftToolbar({
  activeTool = 'Select/Move',
  onSelectTool,
}: {
  activeTool?: string;
  onSelectTool?: (toolId: string) => void;
}) {
  const handleToolClick = (toolId: string) => {
    onSelectTool?.(toolId);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="left-toolbar">
        {TOOL_GROUPS.map((group) => (
          <div key={group.id} className="toolbar-group">
            {group.tools.map((tool) => (
              <button
                key={tool.id}
                className={`toolbar-item ${activeTool === tool.id ? 'active' : ''}`}
                onClick={() => tool.status === 'ready' && handleToolClick(tool.id)}
                disabled={tool.status === 'coming-soon'}
                title={tool.status === 'coming-soon' ? 'Coming soon' : tool.label}
              >
                <div className="toolbar-icon">{TOOL_ICONS[tool.id]}</div>
                <div className="toolbar-label">{tool.label}</div>
                {tool.status === 'coming-soon' && <div className="toolbar-status-badge">Coming soon</div>}
              </button>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
