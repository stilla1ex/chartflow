'use client';

import { colors, sizing, typography, spacing } from '@/src/styles/designSystem';

interface MotionEditorProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  playbackSpeed: number;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onSpeedChange: (speed: number) => void;
}

const tracks = [
  { id: 'audio', label: 'Audio', type: 'Voiceover — MSS Explanation.wav', items: 1 },
  { id: 'annotations', label: 'Annotations', type: 'Liquidity Line, MSS Line, FVG Highlight', items: 3 },
  { id: 'drawings', label: 'Drawings', type: 'Short Trade Overlay, Arrow Annotation', items: 2 },
  { id: 'candles', label: 'Candles', type: 'Sequential reveal (20 candles)', items: 20 },
  { id: 'camera', label: 'Camera', type: 'Pan & Zoom — Sweep to FVG', items: 1 },
];

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export function MotionEditor({
  currentTime,
  duration,
  isPlaying,
  playbackSpeed,
  onPlayPause,
  onSeek,
  onSpeedChange,
}: MotionEditorProps) {
  const timelineWidth = 800;
  const pixelsPerMs = timelineWidth / duration;
  const playheadX = currentTime * pixelsPerMs;

  return (
    <div
      style={{
        height: sizing.bottomBarHeight,
        backgroundColor: colors.appBg,
        borderTop: `1px solid ${colors.border}`,
        display: 'flex',
        flexDirection: 'column',
        fontFamily: typography.fontFamily,
        color: colors.textPrimary,
      }}
    >
      {/* Transport Controls */}
      <div
        style={{
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          gap: spacing.md,
          paddingLeft: spacing.lg,
          paddingRight: spacing.lg,
          borderBottom: `1px solid ${colors.border}`,
        }}
      >
        <button
          onClick={onPlayPause}
          style={{
            background: colors.panelBg,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
            padding: `${spacing.xs} ${spacing.md}`,
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 600,
            fontFamily: typography.fontFamily,
          }}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>

        <button
          style={{
            background: 'none',
            border: 'none',
            color: colors.textSecondary,
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          ⏮
        </button>
        <button style={{ background: 'none', border: 'none', color: colors.textSecondary, cursor: 'pointer', fontSize: '14px' }}>
          ⏭
        </button>
        <button style={{ background: 'none', border: 'none', color: colors.textSecondary, cursor: 'pointer', fontSize: '14px' }}>
          ⌲
        </button>

        <span style={{ fontSize: '12px', color: colors.textTertiary, fontFamily: typography.monospace }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <select
          value={playbackSpeed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          style={{
            background: colors.panelBg,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
            padding: `${spacing.xs} ${spacing.sm}`,
            borderRadius: '4px',
            fontSize: '11px',
            fontFamily: typography.fontFamily,
            cursor: 'pointer',
          }}
        >
          <option value={0.5}>Speed: 0.5x</option>
          <option value={1}>Speed: 1x</option>
          <option value={1.5}>Speed: 1.5x</option>
          <option value={2}>Speed: 2x</option>
        </select>

        <label style={{ display: 'flex', gap: spacing.sm, alignItems: 'center', fontSize: '11px', cursor: 'pointer' }}>
          <input type="checkbox" defaultChecked style={{ cursor: 'pointer' }} />
          Loop
        </label>
      </div>

      {/* Timeline Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {/* Track Labels (Left) */}
        <div
          style={{
            width: '140px',
            backgroundColor: colors.panelBg,
            borderRight: `1px solid ${colors.border}`,
            overflowY: 'auto',
            padding: spacing.sm,
          }}
        >
          {tracks.map((track) => (
            <div
              key={track.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: spacing.sm,
                height: '32px',
                fontSize: '11px',
                borderBottom: `1px solid ${colors.border}`,
                paddingBottom: spacing.xs,
                marginBottom: spacing.xs,
              }}
            >
              <span>👁</span>
              <span>🔒</span>
              <span>{track.label}</span>
            </div>
          ))}
        </div>

        {/* Timeline Ruler & Tracks (Right) */}
        <div
          style={{
            flex: 1,
            backgroundColor: colors.panelBgAlt,
            borderLeft: `1px solid ${colors.border}`,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Time Ruler */}
          <div
            style={{
              height: '24px',
              borderBottom: `1px solid ${colors.border}`,
              display: 'flex',
              paddingLeft: '8px',
              gap: '100px',
              fontSize: '10px',
              color: colors.textTertiary,
              fontFamily: typography.monospace,
            }}
          >
            {Array.from({ length: Math.ceil(duration / 2000) + 1 }).map((_, i) => (
              <div key={i} style={{ fontSize: '10px' }}>
                {formatTime(i * 2000)}
              </div>
            ))}
          </div>

          {/* Tracks */}
          <div style={{ overflowX: 'auto' }}>
            {tracks.map((track) => (
              <div
                key={track.id}
                style={{
                  height: '32px',
                  borderBottom: `1px solid ${colors.border}`,
                  paddingLeft: spacing.sm,
                  display: 'flex',
                  alignItems: 'center',
                  position: 'relative',
                  fontSize: '10px',
                  color: colors.textTertiary,
                }}
              >
                <span>{track.type}</span>
              </div>
            ))}
          </div>

          {/* Playhead */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: `${48 + playheadX}px`,
              width: '2px',
              height: '100%',
              backgroundColor: colors.bearish,
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    </div>
  );
}
