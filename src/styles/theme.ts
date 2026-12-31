export const theme = {
  colors: {
    // Backgrounds
    appBg: '#0B0E14',
    canvasBg: '#0D1017',
    panelBg: '#11151C',
    inputBg: '#171C25',
    hoverBg: '#252B36',

    // Borders
    border: '#222833',

    // Text
    primary: '#E6E8EB',
    secondary: '#8B93A1',
    muted: '#5B6270',

    // Trading
    bullish: '#26A69A',
    bearish: '#EF5350',
    bearishAlt: '#F87171',
    bearishBright: '#EF4444',

    // Brand
    accent: '#2DD4BF', // teal

    // FVG
    fvgBg: '#F9C6B8',
  },

  spacing: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
  },

  sizing: {
    topNavHeight: '64px',
    projectBarHeight: '64px',
    leftSidebarWidth: '242px',
    rightPanelWidth: '334px',
    timelineHeight: '302px',
    toolIconSize: '16px',
  },

  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    monoFamily: "'JetBrains Mono', monospace",

    base: { fontSize: '13px', lineHeight: '1.5' },
    sm: { fontSize: '12px', lineHeight: '1.4' },
    xs: { fontSize: '11px', lineHeight: '1.4' },
    brandLg: { fontSize: '16px', fontWeight: '600' },
    sectionTitle: { fontSize: '13px', fontWeight: '600' },
  },

  radii: {
    control: '6px',
    tabGroup: '8px',
  },

  borders: {
    thin: '1px',
  },
};

export type Theme = typeof theme;
