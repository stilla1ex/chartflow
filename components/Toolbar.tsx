'use client';

import { Project, DrawingObject, OHLC } from '@/lib/types';
import { generateId } from '@/lib/utils/id';

interface ToolbarProps {
  project: Project | null;
  onAddCandle?: (ohlc: OHLC) => void;
  onAddRectangle?: (drawing: DrawingObject) => void;
  onAddTrendline?: (drawing: DrawingObject) => void;
  onSelectTool?: (tool: string) => void;
}

const tools = [
  { id: 'select', name: 'Select', label: 'S' },
  { id: 'candle', name: 'Candle', label: 'C' },
  { id: 'trendline', name: 'Trendline', label: 'T' },
  { id: 'hline', name: 'H-Line', label: 'H' },
  { id: 'rectangle', name: 'Rectangle', label: 'R' },
  { id: 'text', name: 'Text', label: 'A' },
  { id: 'arrow', name: 'Arrow', label: '→' },
  { id: 'circle', name: 'Circle', label: '●' },
];

export function Toolbar({
  project,
  onAddCandle,
  onAddRectangle,
  onAddTrendline,
  onSelectTool,
}: ToolbarProps) {
  return (
    <div
      className="w-20 flex flex-col items-center py-4 gap-2 border-r"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onSelectTool?.(tool.id)}
          title={tool.name}
          className="w-12 h-12 font-bold flex items-center justify-center transition border"
          style={{
            backgroundColor: '#2a2a2a',
            color: '#ffffff',
            borderColor: '#333333',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#cc0000';
            e.currentTarget.style.borderColor = '#cc0000';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2a2a';
            e.currentTarget.style.borderColor = '#333333';
          }}
        >
          {tool.label}
        </button>
      ))}

      <div className="flex-1" />

      {/* Quick actions */}
      <button
        onClick={() => {
          onAddCandle?.({
            open: 1.0800,
            high: 1.0810,
            low: 1.0795,
            close: 1.0805,
          });
        }}
        title="Quick add candle"
        className="w-12 h-12 font-bold flex items-center justify-center transition"
        style={{
          backgroundColor: '#cc0000',
          color: '#ffffff',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#ff0000';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#cc0000';
        }}
      >
        +
      </button>
    </div>
  );
}
