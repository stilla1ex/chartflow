'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Settings, Grid3X3, ChartCandlestick, Download, Keyboard,
  Volume2, Database, ChevronDown, Link, RotateCcw, Save,
} from 'lucide-react';
import { settingsService } from '../../services/settingsService';
import { type Settings as SettingsType } from '@chartflow/shared';

// ── Styles ────────────────────────────────────────────────────────────────────

const css = `
  .stg-root {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #0D101A;
    font-family: 'Inter', system-ui, sans-serif;
  }

  /* ── Sidebar ── */
  .stg-sidebar {
    width: 272px;
    flex-shrink: 0;
    background: #121A23;
    border-right: 1px solid #262F3B;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .stg-sidebar-title {
    font-size: 17px;
    font-weight: 500;
    color: #E6E8EB;
    padding: 24px 16px 16px;
  }

  .stg-sidebar-divider {
    height: 1px;
    background: #262F3B;
    margin: 0;
  }

  .stg-nav-items {
    display: flex;
    flex-direction: column;
    padding: 12px 12px 0;
    gap: 2px;
  }

  .stg-nav-item {
    width: 248px;
    height: 37px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    color: #9FA8B3;
    cursor: pointer;
    background: transparent;
    border: none;
    transition: background 150ms, color 150ms;
    position: relative;
    text-align: left;
  }

  .stg-nav-item.active {
    background: #202936;
    color: #E6E8EB;
  }

  .stg-nav-item.active::before {
    content: '';
    position: absolute;
    left: -12px;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 20px;
    background: #21A77C;
    border-radius: 0 2px 2px 0;
  }

  .stg-nav-item:hover:not(.active) {
    background: #182028;
    color: #E6E8EB;
  }

  .stg-sidebar-bottom {
    margin-top: auto;
    padding: 16px;
  }

  .stg-version-label { font-size: 12px; color: #77818B; line-height: 1.6; }

  .stg-storage-bar-wrap {
    width: 100%; height: 4px;
    background: #262F3B; border-radius: 2px; margin: 8px 0 4px;
  }
  .stg-storage-bar-fill {
    width: 42%; height: 100%;
    background: #C3CAD3; border-radius: 2px;
  }

  /* ── Main ── */
  .stg-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .stg-header {
    padding: 20px 24px 16px;
    border-bottom: 1px solid #262F3B;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-shrink: 0;
  }

  .stg-header-text {}
  .stg-header-title { font-size: 20px; font-weight: 600; color: #E6E8EB; margin-bottom: 4px; }
  .stg-header-sub { font-size: 14px; color: #77818B; }

  .stg-header-actions { display: flex; align-items: center; gap: 13px; flex-shrink: 0; }

  .stg-btn-outlined {
    display: flex; align-items: center; gap: 7px;
    height: 37px; padding: 0 14px;
    background: transparent; color: #E6E8EB;
    font-size: 13px; font-weight: 500;
    border: 1px solid #262F3B; border-radius: 6px; cursor: pointer;
    transition: background 150ms; white-space: nowrap;
  }
  .stg-btn-outlined:hover { background: #182028; }
  .stg-btn-outlined:disabled { opacity: 0.5; cursor: not-allowed; }

  .stg-btn-primary {
    display: flex; align-items: center; gap: 7px;
    height: 37px; padding: 0 16px;
    background: #D7DDE4; color: #0D101A;
    font-size: 13px; font-weight: 600;
    border: none; border-radius: 6px; cursor: pointer;
    transition: filter 150ms; white-space: nowrap;
  }
  .stg-btn-primary:hover { filter: brightness(1.08); }
  .stg-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

  /* ── Scroll area ── */
  .stg-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .stg-scroll::-webkit-scrollbar { width: 5px; }
  .stg-scroll::-webkit-scrollbar-track { background: transparent; }
  .stg-scroll::-webkit-scrollbar-thumb { background: #262F3B; border-radius: 3px; }

  .stg-state-message {
    padding: 12px 16px; border-radius: 6px; font-size: 13px;
  }
  .stg-state-loading { background: #1A242C; color: #9FA8B3; }
  .stg-state-error { background: rgba(255, 107, 107, 0.1); color: #FF6B6B; }
  .stg-state-success { background: rgba(33, 167, 124, 0.1); color: #21A77C; }

  /* ── Cards ── */
  .stg-card {
    background: #141C25;
    border: 1px solid #262F3B;
    border-radius: 8px;
    padding: 23px;
  }

  .stg-card-title {
    font-size: 16px; font-weight: 500; color: #E6E8EB;
    margin-bottom: 20px;
  }

  .stg-row {
    display: flex;
    align-items: flex-start;
    gap: 24px;
    flex-wrap: nowrap;
  }

  .stg-row + .stg-row { margin-top: 20px; }

  /* ── Field group ── */
  .stg-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .stg-label {
    font-size: 14px; font-weight: 500; color: #E6E8EB;
  }

  .stg-help {
    font-size: 12px; color: #77818B; line-height: 1.4; max-width: 320px;
  }

  /* ── Custom select ── */
  .stg-select-wrap {
    position: relative;
  }

  .stg-select-btn {
    display: flex; align-items: center; justify-content: space-between;
    height: 34px; padding: 0 10px;
    background: #1A222D; border: 1px solid #262F3B; border-radius: 5px;
    color: #E6E8EB; font-size: 13px; cursor: pointer;
    transition: border-color 150ms; gap: 8px; white-space: nowrap;
  }
  .stg-select-btn.open { background: #27303D; border-color: #3A444F; }
  .stg-select-btn:hover:not(.open) { border-color: #3A444F; }

  .stg-dropdown {
    position: absolute;
    top: calc(100% + 4px); left: 0;
    background: #182028; border: 1px solid #262F3B; border-radius: 6px;
    overflow: hidden; z-index: 100;
    min-width: 100%;
  }

  .stg-option {
    display: flex; align-items: center;
    height: 34px; padding: 0 12px;
    font-size: 13px; color: #9FA8B3;
    cursor: pointer; transition: background 100ms;
  }
  .stg-option:hover, .stg-option.highlighted { background: #27303D; color: #E6E8EB; }

  /* ── Segmented control ── */
  .stg-seg {
    display: flex;
  }

  .stg-seg-btn {
    height: 34px; padding: 0 14px;
    background: #1A222D; border: 1px solid #262F3B;
    color: #9FA8B3; font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all 150ms;
    white-space: nowrap;
  }
  .stg-seg-btn:first-child { border-radius: 5px 0 0 5px; }
  .stg-seg-btn:last-child  { border-radius: 0 5px 5px 0; }
  .stg-seg-btn:not(:first-child) { border-left: none; }
  .stg-seg-btn.active { background: #27303D; color: #E6E8EB; border-color: #3A444F; z-index: 1; position: relative; }
  .stg-seg-btn:hover:not(.active) { background: #1E2834; color: #E6E8EB; }

  /* ── Toggle ── */
  .stg-toggle-row { display: flex; align-items: center; gap: 10px; }

  .stg-toggle {
    width: 36px; height: 20px; border-radius: 10px;
    background: #262F3B; cursor: pointer;
    position: relative; transition: background 200ms; flex-shrink: 0;
  }
  .stg-toggle.on { background: #21A77C; }
  .stg-toggle-knob {
    position: absolute; top: 3px; left: 3px;
    width: 14px; height: 14px; border-radius: 50%;
    background: #E6E8EB; transition: left 200ms;
  }
  .stg-toggle.on .stg-toggle-knob { left: 19px; }

  .stg-toggle-label { font-size: 13px; color: #9FA8B3; }

  /* ── Color swatch input ── */
  .stg-color-input {
    display: flex; align-items: center; gap: 8px;
    height: 34px; padding: 0 8px;
    background: #1A222D; border: 1px solid #262F3B; border-radius: 5px;
    white-space: nowrap;
  }
  .stg-swatch {
    width: 18px; height: 18px; border-radius: 3px; flex-shrink: 0;
    border: 1px solid rgba(255,255,255,0.1);
  }
  .stg-color-hex {
    background: transparent; border: none;
    color: #E6E8EB; font-size: 12px; font-family: 'JetBrains Mono', monospace;
    width: 70px; outline: none;
  }

  /* ── Slider ── */
  .stg-slider-wrap { display: flex; flex-direction: column; gap: 4px; }
  .stg-slider {
    appearance: none; -webkit-appearance: none;
    height: 4px; border-radius: 2px; outline: none; cursor: pointer;
    background: linear-gradient(to right, #C3CAD3 50%, #262F3B 50%);
  }
  .stg-slider::-webkit-slider-thumb {
    appearance: none; width: 14px; height: 14px;
    border-radius: 50%; background: #C3CAD3; cursor: pointer;
  }
  .stg-slider::-moz-range-thumb {
    width: 14px; height: 14px;
    border-radius: 50%; background: #C3CAD3; cursor: pointer; border: none;
  }
  .stg-slider-marks {
    display: flex; justify-content: space-between;
    font-size: 11px; color: #77818B;
  }

  /* ── Text input ── */
  .stg-input {
    height: 34px; padding: 0 10px;
    background: #1A222D; border: 1px solid #262F3B; border-radius: 5px;
    color: #E6E8EB; font-size: 13px; outline: none;
    transition: border-color 150ms;
  }
  .stg-input:focus { border-color: #3A444F; }
  .stg-input:read-only { background: #1A222D; color: #77818B; }

  /* ── Checkbox ── */
  .stg-checkbox-row { display: flex; align-items: center; gap: 8px; cursor: pointer; }
  .stg-checkbox {
    width: 15px; height: 15px; border-radius: 3px;
    border: 1.5px solid #262F3B; background: #1A222D;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .stg-checkbox.checked { background: #21A77C; border-color: #21A77C; }
  .stg-checkbox-lbl { font-size: 13px; color: #9FA8B3; }

  /* ── Keyboard shortcut table ── */
  .stg-tables { display: flex; gap: 24px; }
  .stg-table { flex: 1; border: 1px solid #262F3B; border-radius: 6px; overflow: hidden; }
  .stg-table-head {
    display: grid; grid-template-columns: 2fr 1.5fr 1fr;
    background: #212A37;
    padding: 0 16px;
  }
  .stg-table-head-cell {
    height: 37px; display: flex; align-items: center;
    font-size: 12px; font-weight: 600; color: #9FA8B3;
  }
  .stg-table-row {
    display: grid; grid-template-columns: 2fr 1.5fr 1fr;
    padding: 0 16px; border-top: 1px solid #262F3B;
  }
  .stg-table-cell {
    height: 37px; display: flex; align-items: center;
    font-size: 13px; color: #9FA8B3;
  }
  .stg-table-cell.cmd { color: #E6E8EB; font-weight: 500; }
  .stg-kbd {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 2px 6px; background: #1A222D; border: 1px solid #262F3B;
    border-radius: 4px; font-size: 11px; color: #E6E8EB;
    font-family: 'JetBrains Mono', monospace;
  }
`;

