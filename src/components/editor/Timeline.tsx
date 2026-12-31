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

const TRACKS: TrackDef[] = [
  {
    id: 'audio',
    name: 'Audio',
    Icon: Volume2,
    height: 35,
    clips: [{ id: 'a1', label: 'Voiceover — MSS Explanation.wav', start: 0.06, end: 11.95 }],
  },
  {
    id: 'annotations',
    name: 'Annotations',
    Icon: Pencil,
    height: 35,
    clips: [
      { id: 'an1', label: 'Liquidity Line', start: 3.17, end: 4.42 },
      { id: 'an2', label: 'MSS Line', start: 4.51, end: 5.44 },
      { id: 'an3', label: 'FVG Highlight Box', start: 5.52, end: 8.01 },
    ],
  },
  {
    id: 'drawings',
    name: 'Drawings',
    Icon: Pencil,
    height: 35,
    clips: [
      { id: 'd1', label: 'Short Trade Overlay', start: 3.17, end: 5.70 },
      { id: 'd2', label: 'Arrow Annotation', start: 5.78, end: 8.01 },
    ],
  },
  {
    id: 'candles',
    name: 'Candles',
    Icon: ({ size }: { size?: number }) => (
      <svg viewBox="0 0 16 16" width={size ?? 15} height={size ?? 15} fill="none" stroke="currentColor" strokeWidth="1.5">
        <line x1="8" y1="2" x2="8" y2="14" />
        <rect x="5" y="6" width="6" height="6" />
      </svg>
    ),
    height: 64,
    clips: [{ id: 'c1', label: '', start: 3.11, end: 8.06 }],
    special: 'candles',
  },
  {
    id: 'camera',
    name: 'Camera',
    Icon: Video,
    height: 35,
    clips: [{ id: 'cam1', label: 'Pan & Zoom — Sweep to FVG', start: 3.17, end: 8.01 }],
    special: 'camera',
  },
];

// Fixed mini-candle data for the Candles clip (65 candles)
const MINI_CANDLES = (() => {
  const candles: { bullish: boolean; bodyH: number; wickH: number; y: number }[] = [];
  const sequence = [1,1,0,1,1,0,0,1,1,1,0,1,0,0,1,1,1,0,1,1,0,1,0,0,1,1,0,1,1,1,0,0,1,1,0,1,0,1,1,0,1,1,1,0,1,0,1,1,0,0,1,1,0,1,1,0,1,0,1,1,0,1,1,0,1];
  const drift =    [0,1,2,2,3,2,1,2,3,4,3,4,3,2,3,4,5,4,5,6,5,6,5,4,5,6,5,6,7,8,7,6,7,8,7,8,7,8,9,8,9,10,11,10,11,12,11,12,11,10,11,12,11,12,13,12,13,12,13,14,13,14,13,14,15];
  for (let i = 0; i < 65; i++) {
    candles.push({
      bullish: sequence[i] === 1,
      bodyH: 4 + (i % 5),
      wickH: 8 + (i % 7),
      y: drift[i],
    });
  }
  return candles;
})();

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

function WaveformSVG({ width }: { width: number }) {
  const pts: string[] = [];
  for (let x = 0; x < width; x += 2) {
    const h = 3 + Math.abs(Math.sin(x * 0.3) * 4 + Math.cos(x * 0.17) * 3);
    pts.push(`M${x} ${8 - h / 2} L${x} ${8 + h / 2}`);
  }
  return (
    <svg width={width} height={16} style={{ opacity: 0.45, flexShrink: 0 }}>
      {pts.map((d, i) => <path key={i} d={d} stroke="#A7AEB9" strokeWidth="1" />)}
    </svg>
  );
}

