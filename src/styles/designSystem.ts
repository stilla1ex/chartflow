// ChartFlow Design System
export const colors = {
  // Chrome & Panels
  appBg: '#0E1117',
  panelBg: '#161A23',
  panelBgAlt: '#0B0E14', // Canvas area
  
  // Borders & Dividers
  border: '#242B35',
  borderLight: '#3A424F',
  
  // Text
  textPrimary: '#F3F4F6',
  textSecondary: '#9CA3AF',
  textTertiary: '#6B7280',
  
  // Trading
  bullish: '#10B981',
  bearish: '#EF4444',
  bearishAlt: '#F87171',
  
  // Accents
  accent: '#3B82F6',
  accentDim: '#1E40AF',
  selection: '#1E5A96',
  
  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  
  // Overlay & Transparency
  overlay50: 'rgba(0, 0, 0, 0.5)',
  overlay75: 'rgba(0, 0, 0, 0.75)',
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  xxl: '32px',
};

export const sizing = {
  toolbarWidth: '48px',
  leftPanelWidth: '220px',
  rightPanelWidth: '320px',
  topBarHeight: '56px',
  bottomBarHeight: '240px',
};

export const typography = {
  fontFamily: `'Inter', 'Helvetica Neue', sans-serif`,
  monospace: `'JetBrains Mono', 'Courier New', monospace`,
  
  // Heading styles
  h1: { fontSize: '32px', fontWeight: 700, lineHeight: 1.2 },
  h2: { fontSize: '24px', fontWeight: 700, lineHeight: 1.3 },
  h3: { fontSize: '18px', fontWeight: 700, lineHeight: 1.4 },
  
  // Body styles
  body: { fontSize: '14px', fontWeight: 400, lineHeight: 1.5 },
  bodySm: { fontSize: '12px', fontWeight: 400, lineHeight: 1.4 },
  bodyXs: { fontSize: '11px', fontWeight: 400, lineHeight: 1.4 },
  
  // Monospace (prices, timecode, OHLC)
  mono: { fontSize: '13px', fontWeight: 500, fontFamily: `'JetBrains Mono', monospace`, fontVariantNumeric: 'tabular-nums' },
  monoSm: { fontSize: '11px', fontWeight: 500, fontFamily: `'JetBrains Mono', monospace`, fontVariantNumeric: 'tabular-nums' },
};

export const zIndex = {
  base: 0,
  dropdown: 100,
  modal: 1000,
  tooltip: 1100,
  notification: 1200,
};

export const borders = {
  thin: '1px solid',
  divider: `1px solid ${colors.border}`,
  dividerLight: `1px solid ${colors.borderLight}`,
};

export const shadows = {
  sm: '0 1px 2px 0 rgba(0,0,0,0.3)',
  md: '0 4px 6px -1px rgba(0,0,0,0.4)',
  lg: '0 10px 15px -3px rgba(0,0,0,0.5)',
};
