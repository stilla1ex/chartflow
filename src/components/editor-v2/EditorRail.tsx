'use client';

import React from 'react';
import {
  Image,
  Music,
  Type,
  Sticker,
  Sparkles,
  ArrowRightLeft,
  Filter,
  Layers,
  CandlestickChart,
  FolderOpen,
} from 'lucide-react';

export type RailTool =
  | 'media'
  | 'audio'
  | 'text'
  | 'stickers'
  | 'effects'
  | 'transitions'
  | 'filters'
  | 'smc-overlays'
  | 'candle-builder'
  | 'library';

interface EditorRailProps {
  activeTool: RailTool | null;
  onToolChange: (tool: RailTool) => void;
}

interface RailItem {
  id: RailTool;
  icon: React.ElementType;
  label: string;
}

const railItems: RailItem[] = [
  { id: 'media', icon: Image, label: 'Media' },
  { id: 'audio', icon: Music, label: 'Audio' },
  { id: 'text', icon: Type, label: 'Text' },
  { id: 'stickers', icon: Sticker, label: 'Stickers' },
  { id: 'effects', icon: Sparkles, label: 'Effects' },
  { id: 'transitions', icon: ArrowRightLeft, label: 'Transitions' },
  { id: 'filters', icon: Filter, label: 'Filters' },
  { id: 'smc-overlays', icon: Layers, label: 'SMC Overlays' },
  { id: 'candle-builder', icon: CandlestickChart, label: 'Candle Builder' },
  { id: 'library', icon: FolderOpen, label: 'Library' },
];

export function EditorRail({ activeTool, onToolChange }: EditorRailProps) {
  return (
    <div
      style={{
        width: '56px',
        background: '#17191D',
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        padding: '8px 0',
        gap: '2px',
        flexShrink: 0,
        overflow: 'hidden',
      }}
      role="navigation"
      aria-label="Tool rail"
    >
      {railItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTool === item.id;

        return (
          <button
            key={item.id}
            onClick={() => onToolChange(item.id)}
            style={{
              width: '100%',
              minHeight: '52px',
              padding: '6px 4px',
              background: isActive ? 'rgba(0, 255, 204, 0.12)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              color: isActive ? '#00FFCC' : '#8A9099',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              outline: 'none',
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = '#272B31';
                e.currentTarget.style.color = '#E8EAED';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#8A9099';
              }
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #00FFCC';
              e.currentTarget.style.outlineOffset = '2px';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
            aria-label={item.label}
            aria-pressed={isActive}
          >
            <Icon size={20} strokeWidth={2} />
            <span
              style={{
                fontSize: '10px',
                fontWeight: 500,
                textAlign: 'center',
                lineHeight: 1.2,
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
