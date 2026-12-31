import { describe, it, expect } from 'vitest';
import { calculateAnimationFrame, hasAnimationStarted, isAnimationComplete } from './animationEngine';

describe('animationEngine', () => {
  // EUR/USD project: 18 candles, 600ms each, total 10.8s
  const createTestCandles = () => {
    const candles = [];
    for (let i = 0; i < 18; i++) {
      candles.push({
        id: `c${i + 1}`,
        open: 1.09 + i * 0.001,
        high: 1.091 + i * 0.001,
        low: 1.089 + i * 0.001,
        close: 1.0905 + i * 0.001,
        start: i * 600, // milliseconds
        duration: 600, // milliseconds
      });
    }
    return candles;
  };

  const createTestDrawings = () => [
    {
      id: 'd1',
      type: 'hline' as const,
      price: 1.08920,
      startTime: 1800, // 1.8s = candle 3 start
      endTime: 10800, // 10.8s = end
      color: '#10B981',
      borderWidth: 2,
      opacity: 0.8,
      content: 'Support Line',
    },
    {
      id: 'd2',
      type: 'rectangle' as const,
      startTime: 3000, // 3s = candle 5 start
      endTime: 6000, // 6s = candle 10 start
      highPrice: 1.095,
      lowPrice: 1.092,
      color: '#F472B6',
      borderWidth: 1,
      opacity: 0.3,
      content: 'Zone',
    },
    {
      id: 'd3',
      type: 'arrow' as const,
      startTime: 4200, // 4.2s = candle 7 start
      endTime: 7200, // 7.2s = candle 12 start
      startPrice: 1.098,
      endPrice: 1.093,
      color: '#EF4444',
      borderWidth: 2,
      opacity: 1,
      content: 'Sweep',
    },
  ];

  describe('calculateAnimationFrame', () => {
    it('should show first candle at time 0 (candle starts at 0ms, progress=0)', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      const frame = calculateAnimationFrame(0, candles, drawings);

      // First candle starts at 0ms, so it should be visible with 0% progress
      expect(frame.candles).toHaveLength(1);
      expect(frame.candles[0].id).toBe('c1');
      expect(frame.candles[0].animationProgress).toBe(0);
      
      // Drawings don't start until later
      expect(frame.drawings).toHaveLength(0);
    });

    it('should show first candle forming at 0.3s (halfway through first candle)', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      const frame = calculateAnimationFrame(0.3, candles, drawings);

      // Should have exactly 1 candle (first one forming)
      expect(frame.candles).toHaveLength(1);
      
      const firstCandle = frame.candles[0];
      expect(firstCandle.id).toBe('c1');
      expect(firstCandle.isComplete).toBe(false);
      
      // At 0.3s (300ms), we're halfway through the 600ms duration
      expect(firstCandle.animationProgress).toBeCloseTo(0.5, 2);
      
      // High and low should be halfway from open
      const expectedHigh = candles[0].open + (candles[0].high - candles[0].open) * 0.5;
      const expectedLow = candles[0].open + (candles[0].low - candles[0].open) * 0.5;
      const expectedClose = candles[0].open + (candles[0].close - candles[0].open) * 0.5;
      
      expect(firstCandle.animatedHigh).toBeCloseTo(expectedHigh, 5);
      expect(firstCandle.animatedLow).toBeCloseTo(expectedLow, 5);
      expect(firstCandle.animatedClose).toBeCloseTo(expectedClose, 5);

      // No drawings should be visible yet (first drawing starts at 1.8s)
      expect(frame.drawings).toHaveLength(0);
    });

    it('should show multiple candles and drawings at 5.4s (middle of animation)', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      const frame = calculateAnimationFrame(5.4, candles, drawings);

      // At 5.4s (5400ms), candles 0-8 are complete (ended at 5400ms), candle 9 is starting
      // 5400ms / 600ms per candle = 9 complete candles (0-8), candle 9 starts at 5400ms (progress=0)
      expect(frame.candles).toHaveLength(10);
      
      // First 9 candles should be complete (0-8)
      for (let i = 0; i < 9; i++) {
        expect(frame.candles[i].isComplete).toBe(true);
        expect(frame.candles[i].animationProgress).toBe(1);
      }
      
      // Candle 10 (index 9) should just be starting at 5400ms
      const formingCandle = frame.candles[9];
      expect(formingCandle.id).toBe('c10');
      expect(formingCandle.isComplete).toBe(false);
      expect(formingCandle.animationProgress).toBe(0); // Just started
      
      // All 3 drawings should be visible
      expect(frame.drawings).toHaveLength(3);
      
      // Check hline is growing to the right
      const hline = frame.drawings.find(d => d.id === 'd1');
      expect(hline).toBeDefined();
      expect(hline!.animatedEndTime).toBe(5400);
      expect(hline!.animatedOpacity).toBeCloseTo(0.8, 2); // Full opacity after fade-in
      
      // Check rectangle
      const rect = frame.drawings.find(d => d.id === 'd2');
      expect(rect).toBeDefined();
      expect(rect!.animatedEndTime).toBe(5400);
      
      // Check arrow is growing
      const arrow = frame.drawings.find(d => d.id === 'd3');
      expect(arrow).toBeDefined();
      // Arrow at 5.4s has been animating for 1.2s out of 3s duration
      const arrowProgress = (5400 - 4200) / (7200 - 4200);
      expect(arrow!.animatedEndPrice).toBeCloseTo(
        1.098 + (1.093 - 1.098) * arrowProgress,
        5
      );
    });

    it('should show complete chart at 10.8s (end of animation)', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      const frame = calculateAnimationFrame(10.8, candles, drawings);

      // All 18 candles should be visible and complete
      expect(frame.candles).toHaveLength(18);
      frame.candles.forEach(candle => {
        expect(candle.isComplete).toBe(true);
        expect(candle.animationProgress).toBe(1);
      });

      // All 3 drawings should be visible
      expect(frame.drawings).toHaveLength(3);
      
      // All drawings should be at full opacity and complete
      frame.drawings.forEach(drawing => {
        // Opacity should be at or near the original value (accounting for fade-in)
        expect(drawing.animatedOpacity).toBeGreaterThanOrEqual(drawing.opacity * 0.99);
      });
      
      // Arrow should be at final position
      const arrow = frame.drawings.find(d => d.id === 'd3');
      expect(arrow!.animatedEndPrice).toBeCloseTo(1.093, 5);
    });

    it('should handle candle direction changes during animation', () => {
      const bullishCandle = {
        id: 'bull',
        open: 1.09,
        high: 1.092,
        low: 1.089,
        close: 1.091, // close > open = bullish
        start: 0,
        duration: 600,
      };
      
      const bearishCandle = {
        id: 'bear',
        open: 1.09,
        high: 1.091,
        low: 1.088,
        close: 1.0885, // close < open = bearish
        start: 600,
        duration: 600,
      };

      // Test bullish candle forming
      let frame = calculateAnimationFrame(0.3, [bullishCandle], []);
      expect(frame.candles[0].animatedClose).toBeGreaterThan(bullishCandle.open);
      
      // Test bearish candle forming
      frame = calculateAnimationFrame(0.9, [bullishCandle, bearishCandle], []);
      expect(frame.candles).toHaveLength(2);
      expect(frame.candles[1].animatedClose).toBeLessThan(bearishCandle.open);
    });

    it('should handle drawings that start before they are fully visible', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      
      // At 1.9s, the hline drawing just started (startTime = 1.8s)
      const frame = calculateAnimationFrame(1.9, candles, drawings);
      
      const hline = frame.drawings.find(d => d.id === 'd1');
      expect(hline).toBeDefined();
      
      // Should still be fading in (100ms into 300ms fade)
      const fadeProgress = (1900 - 1800) / 300;
      expect(hline!.animatedOpacity).toBeCloseTo(0.8 * fadeProgress, 2);
    });

    it('should not mutate input candles or drawings', () => {
      const candles = createTestCandles();
      const drawings = createTestDrawings();
      
      const originalCandles = JSON.parse(JSON.stringify(candles));
      const originalDrawings = JSON.parse(JSON.stringify(drawings));
      
      calculateAnimationFrame(5.4, candles, drawings);
      
      expect(candles).toEqual(originalCandles);
      expect(drawings).toEqual(originalDrawings);
    });

    it('should return empty arrays for empty inputs', () => {
      const frame = calculateAnimationFrame(5.4, [], []);
      
      expect(frame.candles).toHaveLength(0);
      expect(frame.drawings).toHaveLength(0);
    });
  });

  describe('hasAnimationStarted', () => {
    it('should return false at time 0', () => {
      expect(hasAnimationStarted(0)).toBe(false);
    });

    it('should return true for any time > 0', () => {
      expect(hasAnimationStarted(0.001)).toBe(true);
      expect(hasAnimationStarted(5.4)).toBe(true);
      expect(hasAnimationStarted(10.8)).toBe(true);
    });
  });

  describe('isAnimationComplete', () => {
    it('should return false before duration', () => {
      expect(isAnimationComplete(5.4, 10.8)).toBe(false);
      expect(isAnimationComplete(10.7, 10.8)).toBe(false);
    });

    it('should return true at or after duration', () => {
      expect(isAnimationComplete(10.8, 10.8)).toBe(true);
      expect(isAnimationComplete(11.0, 10.8)).toBe(true);
    });
  });
});
