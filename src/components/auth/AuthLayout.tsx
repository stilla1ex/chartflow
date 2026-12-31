'use client';

import React from 'react';
import { Award } from 'lucide-react';
import { ChartFlowLogo } from '@/src/components/editor/ChartFlowLogo';

// ── Decorative background candles ─────────────────────────────────────────────

export function DecorativeCandles() {
  const left: [number,number,number,number,number][] = [
    [30,340,310,290,360],[65,310,270,255,325],[100,270,240,225,285],
    [135,240,205,190,255],[170,205,230,195,245],[205,230,250,220,265],
    [240,250,275,240,290],[275,275,310,265,325],
  ];
  const right: [number,number,number,number,number][] = [
    [820,420,390,375,435],[855,390,355,340,400],[890,355,310,295,365],
    [925,310,275,260,320],[960,275,240,225,285],[995,240,205,190,250],
    [1030,205,170,155,215],[1065,170,140,125,180],[1100,140,110,95,150],
  ];
  const renderCandle = ([x,o,c,h,l]: [number,number,number,number,number], i: number) => {
    const bull = c < o;
    const col = bull ? 'rgba(31,168,130,0.12)' : 'rgba(239,74,69,0.1)';
    const bTop = Math.min(o,c), bH = Math.max(Math.abs(c-o),2);
    return (
      <g key={i}>
        <line x1={x+8} y1={h} x2={x+8} y2={l} stroke={col} strokeWidth="1.5"/>
        <rect x={x} y={bTop} width={16} height={bH} fill={col} rx="1"/>
      </g>
    );
  };
  return (
    <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none' }}>
      {left.map(renderCandle)}
      {right.map(renderCandle)}
    </svg>
  );
}

// ── Grid background ───────────────────────────────────────────────────────────

export function GridBg() {
  return (
    <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none' }}>
      <defs>
        <pattern id="grid80" width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="1"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid80)"/>
    </svg>
  );
}

// ── Editor preview fallback ───────────────────────────────────────────────────

export function EditorPreviewFallback() {
  return (
    <svg viewBox="0 0 652 404" style={{ width:'100%', height:'100%' }}>
      <rect width={652} height={404} fill="#0D1117"/>
      {Array.from({length:9},(_,i)=><line key={`h${i}`} x1={0} y1={(i+1)*40} x2={652} y2={(i+1)*40} stroke="#1A2029" strokeWidth="0.5"/>)}
      {Array.from({length:16},(_,i)=><line key={`v${i}`} x1={(i+1)*40} y1={0} x2={(i+1)*40} y2={404} stroke="#1A2029" strokeWidth="0.5"/>)}
      {[[80,220,180,160,240],[120,180,140,120,195],[160,140,170,130,185],[200,170,195,160,210],
        [240,195,160,145,205],[280,160,130,115,165],[320,130,110,95,140],[360,110,145,100,160],
        [400,145,170,135,180],[440,170,190,160,200],[480,190,210,180,220],[520,210,230,200,240],
      ].map(([x,o,c,h,l],i)=>{
        const bull=c<o; const col=bull?'#1FA882':'#EF4A45';
        const bTop=Math.min(o,c); const bH=Math.max(Math.abs(c-o),2);
        return <g key={i}><line x1={x+9} y1={h} x2={x+9} y2={l} stroke={col} strokeWidth="1.2"/><rect x={x} y={bTop} width={18} height={bH} fill={col} rx="1"/></g>;
      })}
      <rect x={8} y={8} width={180} height={20} rx="3" fill="#141C25" stroke="#2A343F" strokeWidth="0.6"/>
      <text x={16} y={21} fill="#9FA8B3" fontSize="9" fontFamily="monospace">EUR/USD Liquidity Sweep &amp; MSS</text>
    </svg>
  );
}

// ── Google / GitHub marks ─────────────────────────────────────────────────────

export function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  );
}

export function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="#E6E8EB" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
  );
}

// ── Shared input style ────────────────────────────────────────────────────────

export const inputStyle: React.CSSProperties = {
  width: '100%', height: 41, background: '#222A35', border: '1px solid #2F3947',
  borderRadius: 7, color: '#E6E8EB', fontSize: 14, padding: '0 12px',
  outline: 'none', fontFamily: 'Inter, system-ui, sans-serif', boxSizing: 'border-box',
};

// ── Green Checkbox ────────────────────────────────────────────────────────────

import { Check } from 'lucide-react';

export function Checkbox({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <span onClick={onChange} style={{
      width:17, height:17, borderRadius:4,
      background: checked ? '#18A57A' : '#222A35',
      border: checked ? '1px solid #18A57A' : '1px solid #2F3947',
      display:'inline-flex', alignItems:'center', justifyContent:'center',
      cursor:'pointer', flexShrink:0,
    }}>
      {checked && <Check size={11} strokeWidth={2.5} style={{ color:'#fff' }} />}
    </span>
  );
}

// ── AuthLayout ────────────────────────────────────────────────────────────────

