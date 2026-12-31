/**
 * Animation Engine - Pure functions for calculating what should be visible at time t
 * This is reusable for both in-editor playback and video export
 */

interface Candle {
  id: string;
  open: number;
  high: number;
  low: number;
  close: number;
  start: number; // milliseconds
  duration: number; // milliseconds
  colors?: { wick: string; body: string };
  wickThickness?: number;
  wickOpacity?: number;
}

interface Drawing {
  id: string;
  type: 'hline' | 'rectangle' | 'arrow';
  color: string;
  opacity: number;
  borderWidth: number;
  content?: string;
  price?: number;
  startTime?: number;
  endTime?: number;
  highPrice?: number;
  lowPrice?: number;
  startPrice?: number;
  endPrice?: number;
}

interface AnimatedCandle extends Candle {
  animatedHigh: number;
  animatedLow: number;
  animatedClose: number;
  animationProgress: number; // 0-1
  isComplete: boolean;
}

interface AnimatedDrawing extends Drawing {
  animatedOpacity: number;
  animatedEndTime?: number; // For growing lines/zones
  animatedEndPrice?: number; // For growing arrows
}

interface AnimationFrame {
  candles: AnimatedCandle[];
  drawings: AnimatedDrawing[];
}

/**
 * Calculate the visible state at a given time
 * This is a pure function that determines what should be visible during playback.
 * It does not modify any input data.
 * 
 * @param currentTimeSeconds - Current playback time in seconds
 * @param candles - All candles in the scene
 * @param drawings - All drawings in the scene
 * @returns Animation frame with what should be visible at this time
 */
export function calculateAnimationFrame(
  currentTimeSeconds: number,
  candles: Candle[],
  drawings: Drawing[]
): AnimationFrame {
  const currentTimeMs = currentTimeSeconds * 1000;
  
  // Calculate animated candles - each candle appears and forms one at a time
  const animatedCandles: AnimatedCandle[] = [];
  
  for (const candle of candles) {
    const candleStartMs = candle.start;
    const candleEndMs = candle.start + candle.duration;
    
    // If candle hasn't started yet, skip it
    if (currentTimeMs < candleStartMs) {
      continue;
    }
    
    // If candle is complete, show final state
    if (currentTimeMs >= candleEndMs) {
      animatedCandles.push({
        ...candle,
        animatedHigh: candle.high,
        animatedLow: candle.low,
        animatedClose: candle.close,
        animationProgress: 1,
        isComplete: true,
      });
      continue;
    }
    
    // Candle is forming - animate it
    const elapsedMs = currentTimeMs - candleStartMs;
    const progress = elapsedMs / candle.duration; // 0 to 1
    
    // The forming candle starts at its open price, then extends to high and low,
    // while the close moves from open to its final value
    // This creates the visual effect of price moving in real-time
    
    // Animate high and low growing outward from open
    const animatedHigh = candle.open + (candle.high - candle.open) * progress;
    const animatedLow = candle.open + (candle.low - candle.open) * progress;
    
    // Animate close moving from open to final close
    const animatedClose = candle.open + (candle.close - candle.open) * progress;
    
    animatedCandles.push({
      ...candle,
      animatedHigh,
      animatedLow,
      animatedClose,
      animationProgress: progress,
      isComplete: false,
    });
  }
  
  // Calculate animated drawings
  const animatedDrawings: AnimatedDrawing[] = [];
  
  for (const drawing of drawings) {
    const startTime = drawing.startTime ?? 0;
    const endTime = drawing.endTime ?? currentTimeMs;
    
    // Drawing hasn't started yet
    if (currentTimeMs < startTime) {
      continue;
    }
    
    // Calculate fade-in for labels (smooth opacity transition)
    const fadeInDuration = 300; // 300ms fade in
    const timeSinceStart = currentTimeMs - startTime;
    const fadeOpacity = Math.min(timeSinceStart / fadeInDuration, 1);
    const animatedOpacity = drawing.opacity * fadeOpacity;
    
    // For horizontal lines and rectangles, animate the endTime (grow to the right)
    // They start when their candle appears and extend as more candles form
    if (drawing.type === 'hline' || drawing.type === 'rectangle') {
      const animatedEndTime = Math.min(currentTimeMs, endTime);
      animatedDrawings.push({
        ...drawing,
        animatedOpacity,
        animatedEndTime,
      });
      continue;
    }
    
    // For arrows (sweep arrows), animate from start to end position
    // The arrow grows from its start point to its end point
    if (drawing.type === 'arrow' && drawing.startPrice !== undefined && drawing.endPrice !== undefined) {
      const arrowDuration = endTime - startTime;
      const arrowProgress = Math.min((currentTimeMs - startTime) / arrowDuration, 1);
      const animatedEndPrice = drawing.startPrice + (drawing.endPrice - drawing.startPrice) * arrowProgress;
      
      animatedDrawings.push({
        ...drawing,
        animatedOpacity,
        animatedEndPrice,
      });
      continue;
    }
    
    // Default case
    animatedDrawings.push({
      ...drawing,
      animatedOpacity,
    });
  }
  
  return {
    candles: animatedCandles,
    drawings: animatedDrawings,
  };
}

/**
 * Check if animation has started (time > 0)
 */
export function hasAnimationStarted(currentTimeSeconds: number): boolean {
  return currentTimeSeconds > 0;
}

/**
 * Check if animation is complete
 */
export function isAnimationComplete(currentTimeSeconds: number, durationSeconds: number): boolean {
  return currentTimeSeconds >= durationSeconds;
}
