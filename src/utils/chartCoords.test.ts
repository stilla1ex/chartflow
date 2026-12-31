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
});
