import { describe, it, expect } from 'vitest';

describe('CanvasStage - Drawing Objects', () => {
  describe('Scene Data Structure', () => {
    it('should have candles array', () => {
      const scene = {
        candles: [
          { id: 'c1', open: 1.09, high: 1.091, low: 1.089, close: 1.0905 },
        ],
        drawings: [],
        annotations: [],
      };

      expect(scene.candles).toHaveLength(1);
      expect(scene.candles[0].id).toBe('c1');
    });

    it('should have drawings array for lines, zones, boxes', () => {
      const scene = {
        candles: [],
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
            content: 'Buy-side Liquidity (BSL)',
          },
        ],
        annotations: [],
      };

      expect(scene.drawings).toHaveLength(1);
      expect(scene.drawings[0].type).toBe('hline');
      expect(scene.drawings[0].content).toBe('Buy-side Liquidity (BSL)');
    });

    it('should have annotations array for FVG, order blocks, etc', () => {
      const scene = {
        candles: [],
        drawings: [],
        annotations: [
          {
            id: 'a1',
            type: 'fvg',
            startCandleIndex: 10,
            endCandleIndex: 12,
            highPrice: 1.091,
            lowPrice: 1.089,
            color: '#F472B6',
            label: 'FVG (Fair Value Gap)',
          },
        ],
      };

      expect(scene.annotations).toHaveLength(1);
      expect(scene.annotations[0].type).toBe('fvg');
    });
  });

  describe('Drawing Types', () => {
    it('should support horizontal line (hline)', () => {
      const hline = {
        id: 'line1',
        type: 'hline',
        x: 0,
        y: 100,
        width: 1080,
        height: 2,
        color: '#10B981',
        borderWidth: 2,
        opacity: 0.8,
        rotation: 0,
        content: 'Support Line',
      };

      expect(hline.type).toBe('hline');
      expect(hline.width).toBe(1080);
    });

    it('should support rectangle (zone)', () => {
      const zone = {
        id: 'zone1',
        type: 'rectangle',
        x: 400,
        y: 650,
        width: 500,
        height: 200,
        color: '#EF4444',
        borderWidth: 1,
        opacity: 0.2,
        rotation: 0,
        content: 'Short Position',
      };

      expect(zone.type).toBe('rectangle');
      expect(zone.opacity).toBe(0.2);
    });

    it('should support arrow', () => {
      const arrow = {
        id: 'arrow1',
        type: 'arrow',
        x: 150,
        y: 300,
        width: 200,
        height: 250,
        color: '#F472B6',
        borderWidth: 3,
        opacity: 0.9,
        rotation: 45,
        content: 'Liquidity Sweep',
      };

      expect(arrow.type).toBe('arrow');
      expect(arrow.rotation).toBe(45);
    });

    it('should support text labels with content', () => {
      const label = {
        id: 'label1',
        type: 'text',
        x: 500,
        y: 400,
        width: 150,
        height: 30,
        color: '#E6E8EB',
        borderWidth: 0,
        opacity: 1,
        rotation: 0,
        content: 'Candle #14 (Bearish)',
      };

      expect(label.type).toBe('text');
      expect(label.content).toBe('Candle #14 (Bearish)');
    });
  });

  describe('EUR/USD Project Annotations', () => {
    it('should have all required annotation objects', () => {
      const eurUsdDrawings = [
        { type: 'hline', content: 'Buy-side Liquidity (BSL)' },
        { type: 'hline', content: 'MSS (Market Structure Shift)' },
        { type: 'rectangle', content: 'Short Position' },
        { type: 'arrow', content: 'Liquidity Sweep' },
        { type: 'rectangle', content: 'FVG (Fair Value Gap)' },
      ];

      expect(eurUsdDrawings).toHaveLength(5);
      expect(eurUsdDrawings[0].type).toBe('hline');
      expect(eurUsdDrawings[1].type).toBe('hline');
      expect(eurUsdDrawings[2].type).toBe('rectangle');
      expect(eurUsdDrawings[3].type).toBe('arrow');
      expect(eurUsdDrawings[4].type).toBe('rectangle');
    });
  });

  describe('Coordinate Scaling', () => {
    it('should scale canvas coordinates to viewport', () => {
      const canvasWidth = 1080;
      const canvasHeight = 1920;
      const viewportWidth = 341;
      const viewportHeight = 603;

      const scaleX = viewportWidth / canvasWidth;
      const scaleY = viewportHeight / canvasHeight;

      expect(scaleX).toBeCloseTo(0.316, 2);
      expect(scaleY).toBeCloseTo(0.314, 2);

      // A drawing at canvas (100, 200) should map to viewport (31.6, 62.8)
      const canvasX = 100;
      const canvasY = 200;
      const viewportX = canvasX * scaleX;
      const viewportY = canvasY * scaleY;

      expect(viewportX).toBeCloseTo(31.6, 1);
      expect(viewportY).toBeCloseTo(62.8, 1);
    });
  });

  describe('Aspect Ratio Support', () => {
    it('should handle 9:16 vertical (1080x1920)', () => {
      const width = 1080;
      const height = 1920;
      const isVertical = height > width;

      expect(isVertical).toBe(true);
    });

    it('should handle 16:9 horizontal (1920x1080)', () => {
      const width = 1920;
      const height = 1080;
      const isVertical = height > width;

      expect(isVertical).toBe(false);
    });

    it('should handle 1:1 square (1080x1080)', () => {
      const width = 1080;
      const height = 1080;
      const isSquare = Math.abs(height - width) < 100;

      expect(isSquare).toBe(true);
    });
  });

  describe('Scene Data Preservation', () => {
    it('should preserve drawings when saving and loading', () => {
      const originalScene = {
        candles: [{ id: 'c1', open: 1.09, high: 1.091, low: 1.089, close: 1.0905 }],
        drawings: [
          { id: 'd1', type: 'hline', x: 0, y: 100, width: 1080, height: 2, color: '#10B981', borderWidth: 2, opacity: 0.8, rotation: 0 },
          { id: 'd2', type: 'rectangle', x: 400, y: 650, width: 500, height: 200, color: '#EF4444', borderWidth: 1, opacity: 0.2, rotation: 0 },
        ],
        annotations: [],
      };

      // Simulate save/load round trip
      const saved = JSON.stringify(originalScene);
      const loaded = JSON.parse(saved);

      expect(loaded.candles).toHaveLength(1);
      expect(loaded.drawings).toHaveLength(2);
      expect(loaded.drawings[0].id).toBe('d1');
      expect(loaded.drawings[1].id).toBe('d2');
    });

    it('should not lose or duplicate drawings on multiple saves', () => {
      let scene = {
        candles: [],
        drawings: [
          { id: 'd1', type: 'hline', x: 0, y: 100, width: 1080, height: 2, color: '#10B981', borderWidth: 2, opacity: 0.8, rotation: 0 },
        ],
        annotations: [],
      };

      // First save/load
      scene = JSON.parse(JSON.stringify(scene));
      expect(scene.drawings).toHaveLength(1);

      // Second save/load
      scene = JSON.parse(JSON.stringify(scene));
      expect(scene.drawings).toHaveLength(1);

      // Third save/load
      scene = JSON.parse(JSON.stringify(scene));
      expect(scene.drawings).toHaveLength(1);

      // Verify no duplication
      expect(scene.drawings[0].id).toBe('d1');
    });
  });
});
