'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { fontSize, lineHeights, colors } from '@/src/lib/typography';
import {
  AuthLayout, GoogleMark, GitHubMark,
  Checkbox, inputStyle,
} from '@/src/components/auth/AuthLayout';

function validatePassword(p: string) {
  if (p.length < 8) return 'At least 8 characters required';
  if (!/[0-9]/.test(p)) return 'Must include at least one number';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p)) return 'Must include at least one symbol';
  return '';
}

export function SignUpClient() {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [workspace, setWorkspace] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [terms, setTerms] = useState(false);
  const [tips, setTips] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Required';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address';
    const pwErr = validatePassword(password);
    if (pwErr) errs.password = pwErr;
    if (!workspace.trim()) errs.workspace = 'Workspace name is required';
    if (!terms) errs.terms = 'You must agree to the terms';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName,
          email,
          password,
          workspace,
          terms: true,
          tips,
        }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        if (data.details) {
          setErrors(data.details);
        } else {
          setErrors({ submit: data.message || 'Sign up failed' });
        }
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
      leftHeading="Create Chart Animations in Minutes"
      featureStyle="check"
      features={[
        { text: 'Build, animate, and control individual OHLC candles' },
        { text: 'Illustrate SMC & ICT concepts: Sweeps, MSS, BOS, FVG, OB' },
        { text: 'Dynamic camera movement, zoom, and audio narration' },
        { text: 'Export 9:16, 16:9 & 1:1 MP4 for TikTok, Reels, & YouTube' },
      ]}
      trustText='Trusted by 24,000+ traders, educators, and creators worldwide.'
      topLinks={['Documentation', 'Pricing', 'Support']}
      footer="© 2026 ChartFlow Inc. • Version 1.4.2 • Professional Creative Workstation"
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
          Create your ChartFlow account
        </div>
        <div style={{ fontSize:'0.95rem', color:'#77818B' }}>
          Get started with your trading animation studio
        </div>
      </div>

      {/* OAuth buttons */}
      {[
        { label:'Sign up with Google', Icon: GoogleMark },
        { label:'Sign up with GitHub', Icon: GitHubMark },
      ].map(({ label, Icon }) => (
        <button key={label} style={{
          width:'100%', height:44, background:'transparent',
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
      <div style={{ display:'flex', alignItems:'center', gap:12, margin:'16px 0' }}>
        <div style={{ flex:1, height:1, background:'#2F3947' }} />
        <span style={{ fontSize:'0.75rem', color:'#77818B', whiteSpace:'nowrap' }}>OR SIGN UP WITH EMAIL</span>
        <div style={{ flex:1, height:1, background:'#2F3947' }} />
      </div>

      <form onSubmit={submit} noValidate>
        {/* Name + Workspace */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:17, marginBottom:14 }}>
          <div>
            <label style={{ fontSize:'0.90rem', color:'#9FA8B3', display:'block', marginBottom:5 }}>Full Name</label>
            <input style={{ ...inputStyle, borderColor: errors.fullName ? '#EF4A45' : '#2F3947' }}
              value={fullName} onChange={e => setFullName(e.target.value)} />
            <div style={{ fontSize:'0.75rem', color: errors.fullName ? '#EF4A45' : '#77818B', marginTop:3 }}>
              {errors.fullName || 'Your name'}
            </div>
          </div>
          <div>
            <label style={{ fontSize:'0.90rem', color:'#9FA8B3', display:'block', marginBottom:5 }}>Workspace / Brand Name</label>
            <input style={{ ...inputStyle, borderColor: errors.workspace ? '#EF4A45' : '#2F3947' }} 
              value={workspace} onChange={e => setWorkspace(e.target.value)} />
            <div style={{ fontSize:'0.75rem', color: errors.workspace ? '#EF4A45' : '#77818B', marginTop:3 }}>
              {errors.workspace || 'e.g., FX Academy'}
            </div>
          </div>
        </div>

        {/* Email */}
        <div style={{ marginBottom:14 }}>
          <label style={{ fontSize:'0.90rem', color:'#9FA8B3', display:'block', marginBottom:5 }}>Email Address</label>
          <input style={{ ...inputStyle, borderColor: errors.email ? '#EF4A45' : '#2F3947' }}
            type="email" placeholder="name@workstation.com"
            value={email} onChange={e => setEmail(e.target.value)} />
          {errors.email && <div style={{ fontSize:'0.75rem', color:'#EF4A45', marginTop:3 }}>{errors.email}</div>}
        </div>

        {/* Password */}
        <div style={{ marginBottom:16 }}>
          <label style={{ fontSize:'0.90rem', color:'#9FA8B3', display:'block', marginBottom:5 }}>Password</label>
          <div style={{ position:'relative' }}>
            <input style={{ ...inputStyle, borderColor: errors.password ? '#EF4A45' : '#2F3947', paddingRight:40 }}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPw(s => !s)}
              style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)',
                background:'transparent', border:'none', cursor:'pointer',
                color:'#77818B', display:'flex', alignItems:'center' }}>
              {showPw ? <EyeOff size={16} strokeWidth={1.5}/> : <Eye size={16} strokeWidth={1.5}/>}
            </button>
          </div>
          <div style={{ fontSize:'0.75rem', color: errors.password ? '#EF4A45' : '#77818B', marginTop:3 }}>
            {errors.password || 'At least 8 characters with numbers & symbols'}
          </div>
        </div>

        {/* Checkboxes */}
        <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:20 }}>
          <label style={{ display:'flex', alignItems:'flex-start', gap:9, cursor:'pointer' }}>
            <Checkbox checked={terms} onChange={() => setTerms(t => !t)} />
            <span style={{ fontSize:'0.90rem', color:'#9FA8B3', lineHeight:1.4 }}>
              I agree to the{' '}
              <a href="#" style={{ color:'#2FB59C', textDecoration:'none' }}>Terms of Service</a>
              {' '}and{' '}
              <a href="#" style={{ color:'#2FB59C', textDecoration:'none' }}>Privacy Policy</a>
            </span>
          </label>
          {errors.terms && <div style={{ fontSize:'0.75rem', color:'#EF4A45', marginLeft:26 }}>{errors.terms}</div>}
          <label style={{ display:'flex', alignItems:'flex-start', gap:9, cursor:'pointer' }}>
            <Checkbox checked={tips} onChange={() => setTips(t => !t)} />
            <span style={{ fontSize:'0.90rem', color:'#9FA8B3' }}>Send me tips, updates, and templates (optional)</span>
          </label>
        </div>

        {errors.submit && <div style={{ fontSize:'0.90rem', color:'#EF4A45', marginBottom:16 }}>{errors.submit}</div>}

        {/* Submit */}
        <button type="submit" disabled={loading} style={{
          width:'100%', height:44, background: loading ? '#128A63' : '#18A57A',
          border:'none', borderRadius:7, color:'#fff', fontSize:'0.98rem', fontWeight:600,
          cursor: loading ? 'wait' : 'pointer',
          display:'flex', alignItems:'center', justifyContent:'center', gap:9,
          transition:'filter 150ms', marginBottom:16,
        }}>
          {loading ? 'Creating account…' : <><span>Create Free Account</span><ArrowRight size={17} strokeWidth={2}/></>}
        </button>
      </form>

      <div style={{ textAlign:'center', fontSize:'0.95rem', color:'#77818B', marginBottom:16 }}>
        Already have an account?{' '}
        <a href="/signin" style={{ color:'#2FB59C', textDecoration:'none', fontWeight:500 }}>Sign in</a>
      </div>

      <div style={{ height:1, background:'#2F3947', marginBottom:14 }} />

      <div style={{ textAlign:'center', fontSize:'0.75rem', color:'#77818B' }}>
        No credit card required. Free tier includes up to 3 active projects.
      </div>
    </AuthLayout>
  );
}