interface FeatureItem {
  text: string;
  style?: 'check' | 'bullet';
}

interface AuthLayoutProps {
  // Left panel
  leftHeading: string;
  features: FeatureItem[];
  featureStyle?: 'check' | 'bullet';
  trustText: string;
  // Right side
  topLinks: string[];
  footer: string;
  // Card content
  children: React.ReactNode;
}

export function AuthLayout({
  leftHeading,
  features,
  featureStyle = 'check',
  trustText,
  topLinks,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <div style={{
      display:'flex', width:'100vw', height:'100vh', overflow:'hidden',
      fontFamily:'Inter, system-ui, sans-serif', background:'#0D1117',
    }}>
      <style>{`
        @media (max-width: 1024px) { .auth-left { display: none !important; } }
      `}</style>

      {/* ── LEFT PANEL ── */}
      <div className="auth-left" style={{
        width:749, flexShrink:0, background:'#151B24',
        borderRight:'1px solid #2F3947', display:'flex', flexDirection:'column',
        padding:'0 48px', overflow:'hidden',
      }}>
        {/* Logo */}
        <div style={{ display:'flex', alignItems:'center', gap:14, paddingTop:49 }}>
          <div style={{ width:56, height:56, borderRadius:12, border:'1px solid #2F3947',
            background:'#12302F', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <ChartFlowLogo size={40} />
          </div>
          <div>
            <div style={{ fontSize:24, fontWeight:600, color:'#E6E8EB' }}>ChartFlow</div>
            <div style={{ fontSize:15, color:'#77818B', marginTop:2 }}>Bring market movements to life</div>
          </div>
        </div>

        {/* Editor preview */}
        <div style={{ marginTop:36, borderRadius:8, border:'1px solid #2F3947',
          overflow:'hidden', height:404, background:'#0D1117', flexShrink:0, position:'relative' }}>
          <img
            src="/assets/editor-preview.png"
            alt="Animation Editor Preview"
            style={{ width:'100%', height:'100%', objectFit:'cover', display:'block', position:'absolute', inset:0 }}
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
          <EditorPreviewFallback />
        </div>

        {/* Features */}
        <div style={{ marginTop:40 }}>
          <div style={{ fontSize:25, fontWeight:600, color:'#E6E8EB', marginBottom:20 }}>
            {leftHeading}
          </div>
          {features.map((f, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:12, marginBottom: i < features.length-1 ? 16 : 0 }}>
              {featureStyle === 'check' ? (
                <span style={{ width:18, height:18, borderRadius:'50%', background:'#12332B',
                  border:'1px solid #18A57A44', display:'flex', alignItems:'center',
                  justifyContent:'center', flexShrink:0 }}>
                  <Check size={11} strokeWidth={2.5} style={{ color:'#18A57A' }} />
                </span>
              ) : (
                <span style={{ width:7, height:7, borderRadius:'50%', background:'#4A5566',
                  flexShrink:0 }} />
              )}
              <span style={{ fontSize:14, color:'#9FA8B3' }}>{f.text}</span>
            </div>
          ))}
        </div>

        {/* Trust badge */}
        <div style={{ marginTop:'auto', marginBottom:32,
          border:'1px solid #2F3947', borderRadius:8,
          padding:'14px 20px', display:'flex', alignItems:'center', gap:12,
          background:'#1A2029' }}>
          <Award size={20} strokeWidth={1.5} style={{ color:'#18A57A', flexShrink:0 }} />
          <span style={{ fontSize:14, color:'#9FA8B3' }}>{trustText}</span>
        </div>
      </div>

      {/* ── RIGHT SIDE ── */}
      <div style={{ flex:1, background:'#0D1117', position:'relative',
        display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <GridBg />
        <DecorativeCandles />

        {/* Top links */}
        <div style={{ position:'absolute', top:36, right:24, display:'flex',
          alignItems:'center', gap:28, zIndex:2 }}>
          {topLinks.map(l => (
            <a key={l} href="#" style={{ fontSize:14, color:'#77818B', textDecoration:'none', transition:'color 150ms' }}
              onMouseEnter={e => (e.currentTarget.style.color='#E6E8EB')}
              onMouseLeave={e => (e.currentTarget.style.color='#77818B')}>
              {l}
            </a>
          ))}
        </div>

        {/* Card */}
        <div style={{ position:'relative', zIndex:2, margin:'auto', width:452+64, maxWidth:'90vw' }}>
          <div style={{ background:'#1A2029', border:'1px solid #2F3947', borderRadius:12,
            padding:'32px 32px 28px', boxShadow:'0 24px 64px rgba(0,0,0,0.5)' }}>
            {children}
          </div>
        </div>

        {/* Footer */}
        <div style={{ position:'absolute', bottom:16, left:0, right:0, textAlign:'center',
          fontSize:13, color:'#77818B', zIndex:2 }}>
          {footer}
        </div>
      </div>
    </div>
  );
}
