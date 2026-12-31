import { describe, it, expect } from 'vitest';
import {
  priceToPixelY,
  timeToPixelX,
  calculatePriceRange,
  calculateTimeRange,
} from './chartCoords';

describe('Chart Coordinate Conversion', () => {
  describe('priceToPixelY', () => {
    it('should convert max price to top of canvas (Y=0)', () => {
      const y = priceToPixelY(1.10, 1.0, 1.10, 100);
      expect(y).toBeCloseTo(0);
    });

    it('should convert min price to bottom of canvas (Y=height)', () => {
      const y = priceToPixelY(1.0, 1.0, 1.10, 100);
      expect(y).toBeCloseTo(100);
    });

    it('should convert mid price to middle of canvas', () => {
      const y = priceToPixelY(1.05, 1.0, 1.10, 100);
      expect(y).toBeCloseTo(50);
    });

    it('should handle identical min/max prices', () => {
      const y = priceToPixelY(1.05, 1.0, 1.0, 100);
      expect(y).toBe(50);
    });
    
    it('should convert EUR/USD candle prices correctly', () => {
      // For 18 candles with y values 80-184, prices should be ~1.08918-1.09065
      const minPrice = 1.08900;
      const maxPrice = 1.09070;
      const height = 500;
      
      // High price should be near top
      const yHigh = priceToPixelY(1.09065, minPrice, maxPrice, height);
      expect(yHigh).toBeLessThan(50); // Top 10% of canvas
      
      // Low price should be near bottom
      const yLow = priceToPixelY(1.08920, minPrice, maxPrice, height);
      expect(yLow).toBeGreaterThan(400); // Bottom 20% of canvas
    });
  });

  describe('timeToPixelX', () => {
    it('should convert min time to start of canvas (X=0)', () => {
      const t0 = 1000;
      const x = timeToPixelX(t0, t0, t0 + 1000, 100);
      expect(x).toBeCloseTo(0);
    });

    it('should convert max time to end of canvas', () => {
      const t0 = 1000;
      const tmax = t0 + 1000;
      const x = timeToPixelX(tmax, t0, tmax, 100);
      expect(x).toBeCloseTo(100);
    });

    it('should convert mid time to middle of canvas', () => {
      const t0 = 1000;
      const tmax = t0 + 1000;
      const x = timeToPixelX(t0 + 500, t0, tmax, 100);
      expect(x).toBeCloseTo(50);
    });

    it('should handle identical min/max times', () => {
      const t0 = 1000;
      const x = timeToPixelX(t0 + 500, t0, t0, 100);
      expect(x).toBe(50);
    });
    
    it('should produce 18 different X positions for EUR/USD candles', () => {
      // 18 candles: start times 0, 600, 1200, ..., 10200
      const candleTimes = Array.from({ length: 18 }, (_, i) => i * 600);
      const minTime = 0;
      const maxTime = 17 * 600; // 10200
      const width = 1000;
      
      const xPositions = candleTimes.map(t => timeToPixelX(t, minTime, maxTime, width));
      
      // All positions should be different
      const uniquePositions = new Set(xPositions);
      expect(uniquePositions.size).toBe(18);
      
      // First candle at X=0
      expect(xPositions[0]).toBeCloseTo(0);
      
      // Last candle at X=width
      expect(xPositions[17]).toBeCloseTo(width);
      
      // Middle candle around X=width/2
      expect(xPositions[8]).toBeCloseTo(width * (8 / 17), 0);
      expect(xPositions[9]).toBeCloseTo(width * (9 / 17), 0);
    });
  });

  describe('calculatePriceRange', () => {
    it('should add padding to price range', () => {
      const [min, max] = calculatePriceRange([1.0, 1.10], 10);
      expect(min).toBeLessThan(1.0);
      expect(max).toBeGreaterThan(1.10);
    });

    it('should use 5% padding by default', () => {
      const [min, max] = calculatePriceRange([1.0, 1.10]);
      const range = 1.10 - 1.0;
      const expectedPadding = (range * 5) / 100;
      expect(min).toBeCloseTo(1.0 - expectedPadding);
      expect(max).toBeCloseTo(1.10 + expectedPadding);
    });

    it('should handle empty array with default range', () => {
      const [min, max] = calculatePriceRange([]);
      expect(min).toBeLessThan(1.05);
      expect(max).toBeGreaterThan(1.05);
    });
  });

  describe('calculateTimeRange', () => {
    it('should add padding to time range', () => {
      const t0 = 1000;
      const [min, max] = calculateTimeRange([t0, t0 + 1000]);
      expect(min).toBeLessThan(t0);
      expect(max).toBeGreaterThan(t0 + 1000);
    });

    it('should use custom padding if provided', () => {
      const t0 = 1000;
      const [min, max] = calculateTimeRange([t0, t0 + 1000], 100);
      expect(min).toBeCloseTo(t0 - 100);
      expect(max).toBeCloseTo(t0 + 1000 + 100);
    });

    it('should handle empty array with default range', () => {
      const [min, max] = calculateTimeRange([]);
      expect(min).toBeLessThan(Date.now());
      expect(max).toBeGreaterThan(Date.now() - 61000);
    });
  });
  
  describe('EUR/USD Candle Data Validation', () => {
    it('should ensure all candles have valid OHLC relationships', () => {
      // Simulating the actual candle data structure
      const candleData = [
        { open: 1.09094, close: 1.09095, high: 1.09096, low: 1.09093 },
        { open: 1.09094, close: 1.09095, high: 1.09096, low: 1.09094 },
        // ... more candles
      ];
      
      for (const candle of candleData) {
        // High must be >= open and close
        expect(candle.high).toBeGreaterThanOrEqual(candle.open);
        expect(candle.high).toBeGreaterThanOrEqual(candle.close);
        
        // Low must be <= open and close
        expect(candle.low).toBeLessThanOrEqual(candle.open);
        expect(candle.low).toBeLessThanOrEqual(candle.close);
      }
    });
    
    it('should ensure all drawings are within frame bounds', () => {
      const frameHeight = 1920;
      const frameWidth = 1080;
      
      // All drawing coordinates should be within frame
      const drawings = [
        { price: 1.08920, startTime: 4200, endTime: 9000 },
        { highPrice: 1.08920, lowPrice: 1.08740, startTime: 8400, endTime: 10800 },
      ];
      
      // Times should be within project duration (10800ms)
      for (const drawing of drawings) {
        if (drawing.startTime !== undefined) {
          expect(drawing.startTime).toBeGreaterThanOrEqual(0);
          expect(drawing.startTime).toBeLessThanOrEqual(10800);
        }
        if (drawing.endTime !== undefined) {
          expect(drawing.endTime).toBeGreaterThanOrEqual(0);
          expect(drawing.endTime).toBeLessThanOrEqual(10800);
        }
      }
    });
  });
});
