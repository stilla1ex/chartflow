# ChartFlow Editor Specification

## SCOPE

- Existing Next.js + TypeScript project. Reuse its styling approach.
- UI and local interaction only. Do not call save APIs, autosave, change the backend or write to the database. Show the real project title; all other content is sample data in one typed mock file.
- Own editor header on this page only. Other pages are unchanged.
- Use the ChartFlow logo. Do not draw window minimize, maximize or close buttons.

## THEME (define as CSS variables)

**Colors:**
- App: #0E1013
- Panels: #17191D
- Raised: #1F2227
- Hover: #272B31
- Borders: #2A2E35
- Text: #E8EAED
- Muted: #8A9099
- Accent teal: #22D3C5
- Active tool background: rgba(34,211,197,0.12)
- Text clips: #6D5CE0
- Selection handles: #8B7CF6
- Bullish: #26A69A
- Bearish: #EF4444

**Spacing & Style:**
- Radius: controls 6px, panels 10px
- Gap between panels: 6px
- Shadows:
  - Floating bars: 0 8px 24px rgba(0,0,0,0.45)
  - Menus: 0 12px 32px rgba(0,0,0,0.55)
  - Active tool: 0 0 0 1px #22D3C5, 0 0 12px rgba(34,211,197,0.45)
  - No shadows on docked panels

**Typography:**
- Font: Inter 12-13px
- Monospace: JetBrains Mono for timecodes and numbers
- Icons: Lucide, 16-18px

## LAYOUT (full viewport, no page scroll)

### 1. HEADER (48px)
- Logo
- Menu (includes "Back to Dashboard")
- File, Edit, Layout, Tools, View, Export menus
- Centre: "Project title - 9:16 [Saved]"
- Right: Account chip and teal Export button

### 2. ICON RAIL (72px)
Vertical icons with labels:
- Media
- Audio
- Text
- Stickers
- Effects
- Transitions
- SMC Overlays
- Filters
- Candle Builder
- Library

Icon above label. Clicking one changes the side panel.

### 3. SIDE PANEL (300px)
Scrollable, collapsible, with search and filter.

**Text Panel:**
- Add Heading, Add Body Text
- Financial Presets: Liquidity Sweep, Fair Value Gap, Market Structure Shift, Break of Structure, Take Profit, Stop Loss, Order Block, Volume Spike
- Text Styles: Liquidity Sweep, Trend, Neon Glow, Background Tags, Callout Badges
- Animations: Typewriter, Fade In, Slide Up, Glitch, Pulse

**Media Panel:**
- Import, video clips, candlestick assets

**Audio Panel:**
- Music, effects, record voiceover

**SMC Overlays Panel:**
- BSL, SSL, Sweep, BOS, CHOCH, MSS, FVG, Order Block, Breaker

**Candle Builder Panel:**
- Single candle, candle group (trend, count, volatility), patterns

**Other Panels:**
- Stickers, Effects, Transitions, Filters, Library: tiles or clean empty state

### 4. CANVAS (fills remaining space)
- Dotted background
- "9:16 Artboard" label
- Centred chart frame with grid, candles, price axis, FVG zone and labels
- Zoom, fit and pan controls

### 5. FLOATING TOOLBAR
Vertical, left side of canvas. One button per group, long-press or arrow opens flyout:

- Select (V), Hand (H)
- Candle (C), candle group
- Trendline (T), ray, horizontal, vertical, arrow
- Path/Pen (P), brush
- Text (X), callout
- Eraser (E)
- Rectangle (R), circle
- Fibonacci, long, short, measure
- Camera focus, spotlight
- Comment
- Zoom (Z)

Tooltips show name and shortcut.

### 6. CONTEXT BAR
Floating beside selected object:
- Font, size, bold, italic, underline, colour, alignment, more, close
- Lock, duplicate, delete

### 7. INSPECTOR (320px)
Tabs: Video, Audio, SMC & ICT, Animation, Speed

**Content follows selection:**
- Text: content, font, size, style, colour, letter spacing, line height, glow and glow colour, background badge, animation, duration, position and alignment
- Candle: OHLC, body and wick colour, wick thickness, opacity, animation
- Drawing: colour, thickness, opacity, line style, label
- Nothing selected: canvas ratio, background, grid

### 8. TIMELINE (300px, resizable)

**Toolbar:**
- Left: select mode, undo, redo, delete, split, adjust, speed, timer
- Right: record, snap, link, volume, zoom slider

**Ruler:**
- Draggable teal playhead

**Tracks:**
- Icon headers with mute/hide/lock buttons
- Text (purple clips)
- Overlays (thumbnail clips and add button)
- Video (candle clip)
- Audio 1 (waveform with volume points)
- Audio 2 (voiceover)
- Selected clip has glowing outline and side handles

## INTERACTION

Rail, tabs, tools, flyouts, menus, sliders, toggles, collapse, selection, clip selection, playhead drag and zoom work locally. Actions not built show "Coming soon". Escape closes menus and flyouts. Selecting on canvas highlights the clip and fills the inspector.

## RESPONSIVE

- **1600px+**: all panels
- **1280-1599**: side panel 260, inspector 280
- **1024-1279**: side panel and inspector become slide-over drawers; only one open
- **768-1023**: rail becomes bottom bar, timeline 220px, header menus collapse into Menu
- **Below 768**: canvas on top; Tools, Assets, Properties and Timeline as bottom sheets; touch targets 44px

Resize handles for panels on desktop. No horizontal page scroll.

## QUALITY

- Keyboard accessible with visible focus
- Aria labels on icon buttons
- No any types
- Separate components per region
- Correct English spelling

## PHASES

1. Theme and layout shell
2. Rail and side panel
3. Canvas and toolbars
4. Inspector
5. Timeline
6. Responsiveness

After each, run npm run type-check and npm run test, show exit codes and stop for "next".
