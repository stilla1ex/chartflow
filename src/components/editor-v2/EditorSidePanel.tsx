'use client';

import React, { useState } from 'react';
import { RailTool } from './EditorRail';
import { Search, SlidersHorizontal, Plus } from 'lucide-react';

interface EditorSidePanelProps {
  activeTool: RailTool | null;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function EditorSidePanel({ activeTool }: EditorSidePanelProps) {
  const [searchQuery, setSearchQuery] = useState('');

  if (!activeTool) {
    return null;
  }

  if (activeTool !== 'text') {
    return (
      <div
        style={{
          width: '278px',
          background: '#17191D',
          borderRadius: '10px',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '16px', textAlign: 'center', color: '#8A9099' }}>
          <p style={{ fontSize: '12px' }}>Coming soon</p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: '278px',
        background: '#17191D',
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #262F3D',
          flexShrink: 0,
        }}
      >
        <h2 style={{ fontSize: '12px', fontWeight: 600, color: '#E8EAED', margin: 0 }}>
          Text Studio / Add Text
        </h2>
      </div>

      {/* Search Bar */}
      <div style={{ padding: '12px 16px', borderBottom: '1px solid #262F3D', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#8A9099',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search Templates"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                height: '32px',
                paddingLeft: '32px',
                paddingRight: '10px',
                background: '#1C222B',
                border: '1px solid #262F3D',
                borderRadius: '6px',
                color: '#E8EAED',
                fontSize: '11px',
                outline: 'none',
              }}
            />
          </div>
          <button
            style={{
              width: '32px',
              height: '32px',
              background: '#1C222B',
              border: '1px solid #262F3D',
              borderRadius: '6px',
              color: '#8A9099',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            title="Filter"
          >
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <div style={{ padding: '16px' }}>
          {/* Text & Typography */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: 600, color: '#E8EAED', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Text & Typography
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 12px',
                  background: '#1C222B',
                  border: '1px solid #262F3D',
                  borderRadius: '6px',
                  color: '#E8EAED',
                  fontSize: '13px',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#00FFCC';
                  e.currentTarget.style.background = 'rgba(0, 255, 204, 0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#262F3D';
                  e.currentTarget.style.background = '#1C222B';
                }}
              >
                <span style={{ fontSize: '18px', fontWeight: 700 }}>A</span>
                Add Heading / Title
              </button>
              <button
                style={{
                  width: '100%',
                  height: '36px',
                  padding: '0 12px',
                  background: '#1C222B',
                  border: '1px solid #262F3D',
                  borderRadius: '6px',
                  color: '#E8EAED',
                  fontSize: '12px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#00FFCC';
                  e.currentTarget.style.background = 'rgba(0, 255, 204, 0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#262F3D';
                  e.currentTarget.style.background = '#1C222B';
                }}
              >
                <Plus size={14} />
                Add Body Text
              </button>
            </div>
          </div>

          {/* Financial Presets & Callouts */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: 600, color: '#E8EAED', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Financial Presets & Callouts
            </h3>
            <p style={{ fontSize: '10px', color: '#6E7887', marginBottom: '10px' }}>
              Freqtrade-style animated trading tags.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {[
                'Liquidity Sweep (Animated)',
                'Fair Value Gap (FVG)',
                'Market Structure Shift (MSS)',
                'Break of Structure (BOS)',
                'Take Profit',
                'Stop Loss',
                'Order Block',
                'Volume Spike',
              ].map((preset) => (
                <button
                  key={preset}
                  style={{
                    height: '26px',
                    padding: '0 10px',
                    background: '#1C222B',
                    border: '1px solid #262F3D',
                    borderRadius: '6px',
                    color: '#E8EAED',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#00FFCC';
                    e.currentTarget.style.background = 'rgba(0, 255, 204, 0.06)';
                    e.currentTarget.style.color = '#00FFCC';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#262F3D';
                    e.currentTarget.style.background = '#1C222B';
                    e.currentTarget.style.color = '#E8EAED';
                  }}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Text Styles */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: 600, color: '#E8EAED', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Text Styles
            </h3>
            <p style={{ fontSize: '10px', color: '#6E7887', marginBottom: '10px' }}>
              Presets with different fonts.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {[
                { name: 'Liquidity Sweep', selected: false },
                { name: 'Trend', selected: false },
                { name: 'Neon Glowing Styles', selected: true },
                { name: 'Background Tags', selected: false },
                { name: 'Trading Callout Badges', selected: false },
              ].map((style) => (
                <button
                  key={style.name}
                  style={{
                    height: '26px',
                    padding: '0 10px',
                    background: style.selected ? 'rgba(0, 255, 204, 0.12)' : '#1C222B',
                    border: style.selected ? '1px solid #00FFCC' : '1px solid #262F3D',
                    borderRadius: '6px',
                    color: style.selected ? '#00FFCC' : '#E8EAED',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                    boxShadow: style.selected ? '0 0 12px rgba(0, 255, 204, 0.3)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!style.selected) {
                      e.currentTarget.style.borderColor = '#00FFCC';
                      e.currentTarget.style.background = 'rgba(0, 255, 204, 0.06)';
                      e.currentTarget.style.color = '#00FFCC';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!style.selected) {
                      e.currentTarget.style.borderColor = '#262F3D';
                      e.currentTarget.style.background = '#1C222B';
                      e.currentTarget.style.color = '#E8EAED';
                    }
                  }}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          {/* Animations */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '11px', fontWeight: 600, color: '#E8EAED', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Animations
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {['Typewriter', 'Fade In', 'Slide Up', 'Glitch', 'Pulse'].map((animation) => (
                <button
                  key={animation}
                  style={{
                    height: '26px',
                    padding: '0 10px',
                    background: '#1C222B',
                    border: '1px solid #262F3D',
                    borderRadius: '6px',
                    color: '#E8EAED',
                    fontSize: '11px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#00FFCC';
                    e.currentTarget.style.background = 'rgba(0, 255, 204, 0.06)';
                    e.currentTarget.style.color = '#00FFCC';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#262F3D';
                    e.currentTarget.style.background = '#1C222B';
                    e.currentTarget.style.color = '#E8EAED';
                  }}
                >
                  {animation}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
