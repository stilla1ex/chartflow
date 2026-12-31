# ChartFlow Architecture

## Core Principles

1. **Separation of Concerns**: Data layer, rendering layer, animation layer, and UI layer are strictly separated
2. **Functional Software**: Every visible button performs real work, no fake exports or shortcuts
3. **TypeScript First**: Strong typing throughout for safety and IDE support
4. **Canvas-Based**: Professional chart rendering using HTML5 Canvas, not DOM elements
5. **Deterministic**: Canvas rendering produces identical results between preview and export

---

## Data Flow

```
User Input (UI)
    ↓
Zustand Store (State Management)
    ↓
Project Data (Candles, Drawings, Timeline)
    ↓
Animation Engine (Timeline interpolation)
    ↓
Render Function (Canvas rendering)
    ↓
Display (Browser canvas element)
```

---

## Module Organization

### `lib/types/index.ts` - Type Definitions
Core data structures for the entire application:
- `OHLC` - Open, High, Low, Close price values
- `Candle` - Individual candlestick with OHLC and animations
- `DrawingObject` - Lines, rectangles, text, arrows, etc.
- `Animation` - Keyframe-based animations
- `Project` - Complete project with all data
- `EditorState` - Zustand store state interface

### `lib/store/index.ts` - State Management
Zustand store handling all application state:
```typescript
useEditorStore = {
  // State
  projects: Project[],
  currentProject: Project | null,
  selectedObjectId: string | null,
  isPlaying: boolean,
  playbackSpeed: number,
  
  // Actions
  createProject(name): void,
  loadProject(id): void,
  saveProject(): void,
  deleteProject(id): void,
  addCandle(ohlc): void,
  updateCandle(id, updates): void,
  deleteCandle(id): void,
  play(): void,
  pause(): void,
  setPlaybackSpeed(speed): void,
  // ... more actions
}
```

### `lib/canvas/renderer.ts` - Canvas Rendering
Functions for drawing to the canvas:
```typescript
renderChart(ctx, canvas, project, animationValues)
  - Clears canvas with background color
  - Draws grid lines (price and time)
  - Draws all candles with animations
  - Draws all drawing objects
  - Draws price and time scales

drawCandle(ctx, candle, x, y, candleWidth, priceToPixelFn)
  - Renders OHLC geometry
  - Applies animated opacity and scale
  - Draws wicks and body with correct colors

drawGrid(ctx, width, height, gridColor, minPrice, maxPrice)
  - Horizontal lines for price levels
  - Vertical lines for time intervals

priceToPixelY(price, minPrice, maxPrice, height)
  - Converts price value to pixel Y coordinate
  - Used for all vertical positioning

timeToPixelX(timeIndex, candleWidth, padding)
  - Converts time index to pixel X coordinate
```

### `lib/animation/engine.ts` - Animation System
Handles timeline playback and keyframe interpolation:
```typescript
class AnimationController {
  play()         - Start playback from current position
  pause()        - Pause without changing position
  stop()         - Stop and reset to beginning
  seek(time)     - Jump to specific time
  setPlaybackSpeed(speed)  - 0.5x to 2x
}

getAnimatedValue(animation, currentTime)
  - Finds surrounding keyframes
  - Interpolates value with easing function
  - Returns animated value at any time

getAnimationValuesAtTime(project, currentTime)
  - Calculates all animated values for all objects
  - Returns Map<"objectId-property", value>

applyEasing(progress, easing, customBezier)
  - Linear, easeIn, easeOut, easeInOut, custom
  - Returns eased progress value 0-1
```

### `lib/utils/id.ts` - Utility Functions
```typescript
generateId() - Creates unique IDs: `${timestamp}-${random}`
```

---

## Component Architecture

### Page Component (`app/page.tsx`)
Main entry point, orchestrates all components:
- Manages dashboard vs editor view
- Handles project creation and loading
- Passes state from store to child components
- Handles user interactions (create, add candle, etc.)

### Dashboard Component (`components/Dashboard.tsx`)
Landing page for new users:
- Project creation form
- Project browser showing all projects
- Quick start guide
- No state management (pure UI)

### Canvas Component (`components/Canvas.tsx`)
Renders the trading chart:
- Creates AnimationController for playback
- Calls renderChart on every frame
- Handles canvas sizing from project settings
- Pure rendering, no state mutations

### Timeline Component (`components/Timeline.tsx`)
Playback and animation controls:
- Play/Pause/Stop buttons
- Current time display
- Timeline progress bar with seek
- Playback speed selector
- Shows tracks and candle count

### PropertiesPanel Component (`components/PropertiesPanel.tsx`)
Context-sensitive object editor:
- Shows OHLC input fields for selected candle
- Real-time input validation
- Quick add candle button
- Updates store on change

### Toolbar Component (`components/Toolbar.tsx`)
Tool palette on the left:
- Select tool
- Candle builder
- Drawing tools (trendline, rectangle, text, etc.)
- Quick add candle button
- Hover tooltips

---

## Data Flow Examples

### Example 1: User adds a candle
```
User clicks "Add Candle" button
  ↓
PropertiesPanel calls onAddCandle(ohlc)
  ↓
page.tsx calls addCandle(ohlc)
  ↓
Zustand store creates new Candle object
  - Generates unique ID
  - Sets OHLC values
  - Auto-determines bullish/bearish color
  - Adds to currentProject.candles
  ↓
Store notifies subscribers (page.tsx)
  ↓
page.tsx calls saveProject()
  ↓
React re-renders Canvas component
  ↓
Canvas calls renderChart()
  ↓
Canvas renders new candle on screen
```