// ── Custom Select ─────────────────────────────────────────────────────────────

function CustomSelect({
  value, options, width, onChange, zIndex = 10,
}: {
  value: string; options: string[]; width: number;
  onChange: (v: string) => void; zIndex?: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="stg-select-wrap" style={{ width, zIndex }}>
      <div
        className={`stg-select-btn${open ? ' open' : ''}`}
        style={{ width }}
        onClick={() => setOpen(o => !o)}
      >
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
        <ChevronDown size={13} strokeWidth={1.5} style={{ color: '#77818B', flexShrink: 0 }} />
      </div>
      {open && (
        <div className="stg-dropdown" style={{ width }}>
          {options.map(opt => (
            <div
              key={opt}
              className={`stg-option${opt === value ? ' highlighted' : ''}`}
              onClick={() => { onChange(opt); setOpen(false); }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

interface SettingsViewProps {
  onClose?: () => void;
}

export function SettingsView({ onClose }: SettingsViewProps) {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('General');
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await settingsService.getSettings();
        setSettings(data);
      } catch (err: any) {
        if (err?.status === 401) {
          router.push('/signin');
          return;
        }
        setError(err?.message || 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    loadSettings();
  }, [router]);

  const handleSave = async () => {
    if (!settings) return;
    try {
      setSaving(true);
      setSaveMessage(null);
      await settingsService.updateSettings(settings);
      setSaveMessage('Settings saved successfully');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      if (err?.status === 401) {
        router.push('/signin');
        return;
      }
      setError(err?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      setSaving(true);
      setError(null);
      const data = await settingsService.resetSettings();
      setSettings(data);
      setSaveMessage('Settings reset to defaults');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      if (err?.status === 401) {
        router.push('/signin');
        return;
      }
      setError(err?.message || 'Failed to reset settings');
    } finally {
      setSaving(false);
    }
  };

  const set = (key: keyof SettingsType, val: any) =>
    setSettings(prev => prev ? { ...prev, [key]: val } : null);

  const navItems = [
    { id: 'General',            Icon: Settings },
    { id: 'Canvas & Grid',      Icon: Grid3X3 },
    { id: 'Candle Defaults',    Icon: ChartCandlestick },
    { id: 'Export Presets',     Icon: Download },
    { id: 'Keyboard Shortcuts', Icon: Keyboard },
    { id: 'Audio & Recording',  Icon: Volume2 },
    { id: 'Storage & Account',  Icon: Database },
  ];

  const leftShortcuts = [
    { cmd: 'Play / Pause Animation', key: 'Space',     cat: 'Playback' },
    { cmd: 'Select Tool',            key: 'V',         cat: 'Tools' },
    { cmd: 'Add New Candle',         key: 'C',         cat: 'Candles' },
    { cmd: 'Draw Trendline',         key: 'T',         cat: 'Drawing' },
  ];

  const rightShortcuts = [
    { cmd: 'Draw Trendline',       key: 'T',                        cat: 'Drawing' },
    { cmd: 'Create Zone / Rectangle', key: 'R',                     cat: 'Drawing' },
    { cmd: 'Undo / Redo Action',   key: 'Ctrl/Cmd + Z / Shift + Z', cat: 'History' },
    { cmd: 'Zoom Canvas In / Out', key: '+ / - (or Scroll)',        cat: 'Viewport' },
  ];

  const sliderBg = (pct: number) =>
    `linear-gradient(to right, #C3CAD3 ${pct}%, #262F3B ${pct}%)`;

  return (
    <>
      <style>{css}</style>
      <div className="stg-root">
        {/* ── Sidebar ── */}
        <div className="stg-sidebar">
          <div className="stg-sidebar-title">Settings &amp; Preferences</div>
          <div className="stg-sidebar-divider" />
          <div className="stg-nav-items">
            {navItems.map(({ id, Icon }) => (
              <button
                key={id}
                className={`stg-nav-item${activeSection === id ? ' active' : ''}`}
                onClick={() => setActiveSection(id)}
              >
                <Icon size={16} strokeWidth={1.5} />
                {id}
              </button>
            ))}
          </div>
          <div className="stg-sidebar-bottom">
            <div className="stg-sidebar-divider" style={{ marginBottom: 12 }} />
            <div className="stg-version-label">Client Version v1.4.2</div>
            <div className="stg-version-label">Workspace: Personal</div>
            <div className="stg-storage-bar-wrap">
              <div className="stg-storage-bar-fill" />
            </div>
            <div className="stg-version-label">Storage: 42% of 5GB used</div>
          </div>
        </div>

        {/* ── Main ── */}
        <div className="stg-main">
          {/* Header */}
          <div className="stg-header">
            <div className="stg-header-text">
              <div className="stg-header-title">General &amp; Canvas Settings</div>
              <div className="stg-header-sub">Configure default workspace preferences, charting rules, and keyboard shortcuts.</div>
            </div>
            <div className="stg-header-actions">
              <button className="stg-btn-outlined" onClick={handleReset} disabled={saving || loading || !settings}>
                <RotateCcw size={14} strokeWidth={1.5} />
                Reset to Defaults
              </button>
              <button className="stg-btn-primary" onClick={handleSave} disabled={saving || loading || !settings}>
                <Save size={14} strokeWidth={1.5} />
                Save Changes
              </button>
            </div>
          </div>

          {/* Scroll area */}
          <div className="stg-scroll">

            {loading && (
              <div className="stg-state-message stg-state-loading">Loading settings...</div>
            )}

            {error && (
              <div className="stg-state-message stg-state-error">{error}</div>
            )}

            {saveMessage && (
              <div className="stg-state-message stg-state-success">{saveMessage}</div>
            )}

            {settings && activeSection === 'General' && (
              <>
                {/* ── Card 1: General Preferences ── */}
                <div className="stg-card">
                  <div className="stg-card-title">General Preferences</div>
                  <div className="stg-row">
                    {/* Autosave */}
                    <div className="stg-field" style={{ width: 370, flexShrink: 0, position: 'relative', zIndex: 20 }}>
                      <div className="stg-label">Autosave Interval</div>
                      <CustomSelect
                        value={
                          settings.autoSaveIntervalMs === 60000 ? 'Every 1 minute' :
                          settings.autoSaveIntervalMs === 120000 ? 'Every 2 minutes' :
                          settings.autoSaveIntervalMs === 300000 ? 'Every 5 minutes' : 'Every 2 minutes'
                        }
                        options={['Every 1 minute', 'Every 2 minutes', 'Every 5 minutes']}
                        width={370}
                        onChange={v => set('autoSaveIntervalMs', 
                          v === 'Every 1 minute' ? 60000 : 
                          v === 'Every 2 minutes' ? 120000 : 300000
                        )}
                        zIndex={20}
                      />
                    </div>

                    {/* Frame Rate */}
                    <div className="stg-field" style={{ flex: 1 }}>
                      <div className="stg-label">Default Project Frame Rate</div>
                      <div className="stg-seg">
                        {[24, 30, 50, 60].map(f => (
                          <button key={f} className={`stg-seg-btn${settings.defaultFps === f ? ' active' : ''}`}
                            onClick={() => set('defaultFps', f)}>{f} FPS</button>
                        ))}
                      </div>
                    </div>

                    {/* Theme Mode */}
                    <div className="stg-field" style={{ flex: 1 }}>
                      <div className="stg-label">Theme Mode</div>
                      <div className="stg-seg">
                        {['Dark (Workstation)', 'True Black', 'High Contrast'].map(t => (
                          <button key={t} className={`stg-seg-btn${settings.theme === 'dark' && t === 'Dark (Workstation)' ? ' active' : ''}`}
                            onClick={() => set('theme', t === 'Dark (Workstation)' ? 'dark' : 'light')}>{t}</button>
                        ))}
                      </div>
                    </div>

                    {/* OHLC Validation */}
                    <div className="stg-field" style={{ width: 300, flexShrink: 0 }}>
                      <div className="stg-label">Auto-calculate OHLC Validations</div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 4 }}>
                        <div className={`stg-toggle${settings.ohlcValidation ? ' on' : ''}`}
                          onClick={() => set('ohlcValidation', !settings.ohlcValidation)} style={{ marginTop: 2 }}>
                          <div className="stg-toggle-knob" />
                        </div>
                        <div className="stg-help">Enforce high &gt;= open/close and low &lt;= open/close on manual candle adjustments.</div>
                      </div>
                    </div>
                  </div>

                  {/* Timeline snap row */}
                  <div className="stg-row">
                    <div className="stg-field" style={{ width: 370, flexShrink: 0 }}>
                      <div className="stg-label">Timeline Snap-to-Grid</div>
                      <div className="stg-toggle-row" style={{ marginTop: 2 }}>
                        <div className={`stg-toggle${settings.timelineSnapToGrid ? ' on' : ''}`}
                          onClick={() => set('timelineSnapToGrid', !settings.timelineSnapToGrid)}>
                          <div className="stg-toggle-knob" />
                        </div>
                        <span className="stg-toggle-label">Snap timeline clips to grid markers while dragging.</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Card 2: Candle & Styling Defaults ── */}
                <div className="stg-card">
                  <div className="stg-card-title">Candle &amp; Styling Defaults</div>
                  <div className="stg-row" style={{ alignItems: 'flex-end' }}>
                    {/* Bullish Color */}
                    <div className="stg-field">
                      <div className="stg-label">Default Bullish Candle Color</div>
                      <div className="stg-color-input" style={{ width: 127 }}>
                        <div className="stg-swatch" style={{ background: settings.bullishColor }} />
                        <input className="stg-color-hex" value={settings.bullishColor}
                          onChange={e => set('bullishColor', e.target.value)} />
                      </div>
                    </div>

                    {/* Bearish Color */}
                    <div className="stg-field">
                      <div className="stg-label">Default Bearish Candle Color</div>
                      <div className="stg-color-input" style={{ width: 127 }}>
                        <div className="stg-swatch" style={{ background: settings.bearishColor }} />
                        <input className="stg-color-hex" value={settings.bearishColor}
                          onChange={e => set('bearishColor', e.target.value)} />
                      </div>
                    </div>

                    {/* Wick Colors */}
                    <div className="stg-field">
                      <div className="stg-label">Wick Color (Bullish / Bearish)</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div className="stg-color-input" style={{ width: 110 }}>
                          <div className="stg-swatch" style={{ background: settings.wickBullish }} />
                          <input className="stg-color-hex" value={settings.wickBullish}
                            onChange={e => set('wickBullish', e.target.value)} />
                        </div>
                        <Link size={14} strokeWidth={1.5} style={{ color: '#77818B', flexShrink: 0 }} />
                        <div className="stg-color-input" style={{ width: 110 }}>
                          <div className="stg-swatch" style={{ background: settings.wickBearish }} />
                          <input className="stg-color-hex" value={settings.wickBearish}
                            onChange={e => set('wickBearish', e.target.value)} />
                        </div>
                      </div>
                    </div>

                    {/* Candle Width Slider */}
                    <div className="stg-field" style={{ flex: 1 }}>
                      <div className="stg-label">Default Candle Width</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="stg-slider-wrap" style={{ flex: 1 }}>
                          <input type="range" className="stg-slider" min={0} max={100} value={settings.candleWidth}
                            style={{ background: sliderBg(settings.candleWidth) }}
                            onChange={e => set('candleWidth', +e.target.value)} />
                          <div className="stg-slider-marks"><span>6px</span><span>24px</span></div>
                        </div>
                        <input className="stg-input" value={Math.round(6 + (settings.candleWidth / 100) * 18) + ' px'} readOnly style={{ width: 64 }} />
                      </div>
                    </div>

                    {/* Anim Duration */}
                    <div className="stg-field">
                      <div className="stg-label">Default Animation Duration</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input className="stg-input" value={settings.animDuration + ' s'}
                          onChange={e => set('animDuration', e.target.value.replace(' s',''))}
                          style={{ width: 70 }} />
                        <CustomSelect value={settings.easingStyle}
                          options={['Linear', 'Ease In (Quad)', 'Ease Out (Quad)', 'Ease In-Out (Bezier)']}
                          width={191} onChange={v => set('easingStyle', v)} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Card 3: Canvas & Grid Defaults ── */}
                <div className="stg-card">
                  <div className="stg-card-title">Canvas &amp; Grid Defaults</div>
                  <div className="stg-row" style={{ alignItems: 'flex-start' }}>
                    {/* Aspect Ratio */}
                    <div className="stg-field" style={{ width: 370, flexShrink: 0, position: 'relative', zIndex: 15 }}>
                      <div className="stg-label">Default Aspect Ratio</div>
                      <CustomSelect value={
                        settings.defaultRatio === '16:9' ? '1920×1080 (16:9)' :
                        settings.defaultRatio === '9:16' ? '1080×1920 (9:16 Vertical)' :
                        settings.defaultRatio === '1:1' ? '1080×1080 (1:1)' : '1920×1080 (16:9)'
                      }
                        options={['1920×1080 (16:9)', '1080×1920 (9:16 Vertical)', '1080×1080 (1:1)']}
                        width={370} onChange={v => set('defaultRatio', 
                          v === '1920×1080 (16:9)' ? '16:9' :
                          v === '1080×1920 (9:16 Vertical)' ? '9:16' : '1:1'
                        )} zIndex={15} />
                    </div>

                    {/* Grid Opacity */}
                    <div className="stg-field" style={{ flex: 1 }}>
                      <div className="stg-label">Grid Line Opacity</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <input type="range" className="stg-slider" min={0} max={100} value={settings.gridOpacity}
                          style={{ flex: 1, background: sliderBg(settings.gridOpacity) }}
                          onChange={e => set('gridOpacity', +e.target.value)} />
                        <input className="stg-input" value={settings.gridOpacity + '%'}
                          onChange={e => set('gridOpacity', parseInt(e.target.value) || 0)}
                          style={{ width: 56 }} />
                      </div>
                      <div className="stg-checkbox-row" style={{ marginTop: 8 }}
                        onClick={() => set('showGrid', !settings.showGrid)}>
                        <div className={`stg-checkbox${settings.showGrid ? ' checked' : ''}`}>
                          {settings.showGrid && <svg viewBox="0 0 10 10" width="10" height="10"><path d="M2 5l2.5 2.5L8 3" stroke="#fff" strokeWidth="1.5" fill="none" /></svg>}
                        </div>
                        <span className="stg-checkbox-lbl">Show Horizontal &amp; Vertical Grid</span>
                      </div>
                    </div>

                    {/* Price Axis Precision */}
                    <div className="stg-field" style={{ width: 368, flexShrink: 0 }}>
                      <div className="stg-label">Price Axis Precision</div>
                      <CustomSelect value={settings.priceAxisPrecision}
                        options={['2 Decimals (e.g. 1.08)', '4 Decimals (e.g. 1.0820)', '5 Decimals (e.g. 1.08200)']}
                        width={368} onChange={v => set('priceAxisPrecision', v)} />
                    </div>

                    {/* Timezone */}
                    <div className="stg-field" style={{ width: 370, flexShrink: 0 }}>
                      <div className="stg-label">Timezone / Session Shading</div>
                      <CustomSelect value={settings.timezone}
                        options={['UTC / No Shading', 'UTC / London & NY Highlight', 'UTC / Asia & London', 'UTC / All Sessions']}
                        width={370} onChange={v => set('timezone', v)} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeSection === 'Keyboard Shortcuts' && (
              <div className="stg-card">
                <div className="stg-card-title">Keyboard Shortcuts Quick Reference</div>
                <div className="stg-tables">
                  {/* Left table */}
                  <div className="stg-table">
                    <div className="stg-table-head">
                      <div className="stg-table-head-cell">Command</div>
                      <div className="stg-table-head-cell">Shortcut</div>
                      <div className="stg-table-head-cell">Category</div>
                    </div>
                    {leftShortcuts.map(({ cmd, key, cat }) => (
                      <div key={cmd} className="stg-table-row">
                        <div className="stg-table-cell cmd">{cmd}</div>
                        <div className="stg-table-cell"><span className="stg-kbd">{key}</span></div>
                        <div className="stg-table-cell">{cat}</div>
                      </div>
                    ))}
                  </div>

                  {/* Right table */}
                  <div className="stg-table">
                    <div className="stg-table-head">
                      <div className="stg-table-head-cell">Command</div>
                      <div className="stg-table-head-cell">Shortcut</div>
                      <div className="stg-table-head-cell">Category</div>
                    </div>
                    {rightShortcuts.map(({ cmd, key, cat }) => (
                      <div key={cmd} className="stg-table-row">
                        <div className="stg-table-cell cmd">{cmd}</div>
                        <div className="stg-table-cell"><span className="stg-kbd">{key}</span></div>
                        <div className="stg-table-cell">{cat}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
