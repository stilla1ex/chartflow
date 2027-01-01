'use client';

import { useState } from 'react';

interface HeroProps {
  onFocusChange?: (focus: string) => void;
}

export function Hero({ onFocusChange }: HeroProps) {
  const [activeFocus, setActiveFocus] = useState('ohlc');

  const handleFocusChange = (focus: string) => {
    setActiveFocus(focus);
    onFocusChange?.(focus);
  };

  return (
    <section 
      id="features"
      className="relative py-16 border-b text-center"
      style={{
        background: `radial-gradient(ellipse 65% 42% at 50% 6%, rgba(45, 212, 191, 0.12), transparent 72%), #0b0e13`,
        borderColor: 'rgba(255, 255, 255, 0.05)'
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Heading */}
        <h1 className="text-5xl md:text-6xl font-bold mb-4" style={{ letterSpacing: '-0.03em', lineHeight: 1.08, color: '#eef2f6' }}>
          Bring Market Movements to Life
        </h1>

        {/* Subheading */}
        <p className="max-w-3xl mx-auto text-lg mb-7 leading-relaxed" style={{ color: '#9aa5b4' }}>
          The dedicated trading chart animation studio for forex traders, SMC educators, and financial content creators. Build realistic OHLC candle sequences, animate sweeps &amp; structure shifts, and export viral 9:16 video in seconds—no video editing experience required.
        </p>

        {/* CTA Buttons */}
        <div className="flex justify-center gap-3 flex-wrap mb-5">
          <button 
            className="px-6 py-3 rounded-md font-semibold text-sm flex items-center gap-2 transition-all hover:brightness-110"
            style={{ background: '#2DD4BF', color: '#052e2d' }}
          >
            Create an Animation — Free →
          </button>
          <button 
            className="px-6 py-3 rounded-md text-sm flex items-center gap-2 border transition-colors"
            style={{ borderColor: 'rgba(255, 255, 255, 0.08)', color: '#eef2f6' }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            ▶ Watch 1-Min Demo
          </button>
        </div>

        {/* Social Proof */}
        <div className="text-sm mb-8" style={{ color: '#6e7887' }}>
          ★ 4.8/5 on Product Hunt · Over 140,000+ animations exported by 24,000+ educators &amp; analysts
        </div>

        {/* Chart Mockup */}
        <div className="mb-10">
          <img 
            src="/hero.png" 
            alt="ChartFlow Editor Interface" 
            className="w-full rounded-2xl shadow-2xl"
            style={{
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
              border: '1px solid rgba(45, 212, 191, 0.2)'
            }}
          />
        </div>

        {/* Logos Section */}
        <div className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#6e7887', letterSpacing: '0.08em' }}>
          Powering content for the world's leading trading educators &amp; academies
        </div>
        <div className="flex flex-wrap justify-center items-center gap-8" style={{ fontSize: '15px', fontWeight: 700, color: '#b8c2cf' }}>
          <span>MERCER FX</span>
          <span>PROPFLOW</span>
          <span>▲ ALPHA<br className="hidden"/><small style={{ fontSize: '11px', fontWeight: 500, color: '#6e7887' }}>TRADERS</small></span>
          <span>LONDON<br className="hidden"/><small style={{ fontSize: '11px', fontWeight: 500, color: '#6e7887' }}>SESSION LABS</small></span>
          <span>▼ VERTEX FX</span>
          <span>SMC<br className="hidden"/><small style={{ fontSize: '11px', fontWeight: 500, color: '#6e7887' }}>EXECUTION GROUP</small></span>
        </div>
      </div>
    </section>
  );
}
