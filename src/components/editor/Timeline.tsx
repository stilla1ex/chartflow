'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  SkipBack, Rewind, Play, Pause, SkipForward, Repeat, FastForward,
  Volume2, Pencil, Video, Eye, EyeOff, Lock, Unlock, ChevronDown,
} from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

// ─── Types ──────────────────────────────────────────────────────────────────

interface Clip {
  id: string;
  label: string;
  start: number; // seconds
  end: number;
}

interface TrackDef {
  id: string;
  name: string;
  Icon: React.ElementType;
  height: number;
  clips: Clip[];
  special?: 'candles' | 'camera';
}

// ─── Data ────────────────────────────────────────────────────────────────────

// Tracks will be built dynamically from project data
const TRACKS: TrackDef[] = [];

// ─── Constants ───────────────────────────────────────────────────────────────

const LABEL_W = 240;
const PX_PER_SEC = 139;
const DURATION = 12;
const HEADER_H = 50;
const RULER_H = 35;
const TOTAL_H = 302;
const PLAYHEAD_START = 4.14;

function secToX(s: number) {
  return LABEL_W + s * PX_PER_SEC;
}

// ─── Sub-components ──────────────────────────────────────────────────────────

// ─── Timeline Labels ─────────────────────────────────────────────────────────

function TimeLabel({ seconds }: { seconds: number }) {
  const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
  const ss = (seconds % 60).toString().padStart(2, '0');
  return `${mm}:${ss}`;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Timeline() {
  // Store state
  const currentProject = useChartStore((s) => s.currentProject);
  const currentTime = useChartStore((s) => s.currentTime);
  const isPlaying = useChartStore((s) => s.isPlaying);
  const loopEnabled = useChartStore((s) => s.loopEnabled);
  const playbackSpeed = useChartStore((s) => s.playbackSpeed);
  
  // Store actions
  const play = useChartStore((s) => s.play);
  const pause = useChartStore((s) => s.pause);
  const seek = useChartStore((s) => s.seek);
  const restart = useChartStore((s) => s.restart);
  const toggleLoop = useChartStore((s) => s.toggleLoop);
  const setPlaybackSpeed = useChartStore((s) => s.setPlaybackSpeed);
  
  // Local state
  const [selectedTrack, setSelectedTrack] = useState('candles');
  const [visibility, setVisibility] = useState<Record<string, boolean>>({ audio: true, annotations: true, drawings: true, candles: true, camera: true });
  const [locked, setLocked] = useState<Record<string, boolean>>({ audio: false, annotations: false, drawings: false, candles: false, camera: false });
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);

  const rulerRef = useRef<HTMLDivElement>(null);

  // Get duration from project
  const durationSeconds = (currentProject?.settings.duration || 12000) / 1000;
  const DURATION = durationSeconds;

  // Ruler scrub
  const scrub = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - LABEL_W;
    const s = Math.max(0, Math.min(durationSeconds, x / PX_PER_SEC));
    seek(s);
  }, [durationSeconds, seek]);

  const onRulerMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    scrub(e);
    const move = (ev: MouseEvent) => {
      const rect = rulerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = ev.clientX - rect.left - LABEL_W;
      seek(Math.max(0, Math.min(durationSeconds, x / PX_PER_SEC)));
    };
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }, [scrub, durationSeconds, seek]);

  const totalTrackH = TRACKS.reduce((s, t) => s + t.height, 0);
  const playheadX = secToX(currentTime);

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    setSpeedMenuOpen(false);
  };

  return (
    <div style={{
      width: '100%',
      height: `${TOTAL_H}px`,
      background: '#151922',
      borderTop: '1px solid #232A35',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, sans-serif',
      position: 'relative',
    }}>

      {/* ── HEADER ── */}
      <div style={{
        height: `${HEADER_H}px`,
        display: 'flex',
        alignItems: 'center',
        borderBottom: '1px solid #232A35',
        flexShrink: 0,
        position: 'relative',
      }}>
        {/* Title */}
        <div style={{ paddingLeft: 16, fontSize: 13, fontWeight: 600, color: '#E6E8EB', whiteSpace: 'nowrap' }}>
          Multi-Track Motion Editor
        </div>

        {/* Transport — absolute center */}
        <div style={{
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
          display: 'flex', alignItems: 'center', gap: 2,
        }}>
          {[
            { Icon: SkipBack, action: restart },
            { Icon: Rewind, action: () => seek(Math.max(0, currentTime - 2)) },
            { Icon: isPlaying ? Pause : Play, action: () => isPlaying ? pause() : play() },
            { Icon: SkipForward, action: () => seek(durationSeconds) },
            { Icon: Repeat, action: toggleLoop },
            { Icon: FastForward, action: () => seek(Math.min(durationSeconds, currentTime + 2)) },
          ].map(({ Icon, action }, i) => (
            <button key={i} onClick={action} style={{
              width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: 'none', cursor: 'pointer',
              color: i === 4 && loopEnabled ? '#E6E8EB' : '#B8BEC9',
            }}>
              <Icon size={15} strokeWidth={1.5} />
            </button>
          ))}
        </div>

        {/* Right controls */}
        <div style={{ marginLeft: 'auto', paddingRight: 16, display: 'flex', alignItems: 'center', gap: 9 }}>
          <button onClick={toggleLoop} style={{
            width: 75, height: 29, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            background: loopEnabled ? '#2A3240' : '#1F2630', border: `1px solid ${loopEnabled ? '#4B5563' : '#232A35'}`,
            borderRadius: 6, cursor: 'pointer', color: '#E6E8EB', fontSize: 12, fontWeight: 500,
          }}>
            <Repeat size={14} strokeWidth={1.5} />
            Loop
          </button>
          <div style={{
            width: 107, height: 29, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 10px', background: '#1F2630', borderRadius: 6, cursor: 'pointer',
            color: '#E6E8EB', fontSize: 12, fontWeight: 500, position: 'relative',
          }}
          onClick={() => setSpeedMenuOpen(!speedMenuOpen)}
          >
            <span>Speed: {playbackSpeed}x</span>
            <ChevronDown size={12} strokeWidth={1.5} style={{ color: '#6B7380' }} />
            {speedMenuOpen && (
              <div style={{
                position: 'absolute', top: '100%', right: 0, marginTop: 4,
                background: '#1F2630', border: '1px solid #232A35', borderRadius: 6,
                padding: '4px 0', zIndex: 100, minWidth: 107,
              }}>
                {[0.25, 0.5, 1, 1.5, 2].map((speed) => (
                  <div
                    key={speed}
                    onClick={(e) => { e.stopPropagation(); handleSpeedChange(speed); }}
                    style={{
                      padding: '6px 10px', cursor: 'pointer',
                      background: playbackSpeed === speed ? '#2A3240' : 'transparent',
                      color: '#E6E8EB', fontSize: 12,
                    }}
                  >
                    {speed}x
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── RULER + TRACKS (scrollable area) ── */}
      <div style={{ flex: 1, overflowX: 'auto', overflowY: 'auto', position: 'relative' }}>
        <div style={{ minWidth: secToX(durationSeconds) + 60, position: 'relative' }}>

          {/* RULER */}
          <div
            ref={rulerRef}
            onMouseDown={onRulerMouseDown}
            style={{
              height: RULER_H, background: '#151922', borderBottom: '1px solid #232A35',
              position: 'relative', cursor: 'col-resize', userSelect: 'none', flexShrink: 0,
            }}
          >
            {/* Label column bg */}
            <div style={{
              position: 'absolute', left: 0, top: 0, width: LABEL_W, height: '100%',
              borderRight: '1px solid #232A35',
            }} />

            {/* Tick marks + labels */}
            {Array.from({ length: Math.ceil(durationSeconds) + 1 }, (_, s) => {
              const x = secToX(s);
              return (
                <React.Fragment key={s}>
                  <div style={{
                    position: 'absolute', left: x, top: 10, width: 1, height: 10, background: '#3A414D',
                  }} />
                  <div style={{
                    position: 'absolute', left: x, top: 22,
                    fontSize: 11, color: '#6B7380', transform: 'translateX(-50%)',
                    whiteSpace: 'nowrap', pointerEvents: 'none',
                  }}>
                    {TimeLabel({ seconds: s })}
                  </div>
                  {/* Minor ticks every 0.2s */}
                  {[0.2, 0.4, 0.6, 0.8].map((frac) => (
                    <div key={frac} style={{
                      position: 'absolute', left: secToX(s + frac), bottom: 0,
                      width: 1, height: 5, background: '#2E3643',
                    }} />
                  ))}
                </React.Fragment>
              );
            })}

            {/* Playhead handle in ruler */}
            <div style={{
              position: 'absolute', left: playheadX - 6, top: 4,
              width: 12, height: 22, zIndex: 10, cursor: 'ew-resize',
            }}>
              <svg width={12} height={22} viewBox="0 0 12 22">
                <path d="M1 1 H11 V14 L6 21 L1 14 Z" fill="#C9CED6" stroke="none" />
              </svg>
            </div>
          </div>

          {/* TRACKS */}
          <div style={{ position: 'relative', minHeight: 150 }}>
            {TRACKS.length === 0 ? (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 150,
                color: '#6B7380',
                fontSize: 12,
              }}>
                Timeline tracks will appear here
              </div>
            ) : (
              <>
                {/* Playhead line over tracks */}
                <div style={{
                  position: 'absolute', left: playheadX, top: 0,
                  width: 1, height: totalTrackH, background: '#C9CED6',
                  zIndex: 10, pointerEvents: 'none',
                }} />

                {TRACKS.map((track) => {
                  const isSelected = selectedTrack === track.id;
                  const isVisible = visibility[track.id];
                  const isLocked = locked[track.id];

                  return (
                    <div
                      key={track.id}
                      onClick={() => setSelectedTrack(track.id)}
                      style={{
                        height: track.height, display: 'flex', alignItems: 'center',
                        borderBottom: '1px solid #232A35', cursor: 'pointer', position: 'relative',
                        background: isSelected ? '#1D252E' : 'transparent',
                      }}
                    >
                      {/* Track content will be built in Phase 4 */}
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Horizontal scrollbar thumb indicator */}
          <div style={{
            height: 13, background: '#151922', borderTop: '1px solid #232A35',
            position: 'relative',
          }}>
            <div style={{
              position: 'absolute', left: 243, top: 4,
              width: 1666 - 243, height: 5,
              background: '#3A414D', borderRadius: 3,
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
