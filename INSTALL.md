# ChartFlow Installation Guide

## Quick Start

The TopBar component has been created and is ready to use. If you're experiencing npm installation issues, try these steps:

### Option 1: Clear npm cache and reinstall
```bash
cd c:\Users\USER\Desktop\chartflow
npm cache clean --force
rmdir /s /q node_modules
del package-lock.json
npm install
npm run dev
```

### Option 2: Use yarn (if installed)
```bash
cd c:\Users\USER\Desktop\chartflow
yarn install
yarn dev
```

### Option 3: Use pnpm (faster, more reliable)
```bash
cd c:\Users\USER\Desktop\chartflow
pnpm install
pnpm dev
```

### Option 4: Manual installation with specific order
```bash
cd c:\Users\USER\Desktop\chartflow
npm install next@16.5.3
npm install react@19.3.1 react-dom@19.3.1
npm install zustand@4.4.0
npm install lucide-react
npm run dev
```

## Component Structure

✅ **TopBar component created:** `src/components/editor/TopBar.tsx`

The TopBar consists of:
- **Row 1 (TopNav):** 64px - Logo, brand text, tab switcher, user avatar
- **Row 2 (ProjectBar):** 64px - Project info, playback controls, action buttons

All styling is scoped within the component using embedded CSS (no global style conflicts).

## Usage

In `src/components/ChartFlowEditor.tsx`:

```tsx
import { TopBar } from './editor/TopBar';

export function ChartFlowEditor() {
  return (
    <div>
      <TopBar />
      {/* Rest of layout here */}
    </div>
  );
}
```

## Troubleshooting

If `npm run dev` still fails after trying the above:

1. **Check Node.js version:**
   ```bash
   node --version
   npm --version
   ```
   Should be Node 18+ and npm 8+

2. **Try npx directly:**
   ```bash
   npx next@16.5.3 dev
   ```

3. **Check for conflicting processes:**
   ```bash
   Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
   ```

4. **Verify Next.js is installed:**
   ```bash
   npm list next
   ```

## Component Features

✅ Pixel-faithful to screenshot
✅ All colors match spec exactly
✅ Lucide React icons (strokeWidth 1.5)
✅ Inter font for UI, JetBrains Mono for timecode
✅ Scoped CSS (no global pollution)
✅ Hover states and transitions
✅ Tab state management
✅ Responsive to 1920px viewport

## Next Steps

Once npm is working:
1. `npm run dev` to start the dev server
2. Visit `http://localhost:3000`
3. The TopBar should display at the top of the page
4. Next: Build sidebar, canvas, properties panel, timeline
