// Professional UX Typography System - Unified Design System
// Based on HTML reference design (proven readability & hierarchy)

export const fontSize = {
  // Base sizes (16px default)
  xs: '0.84375rem',        // 13.5px - small UI text
  sm: '0.8125rem',         // 13px - captions, kickers
  base: '0.875rem',        // 14px - nav, small buttons
  md: '0.90625rem',        // 14.5px - footer text, labels
  lg: '0.9375rem',         // 15px - body, card text
  xl: '0.96875rem',        // 15.5px - button text, emphasis
  '2xl': '1.0625rem',      // 17px - subtitle, strong body
  '3xl': '1.09375rem',     // 17.5px - sub-card headers
  '4xl': '1.125rem',       // 18px - brand mark
  '5xl': '1.5rem',         // 24px - pillar heading
  '6xl': '1.75rem',        // 28px - band title
  '7xl': '2rem',           // 32px - closing band h2
  h1: 'clamp(2.5rem, 5vw, 3.85rem)', // Hero - responsive
};

export const lineHeights = {
  tight: 1.08,
  normal: 1.55,
  relaxed: 1.6,
  loose: 1.65,
};

export const colors = {
  bg: '#0b0e13',
  bgHeader: '#0d1216',
  bgCard: '#12171d',
  bgCard2: '#161c24',
  bgPill: '#131d20',
  
  text: '#E6E8EB',
  textSecondary: '#9FA8B3',
  textMuted: '#77818B',
  
  borderDark: '#2F3947',
  borderLight: 'rgba(255, 255, 255, 0.08)',
  borderSoft: 'rgba(255, 255, 255, 0.05)',
  borderError: '#EF4A45',
  
  accent: '#2FB59C',
  accentDark: '#1FA582',
  
  error: '#EF4A45',
  success: '#18A57A',
  successDark: '#128A63',
  
  emeraldBright: '#19c37d',
  emerald: '#10b981',
  emeraldBorder: 'rgba(16, 185, 129, 0.35)',
  emeraldBg: 'rgba(16, 185, 129, 0.12)',
  
  red: '#ef4444',
  lightBlue: '#60a5fa',
};

// Map typography to component usage
export const typographyMap = {
  // Navigation & Headers
  headerNav: fontSize.base,           // 0.875rem
  brandMark: fontSize['4xl'],         // 1.125rem
  brandSub: fontSize.sm,              // 0.8125rem
  
  // Hero Section
  heroBadge: fontSize.sm,             // 0.8125rem
  heroTitle: fontSize.h1,             // clamp(2.5rem, 5vw, 3.85rem)
  heroSubtitle: fontSize['2xl'],      // 1.0625rem
  heroProof: fontSize.base,           // 0.875rem
  
  // Buttons & CTAs
  btnGhost: fontSize.base,            // 0.875rem
  btnPrimary: fontSize.xl,            // 0.96875rem
  btnSecondary: fontSize.xl,          // 0.96875rem
  
  // Cards & Content
  pillarIcon: fontSize['2xl'],        // 1.0625rem
  pillarTitle: fontSize['3xl'],       // 1.09375rem
  pillarText: fontSize.lg,            // 0.9375rem
  cardTitle: fontSize['3xl'],         // 1.09375rem
  
  // Section Headers
  sectionHeading: fontSize['5xl'],    // 1.5rem
  bandTitle: fontSize['6xl'],         // 1.75rem
  
  // Footer
  footerText: fontSize.lg,            // 0.9375rem
  footerLabel: fontSize.sm,           // 0.8125rem
};
