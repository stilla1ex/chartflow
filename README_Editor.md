# ChartFlow: Animation Editor Report

**Date:** January 2027
**Goal:** Let a trader turn a setup into a finished video in minutes, without motion-design skills.

## 1. Reference and research limits

The reference channel, [@AnimateYourTrades](https://www.youtube.com/@AnimateYourTrades), belongs to **ChartAnimator**, a commercial trading animation studio.

This report is based on ChartAnimator's published pages ([feature guide](https://www.chartanimator.io/learn), [how-to](https://www.chartanimator.io/how-to-animate-trading-charts)). The videos themselves were not watched, so motion style, pacing and sound design still need your own review. Timings below are proposed starting values.

ChartFlow should match the useful capabilities with its own design, names, templates and artwork.

## 2. Where ChartFlow stands

| Area | Status |
|---|---|
| Projects and dashboard | Working |
| Canvas candles and drawings | Working for EUR/USD |
| Candle selection and properties | Built, not fully verified |
| Playback animation | Prompted, not yet confirmed |
| Timeline clips and voiceover | Appear to be mock data |
| Drawing tools, export, audio, AI Studio | Not yet verified or built |

## 3. Core workflow

1. **Choose a format:** 9:16, 16:9, 1:1 or 4:5.
2. **Add candles:** import a CSV, pick a pattern, or build them one by one.
3. **Mark the setup:** liquidity, structure shift, gap, entry, stop, target.
4. **Animate:** apply a preset, then adjust timing.
5. **Add voice and captions.**
6. **Preview and export.**

A first-time user should get from step 1 to a playable video in under 10 minutes.

## 4. Tools

Priority: **P1** first release, **P2** next, **P3** later.

### 4.1 Candle builders

| Tool | How it should work | Priority |
|---|---|---|
| Single candle | Drag open, high, low and close, or type values | P1 |
| Group builder | Set count, direction and volatility; preview before adding | P1 |
| CSV import | Map columns, show errors by row | P1 |
| Pattern library | Insert flags, double tops, sweeps and shifts, then edit | P2 |
| Swing path | Click pivots and generate candles between them | P2 |
| Zoom drill | Open one candle into its lower-timeframe candles | P3 |
| Random price generator | Seeded, so the same seed repeats the same chart | P3 |

### 4.2 Drawing and trading tools

| Tool | How it should work | Priority |
|---|---|---|
| Line, horizontal line | Click two points; snaps to candle highs and lows | P1 |
| Rectangle and zones | Drag a box anchored to price and time | P1 |
| Arrow and text | Drag to place; double-click to edit | P1 |
| Long/short position | Set entry, stop and target; show risk/reward | P1 |
| FVG and order block | Click a candle; suggest the zone, user confirms | P2 |
| BOS, CHoCH, liquidity sweep | Click a swing point; label is placed automatically | P2 |
| Fibonacci | Drag from swing to swing | P2 |
| Path, circle, callout | Click to place points or highlight a candle | P2 |
| Elliott wave, numbered points | Click points in order | P3 |

All drawings are stored in **price and time**, never screen pixels, so they stay correct in every format.

### 4.3 Teaching and camera

| Tool | How it should work | Priority |
|---|---|---|
| Camera pan and zoom | Frame an area and set it as a keyframe | P1 |
| Spotlight | Dim everything except the selected area | P2 |
| Callout | Bubble attached to a candle that moves with it | P2 |
| Scene intro and transitions | Title card and simple fades | P2 |

### 4.4 Media

| Tool | How it should work | Priority |
|---|---|---|
| Voice recording and upload | Waveform on the timeline, with trim | P1 |
| Captions | Timed text, editable line by line | P1 |
| Music and sound effects | Separate volume, fade in and out | P2 |
| Logo and watermark | Saved once, applied to all projects | P2 |
| Image and video overlays | Place, resize and time like any object | P3 |
| AI voice | User's own provider account; key stored on the server | P3 |

## 5. How to animate

### 5.1 Principles

- One pure function answers: **what is visible at time t?** Preview and export both use it.
- Store times in milliseconds everywhere.
- The same project must always produce the same frames.
- Playback never edits or saves the project.

### 5.2 Presets

| Object | Animation | Starting duration |
|---|---|---|
| Candle | Open, travel to high and low, settle at close | 600 ms |
| Candle (fast) | Grow from open to close | 250 ms |
| Line | Draw from start to end | 500 ms |
| Zone | Extend left to right, fade fill | 400 ms |
| Arrow or path | Trace along its length | 600 ms |
| Label | Fade and rise slightly | 250 ms |
| Position box | Entry, then stop, then target | 900 ms |
| Camera | Ease in and out to the new frame | 800 ms |

### 5.3 Example: EUR/USD sweep and shift

This suggested storyboard runs about 14 seconds. It is longer than the current 10.8-second project, which leaves time for the viewer to read.

| Time | What happens |
|---|---|
| 0.0 to 4.8 s | Candles build the move up |
| 4.8 to 5.5 s | Buy-side liquidity line draws |
| 5.5 to 7.9 s | Price pulls back and takes the high; sweep arrow |
| 7.9 to 9.0 s | Structure-shift line draws; camera moves closer |
| 9.0 to 11.0 s | Bearish displacement candles |
| 11.0 to 12.0 s | Fair value gap highlights |
| 12.0 to 14.0 s | Short position appears; hold the full chart |

## 6. Making it easier for users

- **Auto-animate:** one button times every object in a sensible order.
- **Start from a template:** complete, editable examples.
- **Guided mode:** candles, then markup, then timing, then export.
- **Script to timeline:** split a script into scenes and suggest timing. The user approves it.
- **Snapping:** to candle prices, candle times and other clips.
- **Direct editing:** drag on the canvas or timeline; the panel follows.
- **Safety:** undo, autosave, version history and duplicate.
- **One-click reformat:** switch ratios without redrawing.
- **Safe-area guides:** keep text clear of Shorts and Reels buttons.
- **Shortcuts:** Space to play, arrows to step frames, Delete to remove.

## 7. Ways to do better

These are proposals. They have not been compared against ChartAnimator, which may already offer some of them.

1. **Auto-detect setups** from imported candles and let the user accept or reject each one.
2. **Voice-synced timing:** move an object's start to the word that names it.
3. **Checks before export:** overlapping labels, text too small, objects off screen.
4. **One project, several formats**, with a saved camera layout for each.
5. **Simple and Advanced modes**, so beginners see fewer controls.

## 8. Export

- MP4 (H.264 with AAC audio), 30 or 60 FPS, 1080p first, 4K later.
- GIF for short loops and PNG for thumbnails.
- Render on the server, with progress, cancel and clear errors.
- The exported video must match the preview at the same timestamps.
- Label example charts as educational, not financial advice.

## 9. Roadmap

| Phase | Deliverable | Done when |
|---|---|---|
| 1 | Playback and scrubbing | EUR/USD plays correctly from start to end |
| 2 | Real timeline | Dragging a clip changes playback and survives refresh |
| 3 | P1 drawing tools | A setup can be marked without seed data |
| 4 | MP4 export | A 9:16 file matches the preview |
| 5 | Voice and captions | Audio stays in sync in the export |
| 6 | Templates and auto-animate | A new user finishes a video in under 10 minutes |
| 7 | P2 tools and AI assistance | Each feature is tested with real users |

## 10. Quality rules

- Tests use the real components, not copies of their logic.
- No feature shows mock data as if it were real.
- Saving and reloading never loses or duplicates anything.
- Every phase is checked by hand in the browser before commit.