function MiniCandleChart({ clip, totalW }: { clip: Clip; totalW: number }) {
  const height = 56;
  const candleW = 4;
  const gap = 3;
  const count = MINI_CANDLES.length;
  const totalCandleW = count * (candleW + gap);
  const startPad = 14;

  return (
    <svg width={totalW - 20} height={height} style={{ display: 'block' }}>
      {MINI_CANDLES.map((c, i) => {
        const cx = startPad + i * (candleW + gap);
        const baseline = height - 10;
        const top = baseline - c.y * 1.5 - c.bodyH;
        const color = c.bullish ? '#26A69A' : '#EF5350';
        const wickY1 = top - c.wickH / 2;
        const wickY2 = top + c.bodyH + c.wickH / 2;
        return (
          <g key={i}>
            <line x1={cx + candleW / 2} y1={wickY1} x2={cx + candleW / 2} y2={wickY2} stroke={color} strokeWidth="1" />
            <rect x={cx} y={top} width={candleW} height={Math.max(c.bodyH, 1)} fill={color} rx="0.5" />
          </g>
        );
      })}
    </svg>
  );
}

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
          <div style={{ position: 'relative' }}>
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
                  {/* Selected indicator bar */}
                  {isSelected && (
                    <div style={{
                      position: 'absolute', left: 0, top: 0, width: 3,
                      height: '100%', background: '#C9CED6',
                    }} />
                  )}

                  {/* Label column */}
                  <div style={{
                    width: LABEL_W, height: '100%', flexShrink: 0, display: 'flex',
                    alignItems: 'center', paddingLeft: isSelected ? 19 : 16,
                    paddingRight: 0, borderRight: '1px solid #232A35',
                    background: isSelected ? '#1D252E' : 'transparent',
                  }}>
                    <track.Icon size={15} strokeWidth={1.5} style={{ color: '#A7AEB9', flexShrink: 0 }} />
                    <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 500, color: '#A7AEB9', flexShrink: 0 }}>
                      {track.name}
                    </span>

                    {/* Eye toggle */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setVisibility(v => ({ ...v, [track.id]: !v[track.id] })); }}
                      style={{
                        position: 'absolute', left: 187, background: 'transparent', border: 'none',
                        cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: isVisible ? '#6B7380' : '#3A414D',
                      }}
                    >
                      {isVisible ? <Eye size={15} strokeWidth={1.5} /> : <EyeOff size={15} strokeWidth={1.5} />}
                    </button>

                    {/* Lock toggle */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setLocked(l => ({ ...l, [track.id]: !l[track.id] })); }}
                      style={{
                        position: 'absolute', left: 213, background: 'transparent', border: 'none',
                        cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: isLocked ? '#E6E8EB' : '#6B7380',
                      }}
                    >
                      {isLocked ? <Lock size={15} strokeWidth={1.5} /> : <Unlock size={15} strokeWidth={1.5} />}
                    </button>
                  </div>

                  {/* Clip area */}
                  <div style={{ flex: 1, height: '100%', position: 'relative' }}>

                    {track.special === 'candles' ? (
                      // ── CANDLES special clip ──
                      (() => {
                        const clip = track.clips[0];
                        const cx = secToX(clip.start) - LABEL_W;
                        const cw = (clip.end - clip.start) * PX_PER_SEC;
                        return (
                          <div style={{
                            position: 'absolute', left: cx, top: 4,
                            width: cw, height: 56,
                            background: '#1D252E', border: '2px solid #C9CED6',
                            borderRadius: 5, overflow: 'hidden', display: 'flex',
                          }}>
                            {/* Left trim handle */}
                            <div style={{
                              width: 10, height: '100%', background: '#2E3643',
                              flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <div style={{ width: 1, height: 20, background: '#4A5563', borderRadius: 1 }} />
                            </div>

                            {/* Candle mini chart */}
                            <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
                              <MiniCandleChart clip={clip} totalW={cw - 20} />
                              {/* Time labels */}
                              {[0,1,2,3,4,5,6,7,8].map((s) => {
                                const lx = secToX(s) - LABEL_W - cx - 10;
                                if (lx < 0 || lx > cw - 20) return null;
                                const hasKeyframe = [1,2,3,5,6,7].includes(s);
                                return (
                                  <div key={s} style={{ position: 'absolute', bottom: 2, left: lx, transform: 'translateX(-50%)' }}>
                                    {hasKeyframe && (
                                      <>
                                        <div style={{
                                          position: 'absolute', left: '50%', bottom: 14,
                                          transform: 'translateX(-50%)',
                                          width: 1, height: 18, borderLeft: '1px dashed #6B7380',
                                        }} />
                                        <div style={{
                                          position: 'absolute', left: '50%', bottom: 32,
                                          transform: 'translateX(-50%) translateY(50%)',
                                          width: 7, height: 7, borderRadius: '50%', background: '#E6E8EB',
                                        }} />
                                      </>
                                    )}
                                    <span style={{ fontSize: 9, color: '#6B7380' }}>{s}s</span>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Right trim handle */}
                            <div style={{
                              width: 10, height: '100%', background: '#2E3643',
                              flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <div style={{ width: 1, height: 20, background: '#4A5563', borderRadius: 1 }} />
                            </div>
                          </div>
                        );
                      })()
                    ) : track.special === 'camera' ? (
                      // ── CAMERA clip with end dots ──
                      track.clips.map((clip) => {
                        const cx = secToX(clip.start) - LABEL_W;
                        const cw = (clip.end - clip.start) * PX_PER_SEC;
                        return (
                          <div key={clip.id} style={{
                            position: 'absolute', left: cx,
                            top: (track.height - 26) / 2, width: cw, height: 26,
                            background: '#222935', border: '1px solid #2E3643',
                            borderRadius: 4, display: 'flex', alignItems: 'center',
                            padding: '0 10px', overflow: 'hidden',
                          }}>
                            {/* Left dot */}
                            <div style={{
                              position: 'absolute', left: -4,
                              width: 8, height: 8, borderRadius: '50%', background: '#C9CED6',
                            }} />
                            <span style={{
                              fontSize: 11, fontWeight: 500, color: '#A7AEB9',
                              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                            }}>
                              ● {clip.label}
                            </span>
                            {/* Right dot */}
                            <div style={{
                              position: 'absolute', right: -4,
                              width: 8, height: 8, borderRadius: '50%', background: '#C9CED6',
                            }} />
                          </div>
                        );
                      })
                    ) : (
                      // ── Standard clips ──
                      track.clips.map((clip) => {
                        const cx = secToX(clip.start) - LABEL_W;
                        const cw = (clip.end - clip.start) * PX_PER_SEC;
                        const isAudio = track.id === 'audio';
                        return (
                          <div key={clip.id} style={{
                            position: 'absolute', left: cx,
                            top: (track.height - 26) / 2, width: cw, height: 26,
                            background: '#222935', border: '1px solid #2E3643',
                            borderRadius: 4, display: 'flex', alignItems: 'center',
                            padding: '0 10px', overflow: 'hidden', gap: 8,
                          }}>
                            <span style={{
                              fontSize: 11, fontWeight: 500, color: '#A7AEB9',
                              whiteSpace: 'nowrap', flexShrink: 0,
                            }}>
                              {clip.label}
                            </span>
                            {isAudio && <WaveformSVG width={Math.max(0, cw - clip.label.length * 6.5 - 30)} />}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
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
