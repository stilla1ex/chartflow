'use client';

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';

export default function Home() {
  const [activeFocus, setActiveFocus] = useState('ohlc');

  return (
    <>
      <Navbar />

      <main>
        <Hero onFocusChange={setActiveFocus} />

        {/* 3 Pillars */}
        <section id="templates" className="py-12 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-center text-2xl font-bold mb-7" style={{ letterSpacing: '-0.015em', color: '#eef2f6' }}>
              Built specifically for financial education, not generic video editing.
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
              {[
                { icon: '✎', title: 'Precision Candle Engine', desc: 'Generate and control individual candles with actual valid OHLC values. Animate wicks, body growth, and live formation sequentially or in bulk.' },
                { icon: '◫', title: 'Native SMC & ICT Overlays', desc: 'Animate Liquidity Sweeps, BOS, MSS, CHOCH, Fair Value Gaps (FVG), Order Blocks, and Risk/Reward overlays in one click. Fully editable vector edits.' },
                { icon: '▶', title: 'Engineered for 9:16 & 16:9 Video', desc: 'Instant vertical layout optimized for Instagram Reels, TikTok, YouTube Shorts, and widescreen YouTube. Smooth camera transitions and 60 FPS export.' }
              ].map((pillar, i) => (
                <article 
                  key={i}
                  className="p-5 rounded-xl border transition-colors"
                  style={{
                    background: '#12171d',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.18)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'}
                >
                  <div className="text-lg mb-3" style={{ color: '#2DD4BF' }}>{pillar.icon}</div>
                  <h3 className="font-semibold mb-2 text-base" style={{ color: '#eef2f6' }}>{pillar.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: '#9aa5b4' }}>{pillar.desc}</p>
                </article>
              ))}
            </div>
            <div className="text-center text-sm" style={{ color: '#6e7887' }}>
              Start animating today — no credit card required
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-14 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}>
          <div className="max-w-7xl mx-auto px-6">
            <h2 className="text-center text-2xl font-bold mb-8" style={{ color: '#eef2f6' }}>Loved by Over 24,000 Trading Educators & Creators</h2>
            <div className="grid md:grid-cols-3 gap-4 mb-8">
              {[
                { name: 'Sarah M.', role: 'Forex Educator', quote: 'ChartFlow has transformed how I create content. My students love the visual clarity.' },
                { name: 'James K.', role: 'SMC Analyst', quote: 'Finally, a tool built for traders, not generic video editors. Game-changer.' },
                { name: 'Elena R.', role: 'Content Creator', quote: 'The 9:16 export is perfect for TikTok & Reels. My engagement is 3x higher now.' }
              ].map((testimonial, i) => (
                <article 
                  key={i}
                  className="p-5 rounded-lg border"
                  style={{
                    background: '#12171d',
                    border: '1px solid rgba(255, 255, 255, 0.08)'
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold" style={{ background: '#1b2432', border: '1px solid rgba(255, 255, 255, 0.08)', color: '#cfe0f5' }}>
                      {testimonial.name[0]}
                    </div>
                    <div>
                      <div className="font-semibold text-sm" style={{ color: '#eef2f6' }}>{testimonial.name}</div>
                      <div className="text-xs" style={{ color: '#6e7887' }}>{testimonial.role}</div>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed" style={{ color: '#9aa5b4' }}>"{testimonial.quote}"</p>
                </article>
              ))}
            </div>
            <div className="text-center text-sm" style={{ color: '#6e7887', fontFamily: 'monospace' }}>
              <strong style={{ color: '#eef2f6' }}>180,000+</strong> animations exported · <strong style={{ color: '#eef2f6' }}>24,000+</strong> active educators
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section 
          className="py-14 border-b text-center"
          style={{
            background: `radial-gradient(ellipse 55% 65% at 50% 50%, rgba(45, 212, 191, 0.11), transparent 72%), #0b0e13`,
            borderColor: 'rgba(255, 255, 255, 0.05)'
          }}
        >
          <div className="max-w-2xl mx-auto px-6">
            <h2 className="text-3xl font-bold mb-3" style={{ letterSpacing: '-0.02em', color: '#eef2f6' }}>
              Bring Your Market Analysis to Life
            </h2>
            <p className="mb-6 text-base" style={{ color: '#9aa5b4' }}>
              Stop spending hours in complex video editors. Join over 24,000 trading educators, academies, and content creators building professional chart animations in minutes.
            </p>
            <div className="flex justify-center gap-3 flex-wrap">
              <button 
                className="px-6 py-3 rounded-md font-semibold text-sm transition-all hover:brightness-110"
                style={{ background: '#2DD4BF', color: '#052e2d' }}
              >
                Create Your First Animation — Free
              </button>
              <button 
                className="px-6 py-3 rounded-md text-sm border transition-colors"
                style={{ borderColor: 'rgba(255, 255, 255, 0.08)', color: '#eef2f6' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                See Pro Features
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 px-6" style={{ background: '#090c10', color: '#9aa5b4' }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-5 gap-7 pb-8 border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.05)' }}>
          <div>
            <div className="font-bold mb-3" style={{ color: '#eef2f6' }}>ChartFlow</div>
            <p className="text-xs leading-relaxed" style={{ color: '#6e7887' }}>The motion studio for trading educators and content creators. Build professional chart animations in minutes.</p>
          </div>
          {[
            { title: 'Product', links: ['Features', 'Pricing', 'Templates', 'Export'] },
            { title: 'Resources', links: ['Documentation', 'Tutorials', 'Community', 'API'] },
            { title: 'Company', links: ['About', 'Blog', 'Careers', 'Status'] },
            { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Compliance'] }
          ].map((col, i) => (
            <div key={i}>
              <h4 className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#eef2f6', letterSpacing: '0.08em' }}>{col.title}</h4>
              <ul className="space-y-2 text-xs">
                {col.links.map((link, j) => (
                  <li key={j}><a href="#" className="hover:text-white transition-colors">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-3 pt-5 text-xs" style={{ color: '#6e7887', fontFamily: 'monospace' }}>
          <p>&copy; 2024 ChartFlow. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span style={{ color: '#2DD4BF' }}>●</span>
            <span>Status: Operational</span>
          </div>
        </div>
      </footer>
    </>
  );
}
