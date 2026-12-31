'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { AuthLayout } from '@/src/components/auth/AuthLayout';

export function ForgotPasswordClient() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      if (!response.ok) {
        const data = await response.json();
        setError(data.message || 'Failed to send reset link');
        return;
      }
      
      setSubmitted(true);
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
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
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: '1.35rem', fontWeight: 600, color: '#E6E8EB', marginBottom: 6 }}>
            Check your email
          </div>
          <div style={{ fontSize: '0.95rem', color: '#77818B' }}>
            We've sent a password reset link to {email}
          </div>
        </div>

        <div style={{
          background: '#1A2432',
          border: '1px solid #2F3947',
          borderRadius: 7,
          padding: 16,
          marginBottom: 20,
        }}>
          <div style={{ fontSize: '0.90rem', color: '#9FA8B3', lineHeight: 1.6 }}>
            <p>• Check your inbox (and spam folder) for a reset link</p>
            <p>• The link expires in 1 hour</p>
            <p>• If you don't see it, you can try again or contact support</p>
          </div>
        </div>

        <button
          onClick={() => setSubmitted(false)}
          style={{
            width: '100%',
            height: 44,
            background: 'transparent',
            border: '1px solid #2F3947',
            borderRadius: 7,
            color: '#E6E8EB',
            fontSize: '0.98rem',
            fontWeight: 600,
            cursor: 'pointer',
            marginBottom: 16,
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#222A35')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          Try another email
        </button>

        <div style={{ textAlign: 'center', fontSize: '0.95rem', color: '#77818B' }}>
          <a href="/signin" style={{ color: '#2FB59C', textDecoration: 'none', fontWeight: 500 }}>
            ← Back to sign in
          </a>
        </div>
      </AuthLayout>
    );
  }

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
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
        <div style={{
          width: 65, height: 65, borderRadius: 14, border: '1px solid #2F3947',
          background: '#12302F', display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <svg width="44" height="44" viewBox="0 0 32 32" fill="none">
            <line x1="9" y1="7" x2="9" y2="25" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="6.5" y="12" width="5" height="8" rx="1" fill="#2DD4BF" />
            <line x1="21" y1="6" x2="21" y2="26" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="18.5" y="10" width="5" height="9" rx="1" fill="#12302F" stroke="#2DD4BF" strokeWidth="1.5" />
            <line x1="15" y1="10" x2="15" y2="22" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="13" y="13" width="4" height="6" rx="0.8" fill="#2DD4BF" opacity="0.7" />
          </svg>
        </div>
      </div>

      {/* Title */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ fontSize: '1.35rem', fontWeight: 600, color: '#E6E8EB', marginBottom: 6 }}>
          Reset your password
        </div>
        <div style={{ fontSize: '0.95rem', color: '#77818B' }}>
          Enter your email to receive a password reset link
        </div>
      </div>

      <form onSubmit={submit} noValidate>
        {/* Email */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: '0.90rem', color: '#9FA8B3', display: 'block', marginBottom: 5 }}>
            Email Address
          </label>
          <input
            type="email"
            placeholder="name@workstation.com"
            style={{
              width: '100%',
              height: 44,
              background: '#1A2432',
              border: `1px solid ${error ? '#EF4A45' : '#2F3947'}`,
              borderRadius: 7,
              color: '#E6E8EB',
              fontSize: '0.95rem',
              paddingLeft: 12,
              paddingRight: 12,
              fontFamily: 'inherit',
              boxSizing: 'border-box',
            }}
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          {error && <div style={{ fontSize: '0.75rem', color: '#EF4A45', marginTop: 3 }}>{error}</div>}
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading} style={{
          width: '100%',
          height: 44,
          background: loading ? '#128A63' : '#18A57A',
          border: 'none',
          borderRadius: 7,
          color: '#fff',
          fontSize: '0.98rem',
          fontWeight: 600,
          cursor: loading ? 'wait' : 'pointer',
          marginBottom: 16,
        }}
        onMouseEnter={e => { if (!loading) (e.currentTarget as HTMLButtonElement).style.filter = 'brightness(1.1)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = 'none'; }}>
          {loading ? 'Sending…' : 'Send Reset Link'}
        </button>
      </form>

      <div style={{ textAlign: 'center', fontSize: '0.95rem', color: '#77818B' }}>
        <a href="/signin" style={{ color: '#2FB59C', textDecoration: 'none', fontWeight: 500 }}>
          ← Back to sign in
        </a>
      </div>
    </AuthLayout>
  );
}
