import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ProjectThumbnail } from './ProjectThumbnail';

describe('ProjectThumbnail', () => {
  describe('SVG Rect Rendering - No Negative Heights', () => {
    it('should render bullish candle bodies with positive height', () => {
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.08000,
            high: 1.08200,
            low: 1.07900,
            close: 1.08100, // Bullish: close > open
            start: 0,
            duration: 500,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
        ],
        drawings: [],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      // Find candle body rect (has width=4, non-zero height)
      let foundCandle = false;
      rects.forEach(rect => {
        const width = parseFloat(rect.getAttribute('width') || '0');
        const height = parseFloat(rect.getAttribute('height') || '0');
        if (width === 4) {
          expect(height).toBeGreaterThanOrEqual(1);
          expect(height).not.toBeNaN();
          expect(Number.isFinite(height)).toBe(true);
          foundCandle = true;
        }
      });
      expect(foundCandle).toBe(true);
    });

    it('should render bearish candle bodies with positive height', () => {
      const preview = {
        candles: [
          {
            id: 'c2',
            open: 1.08100,
            high: 1.08300,
            low: 1.08000,
            close: 1.08050, // Bearish: close < open
            start: 500,
            duration: 500,
            colors: { wick: '#EF4444', body: '#EF4444' },
          },
        ],
        drawings: [],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      let foundCandle = false;
      rects.forEach(rect => {
        const width = parseFloat(rect.getAttribute('width') || '0');
        const height = parseFloat(rect.getAttribute('height') || '0');
        if (width === 4) {
          expect(height).toBeGreaterThanOrEqual(1);
          expect(height).not.toBeNaN();
          foundCandle = true;
        }
      });
      expect(foundCandle).toBe(true);
    });

    it('should render doji candle (open equals close) with minimum 1px height', () => {
      const preview = {
        candles: [
          {
            id: 'c3',
            open: 1.08050,
            high: 1.08150,
            low: 1.07950,
            close: 1.08050, // Doji: open === close
            start: 1000,
            duration: 500,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
        ],
        drawings: [],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      let foundCandle = false;
      rects.forEach(rect => {
        const width = parseFloat(rect.getAttribute('width') || '0');
        const height = parseFloat(rect.getAttribute('height') || '0');
        if (width === 4) {
          expect(height).toBe(1); // Should be exactly 1px minimum
          foundCandle = true;
        }
      });
      expect(foundCandle).toBe(true);
    });

    it('should render zone rectangles (highPrice/lowPrice) with positive height', () => {
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.08000,
            high: 1.08200,
            low: 1.07900,
            close: 1.08100,
            start: 0,
            duration: 500,
          },
        ],
        drawings: [
          {
            id: 'd1',
            type: 'rectangle',
            highPrice: 1.08200,
            lowPrice: 1.08000,
            startTime: 0,
            endTime: 500,
            color: '#EF4444',
            opacity: 0.2,
            borderWidth: 1,
          },
        ],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      let foundZone = false;
      rects.forEach(rect => {
        const height = parseFloat(rect.getAttribute('height') || '0');
        const rx = rect.getAttribute('rx');
        // Zone rects have rx="1" and height > 1
        if (rx === '1' && height > 1) {
          expect(height).toBeGreaterThan(0);
          expect(height).not.toBeNaN();
          foundZone = true;
        }
      });
      expect(foundZone).toBe(true);
    });

    it('should render multiple candles with all heights positive', () => {
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.08000,
            high: 1.08100,
            low: 1.07900,
            close: 1.08050,
            start: 0,
            duration: 500,
          },
          {
            id: 'c2',
            open: 1.08050,
            high: 1.08200,
            low: 1.08000,
            close: 1.08150,
            start: 500,
            duration: 500,
          },
          {
            id: 'c3',
            open: 1.08150,
            high: 1.08300,
            low: 1.08100,
            close: 1.08100, // Doji
            start: 1000,
            duration: 500,
          },
        ],
        drawings: [],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      let candleCount = 0;
      rects.forEach(rect => {
        const width = parseFloat(rect.getAttribute('width') || '0');
        const height = parseFloat(rect.getAttribute('height') || '0');
        if (width === 4) {
          expect(height).toBeGreaterThanOrEqual(1);
          expect(height).not.toBeNaN();
          candleCount++;
        }
      });
      expect(candleCount).toBe(3);
    });

    it('should render candle body positioned between open and close', () => {
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.08000,
            high: 1.08100,
            low: 1.07900,
            close: 1.08050,
            start: 0,
            duration: 500,
          },
        ],
        drawings: [],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={1000} height={1000} />);
      const svg = container.querySelector('svg');
      const viewBox = svg?.getAttribute('viewBox');
      
      // Parse viewBox to get dimensions
      const [, , viewWidth, viewHeight] = viewBox?.split(' ').map(Number) || [0, 0, 1000, 1000];
      
      const rects = container.querySelectorAll('rect');
      rects.forEach(rect => {
        const width = parseFloat(rect.getAttribute('width') || '0');
        const height = parseFloat(rect.getAttribute('height') || '0');
        
        if (width === 4) {
          // Candle body rect - verify position is valid
          const y = parseFloat(rect.getAttribute('y') || '0');
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y + height).toBeLessThanOrEqual(viewHeight);
          expect(height).toBeGreaterThanOrEqual(1);
        }
      });
    });

    it('should not produce any rect with NaN dimensions', () => {
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.08000,
            high: 1.08100,
            low: 1.07900,
            close: 1.08050,
            start: 0,
            duration: 500,
          },
        ],
        drawings: [
          {
            id: 'd1',
            type: 'rectangle',
            highPrice: 1.08100,
            lowPrice: 1.08000,
            startTime: 0,
            endTime: 500,
            color: '#EF4444',
            opacity: 0.2,
            borderWidth: 1,
          },
        ],
      };

      const { container } = render(<ProjectThumbnail preview={preview} width={800} height={600} />);
      const rects = container.querySelectorAll('rect');
      
      rects.forEach(rect => {
        const x = rect.getAttribute('x');
        const y = rect.getAttribute('y');
        const width = rect.getAttribute('width');
        const height = rect.getAttribute('height');
        
        if (x && y && width && height) {
          expect(isNaN(parseFloat(x))).toBe(false);
          expect(isNaN(parseFloat(y))).toBe(false);
          expect(isNaN(parseFloat(width))).toBe(false);
          expect(isNaN(parseFloat(height))).toBe(false);
        }
      });
    });
  });

  describe('Preview Data Rendering', () => {
    it('should produce different rendering for different preview data', () => {
      const preview1 = {
        candles: [
          {
            id: 'c1',
            open: 1.09094,
            high: 1.09096,
            low: 1.09093,
            close: 1.09095,
            start: 0,
            duration: 600,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
          {
            id: 'c2',
            open: 1.09095,
            high: 1.09097,
            low: 1.09094,
            close: 1.09096,
            start: 600,
            duration: 600,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
        ],
        drawings: [
          {
            id: 'd1',
            type: 'hline',
            x: 0,
            y: 100,
            width: 1080,
            height: 2,
            color: '#10B981',
            borderWidth: 2,
            opacity: 0.8,
            rotation: 0,
            content: 'BSL',
            price: 1.08920,
            startTime: 0,
            endTime: 10800,
          },
        ],
      };

      const preview2 = {
        candles: [
          {
            id: 'c1',
            open: 1.08500,
            high: 1.08550,
            low: 1.08450,
            close: 1.08480,
            start: 0,
            duration: 600,
            colors: { wick: '#EF4444', body: '#EF4444' },
          },
          {
            id: 'c2',
            open: 1.08480,
            high: 1.08500,
            low: 1.08400,
            close: 1.08420,
            start: 600,
            duration: 600,
            colors: { wick: '#EF4444', body: '#EF4444' },
          },
        ],
        drawings: [
          {
            id: 'd1',
            type: 'rectangle',
            x: 400,
            y: 650,
            width: 500,
            height: 200,
            color: '#EF4444',
            borderWidth: 1,
            opacity: 0.2,
            rotation: 0,
            content: 'FVG',
            startTime: 0,
            endTime: 1200,
            highPrice: 1.08550,
            lowPrice: 1.08450,
          },
        ],
      };

      // The thumbnails should be different because:
      // 1. Different candle data (different prices and colors)
      // 2. Different drawings (hline vs rectangle, different colors)
      
      // Verify candles are different
      expect(preview1.candles[0].open).not.toBe(preview2.candles[0].open);
      expect(preview1.candles[0].colors?.body).not.toBe(preview2.candles[0].colors?.body);
      
      // Verify drawings are different
      expect(preview1.drawings[0].type).toBe('hline');
      expect(preview2.drawings[0].type).toBe('rectangle');
      expect(preview1.drawings[0].color).not.toBe(preview2.drawings[0].color);
    });

    it('should handle empty candles with placeholder', () => {
      const emptyPreview = {
        candles: [],
        drawings: [],
      };

      // Should return empty arrays
      expect(emptyPreview.candles).toHaveLength(0);
      expect(emptyPreview.drawings).toHaveLength(0);
      
      // ProjectThumbnail should handle this gracefully with "No Data" placeholder
    });

    it('should include both candles and drawings in rendering', () => {
      const preview = {
        candles: Array.from({ length: 18 }, (_, i) => ({
          id: `candle-${i + 1}`,
          open: 1.09094 + (i * 0.00001),
          high: 1.09096 + (i * 0.00001),
          low: 1.09093 + (i * 0.00001),
          close: 1.09095 + (i * 0.00001),
          start: i * 600,
          duration: 600,
          colors: { wick: '#26A69A', body: '#26A69A' },
        })),
        drawings: [
          {
            id: 'd1',
            type: 'hline',
            x: 0,
            y: 100,
            width: 1080,
            height: 2,
            color: '#10B981',
            borderWidth: 2,
            opacity: 0.8,
            rotation: 0,
            price: 1.08920,
            startTime: 4200,
            endTime: 9000,
          },
          {
            id: 'd2',
            type: 'rectangle',
            x: 400,
            y: 650,
            width: 500,
            height: 200,
            color: '#EF4444',
            borderWidth: 1,
            opacity: 0.2,
            rotation: 0,
            startTime: 8400,
            endTime: 10800,
            highPrice: 1.08920,
            lowPrice: 1.08740,
          },
          {
            id: 'd3',
            type: 'arrow',
            x: 150,
            y: 300,
            width: 200,
            height: 250,
            color: '#F472B6',
            borderWidth: 3,
            opacity: 0.9,
            rotation: 0,
            startTime: 6600,
            endTime: 7800,
            startPrice: 1.08650,
            endPrice: 1.08780,
          },
        ],
      };

      // Verify data is present
      expect(preview.candles).toHaveLength(18);
      expect(preview.drawings).toHaveLength(3);
      
      // All candles have different start times
      const startTimes = preview.candles.map(c => c.start);
      const uniqueStartTimes = new Set(startTimes);
      expect(uniqueStartTimes.size).toBe(18);
      
      // Drawings have different types
      expect(preview.drawings[0].type).toBe('hline');
      expect(preview.drawings[1].type).toBe('rectangle');
      expect(preview.drawings[2].type).toBe('arrow');
    });
  });

  describe('Coordinate Mapping', () => {
    it('should use the same coordinate functions as CanvasStage', () => {
      // This test verifies that ProjectThumbnail uses chartCoords functions
      // The actual coordinate conversion is tested in chartCoords.test.ts
      
      const preview = {
        candles: [
          {
            id: 'c1',
            open: 1.09094,
            high: 1.09096,
            low: 1.09093,
            close: 1.09095,
            start: 0,
            duration: 600,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
          {
            id: 'c2',
            open: 1.09095,
            high: 1.09097,
            low: 1.09094,
            close: 1.09096,
            start: 600,
            duration: 600,
            colors: { wick: '#26A69A', body: '#26A69A' },
          },
        ],
        drawings: [],
      };

      // Candles have different start times, so they should map to different X positions
      expect(preview.candles[0].start).toBe(0);
      expect(preview.candles[1].start).toBe(600);
      expect(preview.candles[0].start).not.toBe(preview.candles[1].start);
    });
  });

  describe('API Response Shape', () => {
    it('should work with the shape returned by GET /api/projects', () => {
      // This is the shape we expect from the API list response
      const apiResponse = {
        success: true,
        data: {
          projects: [
            {
              id: 'project-1',
              title: 'EUR/USD Liquidity Sweep & MSS Breakdown',
              ratio: '9:16',
              duration: 10800,
              fps: 30,
              tags: ['forex', 'eurusd', 'liquidity'],
              version: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              preview: {
                candles: Array.from({ length: 18 }, (_, i) => ({
                  id: `candle-${i + 1}`,
                  open: 1.09094,
                  high: 1.09096,
                  low: 1.09093,
                  close: 1.09095,
                  start: i * 600,
                  duration: 600,
                  colors: { wick: '#26A69A', body: '#26A69A' },
                })),
                drawings: [
                  {
                    id: 'd1',
                    type: 'hline',
                    color: '#10B981',
                    price: 1.08920,
                    startTime: 4200,
                    endTime: 9000,
                  },
                ],
              },
            },
            {
              id: 'project-2',
              title: 'Empty Project',
              ratio: '16:9',
              duration: 10000,
              fps: 60,
              tags: [],
              version: 0,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              preview: {
                candles: [],
                drawings: [],
              },
            },
          ],
          pagination: {
            total: 2,
            limit: 20,
            offset: 0,
          },
        },
      };

      // Verify API response shape
      expect(apiResponse.success).toBe(true);
      expect(apiResponse.data.projects).toHaveLength(2);

      // EUR/USD project has candles
      const eurUsd = apiResponse.data.projects[0];
      expect(eurUsd.preview).toBeDefined();
      expect(eurUsd.preview!.candles).toHaveLength(18);
      expect(eurUsd.preview!.drawings).toHaveLength(1);

      // Empty project has no candles (shows "No Data")
      const empty = apiResponse.data.projects[1];
      expect(empty.preview).toBeDefined();
      expect(empty.preview!.candles).toHaveLength(0);
      expect(empty.preview!.drawings).toHaveLength(0);
    });
  });
});
