'use client';

import React, { useState } from 'react';
import { Search, Plus, Sparkles } from 'lucide-react';

export function TextPanel() {
  const [searchQuery, setSearchQuery] = useState('');

  const financialPresets = [
    { id: 1, label: 'Liquidity Sweep', animated: true },
    { id: 2, label: 'Fair Value Gap (FVG)', animated: false },
    { id: 3, label: 'Market Structure Shift (MSS)', animated: false },
    { id: 4, label: 'Break of Structure (BOS)', animated: false },
    { id: 5, label: 'Take Profit', animated: false },
    { id: 6, label: 'Stop Loss', animated: false },
    { id: 7, label: 'Order Block', animated: false },
    { id: 8, label: 'Volume Spike', animated: false },
  ];

  const textStyles = [
    { id: 1, label: 'Liquidity Sweep', style: 'neon' },
    { id: 2, label: 'Trend', style: 'default' },
    { id: 3, label: 'Neon Glowing Styles', style: 'neon' },
    { id: 4, label: 'Background Tags', style: 'badge' },
    { id: 5, label: 'Trading Callout Badges', style: 'callout' },
  ];

  const animations = [
    'Typewriter',
    'Fade In',
    'Slide Up',
    'Glitch',
    'Pulse',
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div className="panel-header">
        <h2 className="panel-title">Text Studio / Add Text</h2>
      </div>

      {/* Content */}
      <div className="panel-content">
        {/* Search */}
        <div className="search-container" style={{ marginBottom: '16px' }}>
          <Search className="search-icon" size={14} />
          <input
            type="text"
            className="search-input"
            placeholder="Search Templates"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          <button
            className="editor-button"
            style={{
              width: '100%',
              justifyContent: 'center',
              backgroundColor: 'var(--editor-accent-cyan-bg)',
              borderColor: 'var(--editor-accent-cyan)',
              color: 'var(--editor-accent-cyan)',
            }}
            aria-label="Add Heading / Title"
          >
            <Plus size={16} />
            Add Heading / Title
          </button>
          <button
            className="editor-button"
            style={{
              width: '100%',
              justifyContent: 'center',
            }}
            aria-label="Add Body Text"
          >
            <Plus size={16} />
            Add Body Text
          </button>
        </div>

        {/* Financial Presets & Callouts */}
        <div className="section-heading">Financial Presets & Callouts</div>
        <div className="badge-grid" style={{ marginBottom: '16px' }}>
          {financialPresets.map((preset) => (
            <button
              key={preset.id}
              className="badge"
              onClick={() => alert(`Add: ${preset.label}`)}
            >
              {preset.animated && <Sparkles size={12} />}
              {preset.label}
            </button>
          ))}
        </div>

        {/* Text Styles */}
        <div className="section-heading">Text Styles</div>
        <div className="badge-grid" style={{ marginBottom: '16px' }}>
          {textStyles.map((style) => (
            <button
              key={style.id}
              className={`badge ${style.style === 'neon' ? 'active' : ''}`}
              onClick={() => alert(`Apply: ${style.label}`)}
            >
              {style.label}
            </button>
          ))}
        </div>

        {/* Animations */}
        <div className="section-heading">Animations</div>
        <div className="badge-grid">
          {animations.map((animation, idx) => (
            <button
              key={idx}
              className="badge"
              onClick={() => alert(`Apply: ${animation}`)}
            >
              {animation}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