### Example 2: User edits OHLC values
```
User changes "Open" value in Properties panel
  ↓
Input onChange fires
  ↓
PropertiesPanel calls onUpdateCandle(candleId, {ohlc: {...}})
  ↓
page.tsx calls updateCandle(candleId, updates)
  ↓
Zustand store finds candle by ID and updates OHLC
  ↓
Store notifies subscribers
  ↓
React re-renders Canvas
  ↓
Canvas renders updated candle geometry in real-time
```

### Example 3: User plays animation
```
User clicks Play button
  ↓
Timeline calls onPlay()
  ↓
page.tsx calls store.play()
  ↓
Zustand sets isPlaying = true
  ↓
React re-renders Canvas with isPlaying={true}
  ↓
Canvas useEffect creates AnimationController
  ↓
AnimationController starts calling onFrame every requestAnimationFrame
  ↓
onFrame updates animationValues state
  ↓
animationValues triggers Canvas re-render
  ↓
renderChart applies animated values to candles
  ↓
Candles animate with opacity/scale changes
```

---

## Rendering Pipeline

### Interactive Preview (Real-time)
```
Timeline → AnimationController → Interpolate keyframes → Render frame
            (60 FPS)                  (every frame)        (every frame)
```

### Export Rendering (Deterministic)
```
Frame 0 → Render frame 0 → PNG
Frame 1 → Render frame 1 → PNG
Frame 2 → Render frame 2 → PNG
...
PNG sequence → FFmpeg → MP4
```

Both pipelines use the same `renderChart()` function for consistency.

---

## State Persistence Strategy

**Current (In-Memory)**
- Projects stored in Zustand store
- Lost on page reload

**Future (Browser Storage)**
- Save projects as JSON to localStorage
- Load on app startup
- Implement versioning and recovery

**Future (Cloud)**
- Supabase authentication
- Cloud project storage
- Automatic backups

---

## Color System

```typescript
// Theme Colors
const COLORS = {
  background: '#0a0e27',    // Page background
  canvas: '#000000',         // Chart canvas
  panel: '#1a1f3a',          // Panel backgrounds
  border: '#2a2a3a',         // Borders and grids
  text: '#ffffff',           // Text
  accent: '#00d4ff',         // Cyan for accents
  
  // Candle Colors
  bullish: '#00ff88',        // Green for up candles
  bearish: '#ff3333',        // Red for down candles
  
  // Grid
  grid: '#2a2a3a',           // Grid lines
  
  // UI
  buttonHover: 'rgba(0,0,0,0.1)',
  inputBackground: '#1a1f3a',
};
```

---

## Error Handling Strategy

### Canvas Errors
- Try-catch in render functions
- Silent failures don't crash app
- Console logging for debugging

### Type Safety
- TypeScript enforces interfaces
- No `any` types (strict mode)
- Compile-time error detection

### Runtime Validation
- OHLC validation (high >= close >= low)
- Range checks (time, prices)
- Null checks before operations

---

## Performance Considerations

### Canvas Optimization
- Reuse canvas context
- Batch drawing operations
- Clear only once per frame
- Use requestAnimationFrame for smooth rendering

### React Optimization
- Memoization of expensive components
- useCallback for event handlers
- Key prop on lists
- Avoid inline function definitions

### Memory Management
- AnimationController cleanup on unmount
- Event listener removal
- Avoid memory leaks in useEffect

---

## Extension Points

### Add a New Drawing Tool
1. Add tool to toolbar (`components/Toolbar.tsx`)
2. Add drawing type to `DrawingObject` type (`lib/types/index.ts`)
3. Add draw function to renderer (`lib/canvas/renderer.ts`)
4. Handle tool selection in page component

### Add New Animation Type
1. Add animation type to `Animation` interface
2. Implement keyframe interpolation in animation engine
3. Apply animation in renderChart function
4. Create UI in timeline component

### Add Export Format
1. Create Remotion composition for new format
2. Implement export function
3. Add format to export dialog
4. Test rendering pipeline

---

## Development Workflow

1. **Make changes** to component or logic file
2. **Save file** - Turbopack auto-reloads (HMR)
3. **See changes** in browser immediately (< 1s)
4. **No manual rebuilds** required
5. **TypeScript errors** show in terminal and IDE

---

## Testing Strategy

### Manual Testing
- Create project with sample data
- Edit OHLC values and verify rendering
- Play animation and verify timing
- Add multiple candles
- Navigate back to dashboard

### Automated Testing (Future)
- Unit tests for utility functions
- Component tests for React components
- Integration tests for store actions
- E2E tests for user flows

---

## Debugging Tips

### In Browser Console
```javascript
// Access store (if exposed for debugging)
window.__CHARTFLOW_STORE__

// Check current state
store.getState()

// See current project
store.getState().currentProject
```

### In Terminal
- Look for TypeScript errors
- Check Turbopack build messages
- Note any console.log output

### Canvas Debugging
- Right-click canvas → Inspect Element
- Check canvas size and position
- Look for rendering artifacts

---

This architecture is designed to be:
- **Modular**: Each piece has single responsibility
- **Testable**: Easy to unit test functions
- **Scalable**: Can add features without large refactors
- **Maintainable**: Clear organization and naming
- **Professional**: Production-grade code quality
