'use client';

import { ViewMode } from '@/src/types/ui';
import { colors, sizing, typography, spacing } from '@/src/styles/designSystem';

interface TopBarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  projectTitle: string;
  aspectRatio: string;
  status: 'draft' | 'saved';
  currentTime: number;
  duration: number;
  fps: number;
  showPreview: boolean;
  onTogglePreview: () => void;
  onExport: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
}

const views: { label: string; value: ViewMode }[] = [
  { label: 'Dashboard', value: 'dashboard' },
  { label: 'Animation Editor', value: 'editor' },
  { label: 'Templates', value: 'templates' },
  { label: 'Export Studio', value: 'export' },
];

const formatTime = (ms: number) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const frames = Math.floor((ms % 1000) / (1000 / 30));
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(frames).padStart(2, '0')}`;
};

export function TopBar({
  currentView,
  onViewChange,
  projectTitle,
  aspectRatio,
  status,
  currentTime,
  duration,
  fps,
  showPreview,
  onTogglePreview,
  onExport,
  onUndo,
  onRedo,
}: TopBarProps) {
  return (
    <div
      style={{
        height: sizing.topBarHeight,
        backgroundColor: colors.appBg,
        borderBottom: `1px solid ${colors.border}`,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: spacing.lg,
        paddingRight: spacing.lg,
        gap: spacing.lg,
        fontFamily: typography.fontFamily,
        color: colors.textPrimary,
      }}
    >
      {/* Left: Branding + Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
        <div style={{ fontSize: '20px' }}>📈</div>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700 }}>ChartFlow</div>
          <div style={{ fontSize: '11px', color: colors.textTertiary }}>Bring market movements to life</div>
        </div>
      </div>

      {/* Project Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.sm, marginLeft: spacing.lg }}>
        <input
          type="text"
          value={projectTitle}
          readOnly
          style={{
            background: 'none',
            border: 'none',
            color: colors.textPrimary,
            fontSize: '13px',
            padding: `${spacing.xs} ${spacing.sm}`,
            outline: 'none',
            maxWidth: '200px',
            fontFamily: typography.fontFamily,
          }}
        />
        <span style={{ fontSize: '11px', color: colors.textTertiary }}>{aspectRatio}</span>
        <span style={{ fontSize: '11px', color: colors.textTertiary }}>
          {status === 'draft' ? '● Draft' : '✓ Saved'}
        </span>
      </div>

      {/* Center: View Tabs */}
      <div style={{ display: 'flex', gap: 0, marginLeft: 'auto', marginRight: 'auto' }}>
        {views.map((view) => (
          <button
            key={view.value}
            onClick={() => onViewChange(view.value)}
            style={{
              background: currentView === view.value ? colors.panelBg : 'none',
              border: 'none',
              color: currentView === view.value ? colors.textPrimary : colors.textSecondary,
              fontSize: '13px',
              fontWeight: 500,
              padding: `${spacing.sm} ${spacing.md}`,
              cursor: 'pointer',
              borderBottom: currentView === view.value ? `2px solid ${colors.bullish}` : 'none',
              fontFamily: typography.fontFamily,
              transition: 'all 0.2s',
            }}
          >
            {view.label}
          </button>
        ))}
      </div>

      {/* Timecode & Transport */}
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md }}>
        <span style={{ ...typography.mono, color: colors.textSecondary }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
        <span style={{ fontSize: '12px', color: colors.textTertiary }}>FPS: {fps}</span>
      </div>

      {/* Right: Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: spacing.md, marginLeft: spacing.lg }}>
        <button
          onClick={onTogglePreview}
          style={{
            background: showPreview ? colors.bullish : colors.panelBg,
            border: `1px solid ${colors.border}`,
            color: colors.textPrimary,
            padding: `${spacing.xs} ${spacing.md}`,
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 500,
            cursor: 'pointer',
            fontFamily: typography.fontFamily,
            transition: 'all 0.2s',
          }}
        >
          👁️ Preview
        </button>
        <button
          onClick={onExport}
          style={{
            background: colors.bearish,
            border: 'none',
            color: '#ffffff',
            padding: `${spacing.xs} ${spacing.md}`,
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: typography.fontFamily,
            transition: 'all 0.2s',
          }}
        >
          ↓ Export Video
        </button>
        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: colors.panelBg }} />
        <button style={{ background: 'none', border: 'none', color: colors.textSecondary, cursor: 'pointer' }}>
          ⚙️
        </button>
      </div>
    </div>
  );
}
