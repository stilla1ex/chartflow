'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { AuthLayout } from '@/src/components/auth/AuthLayout';

function validatePassword(p: string) {
  if (p.length < 8) return 'At least 8 characters required';
  if (!/[0-9]/.test(p)) return 'Must include at least one number';
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p)) return 'Must include at least one symbol';
  return '';
}

export function ResetPasswordClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!token) {
      errs.submit = 'Invalid or missing reset token';
      setErrors(errs);
      return;
    }

    const pwErr = validatePassword(password);
    if (pwErr) errs.password = pwErr;
    if (password !== confirmPassword) errs.confirmPassword = 'Passwords do not match';

    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setErrors({ submit: data.message || 'Failed to reset password' });
        return;
      }

      setSubmitted(true);
    } catch (err) {
      setErrors({ submit: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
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
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.35rem', fontWeight: 600, color: '#EF4A45', marginBottom: 12 }}>
            Invalid Reset Link
          </div>
          <div style={{ fontSize: '0.95rem', color: '#77818B', marginBottom: 24 }}>
            This reset link is invalid or has expired.
          </div>
          <a href="/forgot-password" style={{
            display: 'inline-block',
            color: '#2FB59C',
            textDecoration: 'none',
            fontWeight: 500,
          }}>
            Request a new reset link
          </a>
        </div>
      </AuthLayout>
    );
  }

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
            Password reset successful
          </div>
          <div style={{ fontSize: '0.95rem', color: '#77818B' }}>
            Your password has been updated. You can now sign in with your new password.
          </div>
        </div>

        <button
          onClick={() => router.push('/signin')}
          style={{
            width: '100%',
            height: 44,
            background: '#18A57A',
            border: 'none',
            borderRadius: 7,
            color: '#fff',
            fontSize: '0.98rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
          onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.1)')}
          onMouseLeave={e => (e.currentTarget.style.filter = 'none')}
        >
          Go to sign in
        </button>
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
          Set your new password
        </div>
        <div style={{ fontSize: '0.95rem', color: '#77818B' }}>
          Enter a strong password to secure your account
        </div>
      </div>

      <form onSubmit={submit} noValidate>
        {/* Password */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: '0.90rem', color: '#9FA8B3', display: 'block', marginBottom: 5 }}>
            New Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              style={{
                width: '100%',
                height: 44,
                background: '#1A2432',
                border: `1px solid ${errors.password ? '#EF4A45' : '#2F3947'}`,
                borderRadius: 7,
                color: '#E6E8EB',
                fontSize: '0.95rem',
                paddingLeft: 12,
                paddingRight: 40,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPw(s => !s)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#77818B',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {showPw ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
            </button>
          </div>
          <div style={{ fontSize: '0.75rem', color: errors.password ? '#EF4A45' : '#77818B', marginTop: 3 }}>
            {errors.password || 'At least 8 characters with numbers & symbols'}
          </div>
        </div>

        {/* Confirm Password */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: '0.90rem', color: '#9FA8B3', display: 'block', marginBottom: 5 }}>
            Confirm Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showConfirmPw ? 'text' : 'password'}
              placeholder="••••••••••••"
              style={{
                width: '100%',
                height: 44,
                background: '#1A2432',
                border: `1px solid ${errors.confirmPassword ? '#EF4A45' : '#2F3947'}`,
                borderRadius: 7,
                color: '#E6E8EB',
                fontSize: '0.95rem',
                paddingLeft: 12,
                paddingRight: 40,
                fontFamily: 'inherit',
                boxSizing: 'border-box',
              }}
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw(s => !s)}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#77818B',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {showConfirmPw ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
            </button>
          </div>
          {errors.confirmPassword && <div style={{ fontSize: '0.75rem', color: '#EF4A45', marginTop: 3 }}>{errors.confirmPassword}</div>}
        </div>

        {errors.submit && <div style={{ fontSize: '0.90rem', color: '#EF4A45', marginBottom: 16 }}>{errors.submit}</div>}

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
          {loading ? 'Resetting…' : 'Reset Password'}
        </button>
      </form>

      <div style={{ textAlign: 'center', fontSize: '0.95rem', color: '#77818B' }}>
        <a href="/signin" style={{ color: '#2FB59C', textDecoration: 'none', fontWeight: 500 }}>
          Back to sign in
        </a>
      </div>
    </AuthLayout>
  );
}
