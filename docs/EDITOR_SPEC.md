# ChartFlow Animation Editor Specification

## WHO IT IS FOR

A trading educator who wants to turn a chart setup into a short video without video-editing skills. It should feel like TradingView for drawing and Canva for animating.

## THE SCREEN

- Project bar (title, save status, undo/redo, play, time, Animate all, Preview, Export)
- Tool sidebar on the left
- Canvas in the centre
- Timeline at the bottom
- No right panel

## A SESSION, STEP BY STEP

### 1. Open a project
I open a project. The saved chart appears complete, in the project's ratio. A new project shows an empty chart with the hint "Add your first candle".

### 2. Create a candle
I click Candle. A candle appears after the last one, opening at the previous close, and is selected.

### 3. Shape with the cursor
I shape it with the cursor: drag the body edges for open and close, wick ends for high and low, or the body to move it. Dragging open past close flips bullish/bearish. The price axis stays still while I drag.

### 4. Selection popup
A small popup opens beside the selected candle without covering it: body and wick colour, wick thickness, opacity, exact OHLC, duplicate, delete, Animate.

### 5. Create drawings
I choose Trendline, Arrow or Zone and drag on the chart. Horizontal line and Text take one click. Path takes several clicks and Enter. A crosshair shows the price and snaps to candle values. The tool then returns to Select.

### 6. Edit or delete items
I click any item to edit it in the popup, move it or resize it. Delete removes it. Escape cancels or closes.

### 7. Timeline shows items
Each item appears on the timeline as soon as I add it, in Candles, Drawings or Text rows.

### 8. Animate individual items
I click Animate on one item: a candle forms (open, high/low, close), a line draws, a zone extends, an arrow grows, text fades in. I can change duration or remove it.

### 9. Animate all at once
Or I click Animate all: candles play in chart order, and each drawing follows the candle it belongs to. One undo reverses it.

### 10. Manage animation timing
I drag clips to change when things happen, and drag their edges to change how long they take. Selecting a clip selects the item, and the reverse.

### 11. Playback
I press Play or Space. The video plays from an empty chart, following the timeline. I can pause, scrub, loop and change speed. At the end the full chart stays.

### 12. Preview
Preview shows the video full screen without handles or editor controls. Export comes later; disable it with "Coming soon".

## IMPORTANT DATA RULE

Where an item sits on the chart and when it appears in the video are separate. A candle's chart position comes from its order; a drawing's from price and candle position. Timeline start and duration only control animation. Moving a clip must never move anything on the chart. If the current model uses one value for both, tell me your plan before changing it, and make sure existing projects load without loss.

## ALWAYS

- Every edit saves to the database automatically and shows the true status.
- Every edit can be undone; one drag is one undo step.
- Playing, scrubbing and selecting never change or save the project.
- Store prices and chart positions, never screen pixels.
- Items without animation are always visible.
- No mock data. Unfinished tools are disabled and marked "Coming soon".

## BUILD ORDER

A. Popup and removal of the right panel
B. Creating and shaping with the cursor
C. Timeline
D. Animation and playback
E. Preview
