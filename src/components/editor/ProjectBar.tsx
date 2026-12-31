'use client';

import React from 'react';
import { PROJECT_METADATA } from '@/src/data/mockData';

export function ProjectBar({
  isPlaying,
  playheadPosition,
  onPlay,
  onSeek,
}: {
  isPlaying: boolean;
  playheadPosition: number;
  onPlay: () => void;
  onSeek: (time: number) => void;
}) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2);
    return `${mins.toString().padStart(2, '0')}:${secs.padStart(5, '0')}`;
  };

  return (
    <div
      className="flex items-center justify-between px-3 py-0 border-b"
      style={{
        backgroundColor: 'var(--color-app-chrome)',
        borderColor: 'var(--color-border)',
        height: '44px',
      }}
    >
      {/* Left: Project Info */}
      <div className="flex items-center gap-2">
        <div>
          <div className="font-semibold whitespace-nowrap" style={{ fontSize: '12px', color: 'var(--color-text-primary)' }}>
            {PROJECT_METADATA.name}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <span
              className="px-1.5 py-0.5 rounded text-xs whitespace-nowrap"
              style={{
                fontSize: '10px',
                color: 'var(--color-text-muted)',
                backgroundColor: 'var(--color-elevated)',
                border: '1px solid var(--color-border)',
              }}
            >
              {PROJECT_METADATA.format}
            </span>
            <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
              {PROJECT_METADATA.status}
            </span>
          </div>
        </div>

        {/* Undo/Redo */}
        <div className="flex gap-1 ml-2">
          <button
            className="p-1 hover:opacity-80 transition"
            style={{ 
              color: 'var(--color-text-muted)', 
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              minWidth: '20px',
            }}
            title="Undo"
          >
            ↶
          </button>
          <button
            className="p-1 opacity-50 transition"
            style={{ 
              color: 'var(--color-text-muted)', 
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'not-allowed',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              minWidth: '20px',
            }}
            title="Redo (disabled)"
          >
            ↷
          </button>
        </div>
      </div>

      {/* Center: Playback Controls */}
      <div className="flex items-center gap-2">
        {/* Play/Pause */}
        <button
          onClick={onPlay}
          className="p-1 hover:opacity-80 transition"
          style={{ 
            color: 'var(--color-text-primary)',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            minWidth: '20px',
          }}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        {/* Skip Back */}
        <button
          className="p-1 hover:opacity-80 transition"
          style={{ 
            color: 'var(--color-text-muted)',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            minWidth: '20px',
          }}
        >
          ⏮
        </button>

        {/* Timecode Display */}
        <div
          className="px-1.5 py-0.5 rounded border flex items-center gap-1"
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'var(--color-elevated)',
            fontSize: '11px',
            fontFamily: "'Inter', system-ui, sans-serif",
            fontVariantNumeric: 'tabular-nums',
            color: 'var(--color-text-primary)',
          }}
        >
          <input
            type="text"
            value={formatTime(playheadPosition)}
            onChange={(e) => {
              const parts = e.target.value.split(':');
              if (parts.length === 2) {
                const mins = parseInt(parts[0]) || 0;
                const secs = parseFloat(parts[1]) || 0;
                onSeek(mins * 60 + secs);
              }
            }}
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: 'var(--color-text-primary)',
              width: '44px',
              textAlign: 'center',
              fontVariantNumeric: 'tabular-nums',
              fontSize: '11px',
              fontFamily: "'Inter', system-ui, sans-serif",
            }}
          />
          <span style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums', fontSize: '10px' }}>
            / {formatTime(PROJECT_METADATA.duration.total)}
          </span>
        </div>

        {/* FPS */}
        <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
          FPS: {PROJECT_METADATA.fps}
        </span>
      </div>

      {/* Right: Action Buttons */}
      <div className="flex items-center gap-1">
        {/* Preview Button */}
        <button
          className="px-2 py-1 rounded border flex items-center gap-1 transition text-xs whitespace-nowrap"
          style={{
            borderColor: 'var(--color-border)',
            backgroundColor: 'transparent',
            color: 'var(--color-text-primary)',
            fontSize: '11px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--color-elevated)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <span style={{ fontSize: '12px' }}>▶</span>
          Preview
        </button>

        {/* Export Button */}
        <button
          className="px-2 py-1 rounded flex items-center gap-1 transition text-xs font-medium whitespace-nowrap"
          style={{
            backgroundColor: 'var(--color-text-primary)',
            color: 'var(--color-canvas-stage)',
            fontSize: '11px',
            cursor: 'pointer',
            border: 'none',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = '0.9';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = '1';
          }}
        >
          <span style={{ fontSize: '12px' }}>⬆</span>
          Export Video
        </button>

        {/* Users Icon */}
        <button
          className="p-1 hover:opacity-80 transition"
          style={{ 
            color: 'var(--color-text-muted)',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            minWidth: '20px',
          }}
        >
          👥
        </button>
      </div>
    </div>
  );
}
