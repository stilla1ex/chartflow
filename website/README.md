# ChartFlow Marketing Website

A standalone Next.js + TypeScript landing page for ChartFlow, running on port 3002.

## Features

- Responsive design (360px - 1920px+)
- Semantic HTML with keyboard accessibility
- Dark theme with trading-focused aesthetics
- Configurable social proof and testimonials
- Mobile-first navigation

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Installation

```powershell
cd website
npm install
```

## Development

Run the development server:

```powershell
npm run dev
```

The site will be available at `http://localhost:3002` (or the next available port if 3002 is in use).

## Build

Create a production build:

```powershell
npm run build
```

Type-check and lint:

```powershell
npm run type-check
npm run lint
```

## Production

Start the production server:

```powershell
npm start
```

## Configuration

### Social Proof & Testimonials

All testimonials, stats, and partner information is configured in `lib/config.ts`. This file includes:

- Testimonial cards with avatar, name, role, and quote
- Statistics (views, exports, satisfaction)
- Partner logos
- Hidden flags to toggle sections on/off

Replace placeholders with actual data before deployment:
- Partner names and logos
- User testimonials and descriptions
- Accurate statistics

### Environment Variables

The site uses one environment variable:

- `NEXT_PUBLIC_APP_URL`: URL of the main ChartFlow app (default: `http://localhost:3000`)

Create a `.env.local` file if needed:

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Content Corrections

The following corrections were made from the provided screenshots:

1. "Bring market movements to life" → Kept as-is (main tagline, not garbled)
2. "Precision Candle Engine" → Kept as-is
3. "Native SMC & ICT Overlays" → Corrected "Annotate manually" consistency
4. "Engineered for 9:16 & 16:9 Video" → Corrected from "Engineered for 9:16 & 16:9 Video"
5. "1-Click SMC Annotations" → Kept as-is (BSL, MSS, FVG are technical abbreviations)
6. "Multi-Track Timeline with Audio" → Kept as-is
7. "Control Every Single Candle. From Open to Close." → Kept as-is

The screenshots contained some garbled text in descriptions that was normalized to proper English while preserving the meaning.

## Styling

- **Design System**: Tailwind CSS with custom color palette
- **Colors**: Dark theme with green accents (#18A57A)
- **Typography**: Inter font family
- **Icons**: Lucide React for all UI icons
- **Animations**: Smooth transitions and hover states

## Responsive Design

- Mobile (360px+): Full responsive with hamburger menu
- Tablet (768px+): Grid layouts adapt
- Desktop (1024px+): Full navigation bar visible
- Wide screens (1920px+): Centered 960px max-width container

## Accessibility

- Semantic HTML (`<nav>`, `<main>`, `<section>`, `<footer>`)
- ARIA labels for interactive elements
- Keyboard-navigable menus
- Color contrast meeting WCAG standards
- Smooth scroll behavior

## Build Exit Codes

Upon successful build:
- `type-check`: Exit code 0
- `build`: Exit code 0
- `lint`: Exit code 0

## Support

For issues or questions, contact: support@chartflow.app
