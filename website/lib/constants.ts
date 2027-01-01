export const COLORS = {
  bg: '#0A0F16',
  card: '#151B24',
  border: '#252E3B',
  text: '#E6E8EB',
  muted: '#8B93A1',
  green: '#18A57A',
  red: '#EF4444',
} as const;

export const LAYOUT = {
  maxWidth: 960,
  viewportWidth: 1920,
  containerClass: 'max-w-[960px] mx-auto px-base',
} as const;

export const appConfig = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  websiteUrl: process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://localhost:3002',
  currentYear: new Date().getFullYear(),
} as const;

export const NAV_ITEMS = [
  { label: 'Features', href: '#features' },
  { label: 'SMC & ICT Tools', href: '#tools' },
  { label: 'Templates', href: '#templates' },
  { label: 'Showcase', href: '#showcase' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
] as const;

export const FOOTER_LINKS = {
  product: [
    { id: 'features', label: 'Features', href: '#features' },
    { id: 'smc-tools', label: 'SMC & ICT Tools', href: '#tools' },
    { id: 'templates', label: 'Templates Library', href: '#templates' },
    { id: 'export', label: 'Export Formats', href: '#export' },
    { id: 'release-notes', label: 'Release Notes v2.4', href: '/docs/release-notes' },
  ],
  resources: [
    { id: 'foundation', label: 'Trading Foundation', href: '/docs/foundation' },
    { id: 'tutorials', label: 'Video Tutorials', href: '/docs/tutorials' },
    { id: 'docs', label: 'Documentation & Guides', href: '/docs' },
    { id: 'community', label: 'Community Discussion', href: '/community' },
    { id: 'api', label: 'API Reference', href: '/docs/api' },
  ],
  company: [
    { id: 'about', label: 'About Us', href: '/about' },
    { id: 'careers', label: 'Careers', href: '/careers' },
    { id: 'press', label: 'Press Kit', href: '/press' },
    { id: 'brand', label: 'Brand Guidelines', href: '/brand' },
    { id: 'status', label: 'Status & Systems Operations', href: '/status' },
  ],
  legal: [
    { id: 'terms', label: 'Terms of Service', href: '/legal/terms' },
    { id: 'privacy', label: 'Privacy Policy', href: '/legal/privacy' },
    { id: 'cookies', label: 'Cookie Settings', href: '/legal/cookies' },
    { id: 'data', label: 'Data Protection', href: '/legal/data-protection' },
    { id: 'liability', label: 'Financial Liability', href: '/legal/liability' },
  ],
} as const;
