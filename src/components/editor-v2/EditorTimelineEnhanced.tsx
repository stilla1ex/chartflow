'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  MousePointer2,
  Undo,
  Redo,
  Trash2,
  Scissors,
  AlignLeft,
  Gauge,
  Timer,
  Mic,
  LayoutGrid,
  List,
  Volume2,
  ZoomOut,
  ZoomIn,
  Type,
  Layers,
  Video,
  Music,
  AudioLines,
  Plus,
  ArrowRight,
  Globe,
  Link,
  Shield,
  CircleDot,
  MoveUpRight,
} from 'lucide-react';

export function EditorTimelineEnhanced() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pixelsPerSecond, setPixelsPerSecond] = useState(50);
  const trackLabelWidth = 105;
  const playheadTime = 12.1;

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const pxPerSecond = (containerWidth - trackLabelWidth) / 23;
        setPixelsPerSecond(pxPerSecond);
      }
    };

    updateScale();
    
    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '270px',
        background: '#1C222B',
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          height: '30px',
          background: '#1a2029',
          borderBottom: '1px solid #262F3D',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 8px',
          flexShrink: 0,
        }}
      >
        {/* Left Tools */}
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          {[
            { icon: MousePointer2, label: 'Select' },
            { icon: Undo, label: 'Undo' },
            { icon: Redo, label: 'Redo', dimmed: true },
            { icon: Trash2, label: 'Delete' },
            { icon: Scissors, label: 'Split' },
            { icon: AlignLeft, label: 'Align' },
            { icon: Gauge, label: 'Speed' },
            { icon: Timer, label: 'Duration' },
          ].map((tool, i) => {
            const Icon = tool.icon;
            return (
              <button
                key={i}
                style={{
                  width: '24px',
                  height: '24px',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: tool.dimmed ? '#4a5568' : '#94A3B8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                }}
                title={tool.label}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>

        {/* Right Tools */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button
            style={{
              width: '24px',
              height: '24px',
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <Mic size={16} />
          </button>

          <div style={{ display: 'flex', gap: '2px' }}>
            <button
              style={{
                width: '24px',
                height: '24px',
                background: 'rgba(0, 255, 204, 0.12)',
                border: '1px solid #00FFCC',
                borderRadius: '4px',
                color: '#00FFCC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              style={{
                width: '24px',
                height: '24px',
                background: 'transparent',
                border: 'none',
                borderRadius: '4px',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <List size={14} />
            </button>
          </div>

          <button
            style={{
              width: '24px',
              height: '24px',
              background: 'transparent',
              border: 'none',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <Volume2 size={16} />
          </button>

          <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <button
              style={{
                width: '24px',
                height: '24px',
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <ZoomOut size={14} />
            </button>
            <div
              style={{
                width: '60px',
                height: '4px',
                background: '#262F3D',
                borderRadius: '2px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: '40%',
                  top: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '10px',
                  height: '10px',
                  background: '#00FFCC',
                  borderRadius: '50%',
                  border: '2px solid #1a2029',
                }}
              />
            </div>
            <button
              style={{
                width: '24px',
                height: '24px',
                background: 'transparent',
                border: 'none',
                color: '#94A3B8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <ZoomIn size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Ruler */}
        <div style={{ display: 'flex', borderBottom: '1px solid #262F3D', height: '24px', flexShrink: 0 }}>
          {/* Label spacer */}
          <div style={{ width: `${trackLabelWidth}px`, background: '#161c26', borderRight: '1px solid #262F3D' }} />
          
          {/* Time ruler */}
          <div style={{ flex: 1, background: '#1a2029', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, display: 'flex' }}>
              {[0, 5, 10, 15, 20].map((sec) => (
                <div
                  key={sec}
                  style={{
                    position: 'absolute',
                    left: `${sec * pixelsPerSecond}px`,
                    top: 0,
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    paddingLeft: '4px',
                  }}
                >
                  <span style={{ fontSize: '10px', color: '#94A3B8', fontFamily: 'monospace' }}>
                    00:{sec.toString().padStart(2, '0')}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: '1px',
                      height: '100%',
                      background: '#262F3D',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tracks Container with Horizontal Scroll */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ flex: 1, overflowX: 'auto', overflowY: 'hidden' }}>
            <div style={{ display: 'flex', minWidth: `${trackLabelWidth + 21 * pixelsPerSecond}px`, position: 'relative' }}>
              {/* Track Labels Column */}
              <div style={{ width: `${trackLabelWidth}px`, background: '#161c26', flexShrink: 0 }}>
                {[
                  { icon: Type, name: 'Text', height: 34 },
                  { icon: Layers, name: 'Overlays', height: 34 },
                  { icon: Video, name: 'Video 0', height: 62 },
                  { icon: Music, name: 'Audio 1', height: 36 },
                  { icon: AudioLines, name: 'Audio 2', height: 30 },
                ].map((track, i) => {
                  const Icon = track.icon;
                  return (
                    <div
                      key={i}
                      style={{
                        height: `${track.height}px`,
                        borderBottom: '1px solid #262F3D',
                        borderRight: '1px solid #262F3D',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '0 8px',
                      }}
                    >
                      <Icon size={14} style={{ color: '#94A3B8', flexShrink: 0 }} />
                      <span style={{ fontSize: '11px', color: '#E8EAED', fontWeight: 500 }}>{track.name}</span>
                    </div>
                  );
                })}
              </div>

              {/* Tracks Content */}
              <div style={{ flex: 1, position: 'relative' }}>
                {/* Playhead */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${playheadTime * pixelsPerSecond}px`,
                    top: -24,
                    bottom: 0,
                    width: '2px',
                    background: '#00FFCC',
                    zIndex: 10,
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 0,
                      height: 0,
                      borderLeft: '5px solid transparent',
                      borderRight: '5px solid transparent',
                      borderTop: '6px solid #00FFCC',
                    }}
                  />
                </div>

                {/* Track 1: Text */}
                <div
                  style={{
                    height: '34px',
                    borderBottom: '1px solid #262F3D',
                    position: 'relative',
                    background: '#1C222B',
                  }}
                >
                  {/* Liquidity Sweep */}
                  <div
                    style={{
                      position: 'absolute',
                      left: `${1.9 * pixelsPerSecond}px`,
                      width: `${3 * pixelsPerSecond}px`,
                      height: '26px',
                      top: '4px',
                      background: 'linear-gradient(135deg, #8b5cf6 0%, rgba(139, 92, 246, 0.8) 100%)',
                      borderRadius: '4px',
                      border: '1px solid #a78bfa',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 8px',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: 'white', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Liquidity Sweep
                    </span>
                  </div>

                  {/* MSS */}
                  <div
                    style={{
                      position: 'absolute',
                      left: `${6 * pixelsPerSecond}px`,
                      width: `${3 * pixelsPerSecond}px`,
                      height: '26px',
                      top: '4px',
                      background: 'linear-gradient(135deg, #8b5cf6 0%, rgba(139, 92, 246, 0.8) 100%)',
                      borderRadius: '4px',
                      border: '1px solid #a78bfa',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 8px',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: 'white', fontWeight: 600 }}>MSS</span>
                  </div>

                  {/* MARKET STRUCTURE SHIFT - Selected */}
                  <div
                    style={{
                      position: 'absolute',
                      left: `${12.1 * pixelsPerSecond}px`,
                      width: `${3.8 * pixelsPerSecond}px`,
                      height: '26px',
                      top: '4px',
                      background: 'linear-gradient(135deg, #8b5cf6 0%, rgba(139, 92, 246, 0.8) 100%)',
                      borderRadius: '4px',
                      border: '2px solid #e8eaed',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 8px',
                    }}
                  >
                    <span style={{ fontSize: '10px', color: 'white', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Text: MARKET STRUCTURE SHIFT
                    </span>
                    {/* Side handles */}
                    <div style={{ position: 'absolute', left: -1, top: '50%', transform: 'translateY(-50%)', width: '4px', height: '16px', background: 'white', borderRadius: '2px' }} />
                    <div style={{ position: 'absolute', right: -1, top: '50%', transform: 'translateY(-50%)', width: '4px', height: '16px', background: 'white', borderRadius: '2px' }} />
                  </div>
                </div>

                {/* Track 2: Overlays */}
                <div
                  style={{
                    height: '34px',
                    borderBottom: '1px solid #262F3D',
                    position: 'relative',
                    background: '#1C222B',
                  }}
                >
                  {[
                    { time: 1.6, icon: Globe },
                    { time: 4.2, icon: Link },
                    { time: 6.6, icon: Shield },
                    { time: 9.6, icon: CircleDot },
                    { time: 11.7, icon: Layers },
                    { time: 13.7, icon: MoveUpRight },
                    { time: 15.8, icon: ArrowRight, teal: true },
                  ].map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={i}
                        style={{
                          position: 'absolute',
                          left: `${item.time * pixelsPerSecond}px`,
                          width: '28px',
                          height: '28px',
                          top: '3px',
                          background: item.teal ? '#00FFCC' : '#2a3441',
                          borderRadius: '4px',
                          border: '1px solid #3a4451',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon size={14} style={{ color: item.teal ? '#000' : '#94A3B8' }} />
                      </div>
                    );
                  })}
                  
                  {/* Plus button */}
                  <button
                    style={{
                      position: 'absolute',
                      left: `${17.3 * pixelsPerSecond}px`,
                      width: '28px',
                      height: '28px',
                      top: '3px',
                      background: 'transparent',
                      borderRadius: '4px',
                      border: '1px dashed #3a4451',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    <Plus size={14} style={{ color: '#94A3B8' }} />
                  </button>
                </div>

                {/* Track 3: Video 0 */}
                <div
                  style={{
                    height: '62px',
                    borderBottom: '1px solid #262F3D',
                    position: 'relative',
                    background: '#1C222B',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '0px',
                      width: `${18.6 * pixelsPerSecond}px`,
                      height: '56px',
                      top: '3px',
                      background: '#1a2832',
                      borderRadius: '4px',
                      border: '1px solid #2a3a45',
                      overflow: 'hidden',
                    }}
                  >
                    {/* Header */}
                    <div
                      style={{
                        height: '14px',
                        background: '#00FFCC',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 6px',
                      }}
                    >
                      <span style={{ fontSize: '9px', color: '#000', fontWeight: 700 }}>Template - Market Structure</span>
                    </div>
                    
                    {/* Candlesticks - spread across full width */}
                    <div style={{ padding: '4px', display: 'flex', gap: '1px', alignItems: 'flex-end', height: '38px' }}>
                      {Array.from({ length: Math.floor((18.6 * pixelsPerSecond) / 4) }).map((_, i) => {
                        const progress = i / Math.floor((18.6 * pixelsPerSecond) / 4);
                        // Create a dip then rally pattern
                        const baseHeight = progress < 0.4 
                          ? 8 + (progress * 30) // dip down
                          : progress < 0.7
                          ? 20 - ((progress - 0.4) * 20) // go lower
                          : 14 + ((progress - 0.7) * 40); // rally up
                        const height = baseHeight + (Math.random() * 6 - 3);
                        const isRed = i % 3 === 0 || i % 5 === 0;
                        return (
                          <div
                            key={i}
                            style={{
                              width: '3px',
                              height: `${Math.max(6, Math.min(height, 30))}px`,
                              background: isRed ? '#ef4444' : '#00FFCC',
                              borderRadius: '1px',
                              opacity: 0.8,
                              flexShrink: 0,
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Track 4: Audio 1 */}
                <div
                  style={{
                    height: '36px',
                    borderBottom: '1px solid #262F3D',
                    position: 'relative',
                    background: '#1C222B',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '0px',
                      width: `${18.6 * pixelsPerSecond}px`,
                      height: '30px',
                      top: '3px',
                      background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.3) 0%, rgba(16, 185, 129, 0.2) 100%)',
                      borderRadius: '4px',
                      border: '1px solid rgba(16, 185, 129, 0.5)',
                      position: 'relative',
                    }}
                  >
                    {/* Label at top */}
                    <div
                      style={{
                        position: 'absolute',
                        top: '2px',
                        left: '4px',
                        right: '4px',
                      }}
                    >
                      <span style={{ fontSize: '9px', color: '#10b981', fontWeight: 600 }}>Audio - Ambient Music</span>
                    </div>
                    
                    {/* Volume line with keyframes below label */}
                    <svg
                      width="100%"
                      height="14"
                      style={{ position: 'absolute', bottom: 4, left: 0 }}
                    >
                      <polyline
                        points={`10,7 ${18.6 * pixelsPerSecond * 0.15},6 ${18.6 * pixelsPerSecond * 0.3},9 ${18.6 * pixelsPerSecond * 0.45},5 ${18.6 * pixelsPerSecond * 0.6},7 ${18.6 * pixelsPerSecond * 0.75},6 ${18.6 * pixelsPerSecond * 0.9},8`}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="1.5"
                      />
                      {[0.05, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((ratio, i) => (
                        <circle 
                          key={i} 
                          cx={ratio * 18.6 * pixelsPerSecond} 
                          cy={[7, 6, 9, 5, 7, 6, 8][i]} 
                          r="3" 
                          fill="#10b981" 
                        />
                      ))}
                    </svg>
                  </div>
                </div>

                {/* Track 5: Audio 2 */}
                <div
                  style={{
                    height: '30px',
                    position: 'relative',
                    background: '#1C222B',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: '0px',
                      width: `${12.5 * pixelsPerSecond}px`,
                      height: '24px',
                      top: '3px',
                      background: '#2a3441',
                      borderRadius: '4px',
                      border: '1px solid #3a4451',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0 4px',
                      gap: '0.5px',
                      overflow: 'hidden',
                    }}
                  >
                    <span style={{ fontSize: '9px', color: '#94A3B8', fontWeight: 600, marginRight: '4px', flexShrink: 0 }}>Voiceover/SFX</span>
                    {/* Waveform filling full width */}
                    {Array.from({ length: Math.floor((12.5 * pixelsPerSecond - 60) / 2.5) }).map((_, i) => {
                      const progress = i / Math.floor((12.5 * pixelsPerSecond - 60) / 2.5);
                      // More variation - envelope that rises and falls
                      const envelope = Math.sin(progress * Math.PI * 2) * 0.5 + 0.5;
                      const randomHeight = 3 + (Math.random() * 12 * envelope);
                      return (
                        <div
                          key={i}
                          style={{
                            width: '2px',
                            height: `${randomHeight}px`,
                            background: '#6b7280',
                            borderRadius: '1px',
                            opacity: 0.6,
                            flexShrink: 0,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Scrollbar */}
          <div
            style={{
              height: '8px',
              background: '#161c26',
              borderTop: '1px solid #262F3D',
              display: 'flex',
              alignItems: 'center',
              padding: '0 2px',
            }}
          >
            <div
              style={{
                height: '4px',
                background: '#2a3441',
                borderRadius: '2px',
                width: '40%',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
