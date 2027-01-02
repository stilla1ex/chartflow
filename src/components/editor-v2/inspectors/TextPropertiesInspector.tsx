'use client';

import React, { useState } from 'react';
import { ChevronDown, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

export function TextPropertiesInspector() {
  const [text, setText] = useState('MARKET STRUCTURE SHIFT');
  const [fontFamily, setFontFamily] = useState('Inter / Space Grotesk');
  const [fontSize, setFontSize] = useState(28);
  const [textColor, setTextColor] = useState('#00FFCC');
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [lineHeight, setLineHeight] = useState(1);
  const [glowEnabled, setGlowEnabled] = useState(true);
  const [glowColor, setGlowColor] = useState('#00FFCC');
  const [badgeEnabled, setBadgeEnabled] = useState(false);
  const [animation, setAnimation] = useState('Slide In & Pulse');
  const [duration, setDuration] = useState(0.6);

  return (
    <div style={{ padding: '16px', overflowY: 'auto', height: '100%' }}>
      <h3 style={{ fontSize: '13px', fontWeight: 600, marginBottom: '16px', color: 'var(--editor-text)' }}>
        Text Properties
      </h3>

      {/* Text Content */}
      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
          Text
        </label>
        <textarea
          className="editor-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          style={{
            width: '100%',
            resize: 'vertical',
            fontFamily: 'var(--editor-font-ui)',
          }}
        />
      </div>

      {/* Typography Section */}
      <div style={{ marginBottom: '16px' }}>
        <div className="section-heading">Typography</div>

        {/* Font Family */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            Font Family
          </label>
          <div style={{ position: 'relative' }}>
            <select
              className="editor-input"
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              style={{ width: '100%', paddingRight: '32px', appearance: 'none' }}
            >
              <option>Inter / Space Grotesk</option>
              <option>Roboto</option>
              <option>Montserrat</option>
              <option>Poppins</option>
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--editor-muted)' }} />
          </div>
        </div>

        {/* Font Size */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            <span>Font Size</span>
            <span className="text-mono" style={{ color: 'var(--editor-accent-cyan)' }}>{fontSize}px</span>
          </label>
          <input
            type="range"
            min="12"
            max="72"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            style={{
              width: '100%',
              accentColor: 'var(--editor-accent-cyan)',
            }}
          />
        </div>

        {/* Style Buttons */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            Style
          </label>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="icon-button active" aria-label="Bold">
              <Bold size={16} />
            </button>
            <button className="icon-button" aria-label="Italic">
              <Italic size={16} />
            </button>
            <button className="icon-button" aria-label="Underline">
              <Underline size={16} />
            </button>
          </div>
        </div>

        {/* Text Color */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            Text Color
          </label>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              type="color"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              style={{
                width: '40px',
                height: '32px',
                border: '1px solid var(--editor-borders)',
                borderRadius: 'var(--editor-radius-control)',
                cursor: 'pointer',
              }}
            />
            <input
              type="text"
              className="editor-input text-mono"
              value={textColor}
              onChange={(e) => setTextColor(e.target.value)}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        {/* Letter Spacing */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            <span>Letter Spacing</span>
            <span className="text-mono">{letterSpacing}</span>
          </label>
          <input
            type="range"
            min="-2"
            max="10"
            step="0.1"
            value={letterSpacing}
            onChange={(e) => setLetterSpacing(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--editor-accent-cyan)' }}
          />
        </div>

        {/* Line Height */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            <span>Line Height</span>
            <span className="text-mono">{lineHeight}</span>
          </label>
          <input
            type="range"
            min="0.8"
            max="2"
            step="0.1"
            value={lineHeight}
            onChange={(e) => setLineHeight(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--editor-accent-cyan)' }}
          />
        </div>
      </div>

      {/* Text Effects */}
      <div style={{ marginBottom: '16px' }}>
        <div className="section-heading">Text Effects</div>

        {/* Glow Toggle */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 500, color: 'var(--editor-text)', marginBottom: '8px' }}>
            <span>✦ Glow</span>
            <input
              type="checkbox"
              checked={glowEnabled}
              onChange={(e) => setGlowEnabled(e.target.checked)}
              style={{ accentColor: 'var(--editor-accent-cyan)' }}
            />
          </label>
          {glowEnabled && (
            <>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
                Glow Color
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="color"
                  value={glowColor}
                  onChange={(e) => setGlowColor(e.target.value)}
                  style={{
                    width: '40px',
                    height: '32px',
                    border: '1px solid var(--editor-borders)',
                    borderRadius: 'var(--editor-radius-control)',
                    cursor: 'pointer',
                  }}
                />
                <input
                  type="text"
                  className="editor-input text-mono"
                  value={glowColor}
                  onChange={(e) => setGlowColor(e.target.value)}
                  style={{ flex: 1 }}
                />
              </div>
            </>
          )}
        </div>

        {/* Background Badge Toggle */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', fontWeight: 500, color: 'var(--editor-text)' }}>
            <span>Background Badge</span>
            <input
              type="checkbox"
              checked={badgeEnabled}
              onChange={(e) => setBadgeEnabled(e.target.checked)}
              style={{ accentColor: 'var(--editor-accent-cyan)' }}
            />
          </label>
        </div>
      </div>

      {/* Text Animation */}
      <div style={{ marginBottom: '16px' }}>
        <div className="section-heading">Text Animation</div>

        {/* Animation Type */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            Animation
          </label>
          <div style={{ position: 'relative' }}>
            <select
              className="editor-input"
              value={animation}
              onChange={(e) => setAnimation(e.target.value)}
              style={{ width: '100%', paddingRight: '32px', appearance: 'none' }}
            >
              <option>Slide In & Pulse</option>
              <option>Fade In</option>
              <option>Typewriter</option>
              <option>Glitch</option>
              <option>None</option>
            </select>
            <ChevronDown size={14} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--editor-muted)' }} />
          </div>
        </div>

        {/* Duration */}
        <div style={{ marginBottom: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 500, color: 'var(--editor-muted)', marginBottom: '6px' }}>
            <span>Duration</span>
            <span className="text-mono" style={{ color: 'var(--editor-accent-cyan)' }}>{duration.toFixed(1)}s</span>
          </label>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--editor-accent-cyan)' }}
          />
        </div>
      </div>

      {/* Position & Alignment */}
      <div style={{ marginBottom: '16px' }}>
        <div className="section-heading">Position & Alignment</div>

        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
          <button className="icon-button" aria-label="Align Left">
            <AlignLeft size={16} />
          </button>
          <button className="icon-button active" aria-label="Align Center">
            <AlignCenter size={16} />
          </button>
          <button className="icon-button" aria-label="Align Right">
            <AlignRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
