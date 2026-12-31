'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { fontSize, lineHeights, colors } from '@/src/lib/typography';
import {
  AuthLayout, GoogleMark, GitHubMark,
  Checkbox, inputStyle,
} from '@/src/components/auth/AuthLayout';

export function SignInClient() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [keepSigned, setKeepSigned] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address';
    if (!password.trim()) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password,
          keepSigned,
        }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        setErrors({ submit: data.message || 'Sign in failed' });
        return;
      }
      
      router.push('/dashboard');
    } catch (err) {
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      leftHeading="Professional Trading Chart Animation Studio"
      featureStyle="bullet"
      features={[
        { text: 'Dynamic OHLC Candle Builder & Sequence Engine' },
        { text: 'SMC & ICT Concept Annotations (BSL, MSS, FVG, OB)' },
        { text: 'Frame-by-Frame Multi-Track Timeline & Voiceover Sync' },
        { text: 'Deterministic 9:16 & 16:9 MP4 & GIF Export Studio' },
      ]}
      trustText="Trusted by 24,000+ Forex & Crypto Educators, Analysts & Content Creators"
      topLinks={['Documentation', 'Support']}
      footer="© 2026 ChartFlow Inc. • Version 1.4.2 - Desktop Creative Workstation"
    >
      {/* Logo */}
      <div style={{ display:'flex', justifyContent:'center', marginBottom:24 }}>
        <div style={{ width:65, height:65, borderRadius:14, border:'1px solid #2F3947',
          background:'#12302F', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
            <line x1="9" y1="7" x2="9" y2="25" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round"/>
            <rect x="6.5" y="12" width="5" height="8" rx="1" fill="#2DD4BF"/>
            <line x1="21" y1="6" x2="21" y2="26" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round"/>
            <rect x="18.5" y="10" width="5" height="9" rx="1" fill="#12302F" stroke="#2DD4BF" strokeWidth="1.5"/>
            <line x1="15" y1="10" x2="15" y2="22" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round"/>
            <rect x="13" y="13" width="4" height="6" rx="0.8" fill="#2DD4BF" opacity="0.7"/>
          </svg>
        </div>
      </div>

      {/* Title */}
      <div style={{ textAlign:'center', marginBottom:28 }}>
        <div style={{ fontSize:'1.35rem', fontWeight:600, color:'#E6E8EB', marginBottom:6 }}>
          Sign in to ChartFlow
        </div>
        <div style={{ fontSize:'0.95rem', color:'#77818B' }}>
          Enter your credentials to access your trading animation workspace
        </div>
      </div>

      {/* OAuth buttons */}
      {[
        { label:'Continue with Google', Icon: GoogleMark },
        { label:'Continue with GitHub', Icon: GitHubMark },
      ].map(({ label, Icon }) => (
        <button key={label} style={{
          width:'100%', height:46, background:'transparent',
          border:'1px solid #2F3947', borderRadius:7,
          color:'#E6E8EB', fontSize:'0.95rem', fontWeight:500, cursor:'pointer',
          display:'flex', alignItems:'center', justifyContent:'center',
          gap:10, marginBottom:14, transition:'background 150ms',
        }}
        onMouseEnter={e => (e.currentTarget.style.background='#222A35')}
        onMouseLeave={e => (e.currentTarget.style.background='transparent')}>
          <Icon />{label}
        </button>
      ))}

      {/* Divider */}
      <div style={{ display:'flex', alignItems:'center', gap:12, margin:'20px 0' }}>
        <div style={{ flex:1, height:1, background:'#2F3947' }} />
        <span style={{ fontSize:'0.75rem', color:'#77818B', whiteSpace:'nowrap' }}>OR CONTINUE WITH EMAIL</span>
        <div style={{ flex:1, height:1, background:'#2F3947' }} />
      </div>

      <form onSubmit={submit} noValidate>
        {/* Email */}
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:'0.90rem', color:'#9FA8B3', display:'block', marginBottom:5 }}>Email Address</label>
          <input
            ref={emailRef}
            autoFocus
            type="email"
            placeholder="name@workstation.com"
            style={{
              ...inputStyle,
              borderColor: errors.email ? '#EF4A45' : '#2F3947',
              '&:focus': { outline: 'none', boxShadow: '0 0 0 2px #4A5566' },
            } as any}
            value={email}
            onChange={e => setEmail(e.target.value)}
            onFocus={e => { e.currentTarget.style.boxShadow = '0 0 0 2px #4A5566'; }}
            onBlur={e => { e.currentTarget.style.boxShadow = 'none'; }}
          />
          {errors.email && <div style={{ fontSize:'0.75rem', color:'#EF4A45', marginTop:3 }}>{errors.email}</div>}
        </div>

        {/* Password with Forgot link */}
        <div style={{ marginBottom:16 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:5 }}>
            <label style={{ fontSize:'0.90rem', color:'#9FA8B3' }}>Password</label>
            <a href="/forgot-password" style={{ fontSize:'0.80rem', color:'#2FB59C', textDecoration:'none', fontWeight:500 }}>
              Forgot password?
            </a>
          </div>
          <div style={{ position:'relative' }}>
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              style={{
                ...inputStyle,
                borderColor: errors.password ? '#EF4A45' : '#2F3947',
                paddingRight:40,
              }}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button type="button" onClick={() => setShowPw(s => !s)}
              style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
                background:'transparent', border:'none', cursor:'pointer',
                color:'#77818B', display:'flex', alignItems:'center' }}>
              {showPw ? <EyeOff size={16} strokeWidth={1.5}/> : <Eye size={16} strokeWidth={1.5}/>}
            </button>
          </div>
          {errors.password && <div style={{ fontSize:'0.75rem', color:'#EF4A45', marginTop:3 }}>{errors.password}</div>}
        </div>

        {/* Keep me signed in checkbox */}
        <div style={{ display:'flex', alignItems:'center', gap:9, marginBottom:20 }}>
          <Checkbox checked={keepSigned} onChange={() => setKeepSigned(s => !s)} />
          <span style={{ fontSize:'0.90rem', color:'#9FA8B3' }}>Keep me signed in on this workstation</span>
        </div>

        {errors.submit && <div style={{ fontSize:'0.90rem', color:'#EF4A45', marginBottom:16 }}>{errors.submit}</div>}

        {/* Submit */}
        <button type="submit" disabled={loading} style={{
          width:'100%', height:44, background: loading ? '#128A63' : '#18A57A',
          border:'none', borderRadius:7, color:'#fff', fontSize:'0.98rem', fontWeight:600,
          cursor: loading ? 'wait' : 'pointer',
          transition:'filter 150ms',
          marginBottom:16,
        }}
        onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.filter='brightness(1.1)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter='none'; }}>
          {loading ? 'Signing in…' : 'Sign In to Workspace'}
        </button>
      </form>

      <div style={{ textAlign:'center', fontSize:'0.95rem', color:'#77818B', marginBottom:16 }}>
        Don't have an account?{' '}
        <a href="/signup" style={{ color:'#2FB59C', textDecoration:'none', fontWeight:500 }}>Create an account</a>
      </div>

      <div style={{ height:1, background:'#2F3947', marginBottom:14 }} />

      <div style={{ textAlign:'center', fontSize:'0.75rem', color:'#77818B' }}>
        By signing in, you agree to our{' '}
        <a href="#" style={{ color:'#2FB59C', textDecoration:'none' }}>Terms of Service</a>
        {' '}and{' '}
        <a href="#" style={{ color:'#2FB59C', textDecoration:'none' }}>Privacy Policy</a>
        .
      </div>
    </AuthLayout>
  );
}
