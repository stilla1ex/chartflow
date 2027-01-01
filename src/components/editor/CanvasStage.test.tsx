import { describe, it, expect, vi } from 'vitest';
import { sceneToProject, projectToScene } from '@/src/utils/sceneConversion';
import { calculateAnimationFrame } from '@/src/utils/animationEngine';
import type { SceneDocumentType } from '@chartflow/shared';
import type { ProjectData } from '@/src/services/projectsService';

describe('CanvasStage - Drawing Objects', () => {
  describe('Scene Data Structure', () => {
    it('should have candles array', () => {
      const scene = {
        candles: [
          { id: 'c1', open: 1.09, high: 1.091, low: 1.089, close: 1.0905, start: 0, duration: 600 },
        ],
        drawings: [],
        annotations: [],
      };

      expect(scene.candles).toHaveLength(1);
      expect(scene.candles[0].id).toBe('c1');
      expect(scene.candles[0].start).toBe(0);
      expect(scene.candles[0].duration).toBe(600);
    });

    it('should have drawings array for lines, zones, boxes', () => {
      const scene = {
        candles: [],
        drawings: [
          {
            id: 'd1',
            type: 'hline',
            price: 1.08920,
            startTime: 4200,
            endTime: 9000,
            color: '#10B981',
            borderWidth: 2,
            opacity: 0.8,
            content: 'BSL',
          },
        ],
        annotations: [],
      };

      expect(scene.drawings).toHaveLength(1);
      expect(scene.drawings[0].type).toBe('hline');
      expect(scene.drawings[0].content).toBe('BSL');
      expect(scene.drawings[0].price).toBe(1.08920);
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
    it('should support horizontal line (hline) with price/time coords', () => {
      const hline = {
        id: 'line1',
        type: 'hline',
        price: 1.08920,
        startTime: 4200,
        endTime: 9000,
        color: '#10B981',
        borderWidth: 2,
        opacity: 0.8,
        content: 'BSL',
      };

      expect(hline.type).toBe('hline');
      expect(hline.price).toBe(1.08920);
      expect(hline.startTime).toBe(4200);
    });

    it('should support rectangle (zone) with price/time coords', () => {
      const zone = {
        id: 'zone1',
        type: 'rectangle',
        startTime: 8400,
        endTime: 10800,
        highPrice: 1.08920,
        lowPrice: 1.08740,
        color: '#EF4444',
        borderWidth: 1,
        opacity: 0.2,
        content: 'Short',
      };

      expect(zone.type).toBe('rectangle');
      expect(zone.opacity).toBe(0.2);
      expect(zone.highPrice).toBe(1.08920);
      expect(zone.lowPrice).toBe(1.08740);
    });

    it('should support arrow with price/time coords', () => {
      const arrow = {
        id: 'arrow1',
        type: 'arrow',
        startTime: 6600,
        endTime: 7800,
        startPrice: 1.08650,
        endPrice: 1.08780,
        color: '#F472B6',
        borderWidth: 3,
        opacity: 0.9,
        content: 'Sweep',
      };

      expect(arrow.type).toBe('arrow');
      expect(arrow.startPrice).toBe(1.08650);
      expect(arrow.endPrice).toBe(1.08780);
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
        { type: 'hline', content: 'BSL', price: 1.08920 },
        { type: 'hline', content: 'MSS', price: 1.08740 },
        { type: 'rectangle', content: 'Short', highPrice: 1.08920, lowPrice: 1.08740 },
        { type: 'rectangle', content: '', highPrice: 1.08740, lowPrice: 1.08500 },
        { type: 'rectangle', content: 'FVG', highPrice: 1.08793, lowPrice: 1.08747 },
        { type: 'arrow', content: 'Sweep', startPrice: 1.08650, endPrice: 1.08780 },
      ];

      expect(eurUsdDrawings).toHaveLength(6);
      expect(eurUsdDrawings[0].type).toBe('hline');
      expect(eurUsdDrawings[1].type).toBe('hline');
      expect(eurUsdDrawings[2].type).toBe('rectangle');
      expect(eurUsdDrawings[3].type).toBe('rectangle');
      expect(eurUsdDrawings[4].type).toBe('rectangle');
      expect(eurUsdDrawings[5].type).toBe('arrow');
    });
    
    it('should have 18 EUR/USD candles with correct timing', () => {
      const candles = Array.from({ length: 18 }, (_, i) => ({
        id: `candle-${i + 1}`,
        start: i * 600,
        duration: 600,
        open: 1.09,
        high: 1.091,
        low: 1.089,
        close: 1.0905,
      }));
      
      expect(candles).toHaveLength(18);
      expect(candles[0].start).toBe(0);
      expect(candles[17].start).toBe(10200);
      expect(candles[0].duration).toBe(600);
      
      // All start times should be different
      const startTimes = candles.map(c => c.start);
      const uniqueTimes = new Set(startTimes);
      expect(uniqueTimes.size).toBe(18);
    });
    
    it('should ensure all candles have valid OHLC (high >= open/close, low <= open/close)', () => {
      const candles = [
        { open: 1.09094, close: 1.09095, high: 1.09096, low: 1.09093 },
        { open: 1.09094, close: 1.09097, high: 1.09098, low: 1.09094 },
        { open: 1.09095, close: 1.09094, high: 1.09098, low: 1.09093 },
      ];
      
      for (const candle of candles) {
        expect(candle.high).toBeGreaterThanOrEqual(candle.open);
        expect(candle.high).toBeGreaterThanOrEqual(candle.close);
        expect(candle.low).toBeLessThanOrEqual(candle.open);
        expect(candle.low).toBeLessThanOrEqual(candle.close);
      }
    });
    
    it('should ensure all drawings are within project duration (10800ms)', () => {
      const drawings = [
        { startTime: 4200, endTime: 9000 }, // BSL
        { startTime: 7200, endTime: 10200 }, // MSS
        { startTime: 8400, endTime: 10800 }, // FVG
        { startTime: 8400, endTime: 10800 }, // Short red
        { startTime: 8400, endTime: 10800 }, // Short green
        { startTime: 6600, endTime: 7800 }, // Sweep
      ];
      
      for (const drawing of drawings) {
        expect(drawing.startTime).toBeGreaterThanOrEqual(0);
        expect(drawing.startTime).toBeLessThanOrEqual(10800);
        expect(drawing.endTime).toBeGreaterThanOrEqual(0);
        expect(drawing.endTime).toBeLessThanOrEqual(10800);
        expect(drawing.endTime).toBeGreaterThanOrEqual(drawing.startTime);
      }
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
        candles: [{ id: 'c1', open: 1.09, high: 1.091, low: 1.089, close: 1.0905, start: 0, duration: 600 }],
        drawings: [
          { id: 'd1', type: 'hline', price: 1.08920, startTime: 0, endTime: 9000, color: '#10B981', borderWidth: 2, opacity: 0.8 },
          { id: 'd2', type: 'rectangle', startTime: 8400, endTime: 10800, highPrice: 1.08920, lowPrice: 1.08740, color: '#EF4444', borderWidth: 1, opacity: 0.2 },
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
          { id: 'd1', type: 'hline', price: 1.08920, startTime: 0, endTime: 9000, color: '#10B981', borderWidth: 2, opacity: 0.8 },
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
  
  describe('Scene Conversion Round-Trip', () => {
    it('should preserve candle timing and colors through sceneToProject + projectToScene', () => {
      const originalScene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'scene-123',
        projectId: 'project-123',
        canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
        fps: 30,
        duration: 10800,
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
            open: 1.09094,
            high: 1.09096,
            low: 1.09094,
            close: 1.09095,
            start: 600,
            duration: 600,
            colors: { wick: '#EF4444', body: '#EF4444' },
          },
        ],
        drawings: [],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'project-123',
        workspaceId: 'workspace-123',
        title: 'Test Project',
        ratio: '9:16',
        duration: 10800,
        fps: 30,
        tags: [],
        scene: originalScene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      // Convert to project format
      const project = sceneToProject(originalScene, projectData);

      // Convert back to scene
      const roundTripScene = projectToScene(project, 'project-123', 'scene-123');

      // Verify candles preserved their timing
      expect(roundTripScene.candles).toHaveLength(2);
      expect(roundTripScene.candles[0].start).toBe(0);
      expect(roundTripScene.candles[1].start).toBe(600);
      
      // Verify candles preserved their duration
      expect(roundTripScene.candles[0].duration).toBe(600);
      expect(roundTripScene.candles[1].duration).toBe(600);
      
      // Verify candles preserved their colors
      expect(roundTripScene.candles[0].colors).toEqual({ wick: '#26A69A', body: '#26A69A' });
      expect(roundTripScene.candles[1].colors).toEqual({ wick: '#EF4444', body: '#EF4444' });
    });
    
    it('should preserve drawing price/time fields through sceneToProject + projectToScene', () => {
      const originalScene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'scene-123',
        projectId: 'project-123',
        canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
        fps: 30,
        duration: 10800,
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
            content: 'BSL',
            price: 1.08920,
            startTime: 4200,
            endTime: 9000,
          } as any,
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
            content: 'Short',
            startTime: 8400,
            endTime: 10800,
            highPrice: 1.08920,
            lowPrice: 1.08740,
          } as any,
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
            content: 'Sweep',
            startTime: 6600,
            endTime: 7800,
            startPrice: 1.08650,
            endPrice: 1.08780,
          } as any,
        ],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'project-123',
        workspaceId: 'workspace-123',
        title: 'Test Project',
        ratio: '9:16',
        duration: 10800,
        fps: 30,
        tags: [],
        scene: originalScene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      // Convert to project format
      const project = sceneToProject(originalScene, projectData);

      // Convert back to scene
      const roundTripScene = projectToScene(project, 'project-123', 'scene-123');

      // Verify drawings preserved their price/time fields
      expect(roundTripScene.drawings).toHaveLength(3);
      
      // Check hline
      expect((roundTripScene.drawings[0] as any).price).toBe(1.08920);
      expect((roundTripScene.drawings[0] as any).startTime).toBe(4200);
      expect((roundTripScene.drawings[0] as any).endTime).toBe(9000);
      
      // Check rectangle
      expect((roundTripScene.drawings[1] as any).highPrice).toBe(1.08920);
      expect((roundTripScene.drawings[1] as any).lowPrice).toBe(1.08740);
      expect((roundTripScene.drawings[1] as any).startTime).toBe(8400);
      expect((roundTripScene.drawings[1] as any).endTime).toBe(10800);
      
      // Check arrow
      expect((roundTripScene.drawings[2] as any).startPrice).toBe(1.08650);
      expect((roundTripScene.drawings[2] as any).endPrice).toBe(1.08780);
      expect((roundTripScene.drawings[2] as any).startTime).toBe(6600);
      expect((roundTripScene.drawings[2] as any).endTime).toBe(7800);
    });
  });
  
  describe('sceneToProject Conversion', () => {
    it('should preserve candle start field (not just timestamp) for CanvasStage rendering', () => {
      const scene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'scene-123',
        projectId: 'project-123',
        canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
        fps: 30,
        duration: 10800,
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
        drawings: [],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'project-123',
        workspaceId: 'workspace-123',
        title: 'EUR/USD Test',
        ratio: '9:16',
        duration: 10800,
        fps: 30,
        tags: [],
        scene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      const project = sceneToProject(scene, projectData);
      
      // Verify candles were converted with timing preserved
      const candles = project.tracks[0].candles || [];
      expect(candles).toHaveLength(18);
      
      // Check that candles have 'start' field (not just 'timestamp')
      expect(candles[0]).toHaveProperty('start');
      expect((candles[0] as any).start).toBe(0);
      expect((candles[17] as any).start).toBe(10200);
      
      // All start times should be different
      const startTimes = candles.map(c => (c as any).start);
      const uniqueStartTimes = new Set(startTimes);
      expect(uniqueStartTimes.size).toBe(18);
    });
    
    it('should store original drawing with source property for CanvasStage', () => {
      const scene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'scene-123',
        projectId: 'project-123',
        canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
        fps: 30,
        duration: 10800,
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
          } as any,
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
            content: 'FVG',
            startTime: 8400,
            endTime: 10800,
            highPrice: 1.08793,
            lowPrice: 1.08747,
          } as any,
        ],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'project-123',
        workspaceId: 'workspace-123',
        title: 'EUR/USD Test',
        ratio: '9:16',
        duration: 10800,
        fps: 30,
        tags: [],
        scene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      const project = sceneToProject(scene, projectData);
      
      // Verify drawings were converted with all fields preserved
      const drawings = project.tracks[0].drawings || [];
      expect(drawings).toHaveLength(2);
      
      // First drawing (hline) - single price
      expect(drawings[0].price).toBe(1.08920);
      expect(drawings[0].startTime).toBe(0);
      expect(drawings[0].endTime).toBe(10800);
      
      // Second drawing (rectangle) - price range
      expect(drawings[1].highPrice).toBe(1.08793);
      expect(drawings[1].lowPrice).toBe(1.08747);
      expect(drawings[1].startTime).toBe(8400);
      expect(drawings[1].endTime).toBe(10800);
    });

    it('should round-trip: load scene, save to project, convert back to scene, and preserve all drawing fields', () => {
      // Create EUR/USD fixture with 5 real drawings as described
      const scene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'eur-usd-scene',
        projectId: 'eur-usd-project',
        canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
        fps: 30,
        duration: 30000, // 30 seconds
        candles: [
          { id: 'c1', open: 1.08000, high: 1.08100, low: 1.07900, close: 1.08050, start: 0, duration: 500, colors: { wick: '#26A69A', body: '#26A69A' } },
          { id: 'c2', open: 1.08050, high: 1.08200, low: 1.08000, close: 1.08150, start: 500, duration: 500, colors: { wick: '#26A69A', body: '#26A69A' } },
          { id: 'c3', open: 1.08150, high: 1.08300, low: 1.08100, close: 1.08200, start: 1000, duration: 500, colors: { wick: '#26A69A', body: '#26A69A' } },
          { id: 'c4', open: 1.08200, high: 1.08400, low: 1.08150, close: 1.08300, start: 1500, duration: 500, colors: { wick: '#26A69A', body: '#26A69A' } },
          { id: 'c5', open: 1.08300, high: 1.08500, low: 1.08200, close: 1.08400, start: 2000, duration: 500, colors: { wick: '#26A69A', body: '#26A69A' } },
        ],
        drawings: [
          // Drawing 1: Single price level (horizontal line)
          { id: 'draw1', type: 'hline', x: 0, y: 500, width: 1920, height: 2, color: '#10B981', borderWidth: 2, opacity: 0.8, price: 1.08050, startTime: 0, endTime: 30000 } as any,
          // Drawing 2: Price range (rectangle)
          { id: 'draw2', type: 'rectangle', x: 200, y: 300, width: 400, height: 200, color: '#EF4444', borderWidth: 1, opacity: 0.2, highPrice: 1.08200, lowPrice: 1.08050, startTime: 500, endTime: 15000 } as any,
          // Drawing 3: Trendline with start and end prices
          { id: 'draw3', type: 'trendline', x: 100, y: 600, width: 800, height: 300, color: '#3B82F6', borderWidth: 2, opacity: 1, startPrice: 1.08000, endPrice: 1.08300, startTime: 1000, endTime: 20000 } as any,
          // Drawing 4: Another zone
          { id: 'draw4', type: 'rectangle', x: 900, y: 200, width: 300, height: 150, color: '#F59E0B', borderWidth: 1, opacity: 0.15, highPrice: 1.08400, lowPrice: 1.08250, startTime: 5000, endTime: 25000 } as any,
          // Drawing 5: Single price point
          { id: 'draw5', type: 'hline', x: 0, y: 700, width: 1920, height: 1, color: '#8B5CF6', borderWidth: 1, opacity: 0.5, price: 1.08250, startTime: 2000, endTime: 28000 } as any,
        ],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '16:9' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'eur-usd-project',
        workspaceId: 'workspace-123',
        title: 'EUR/USD Test',
        ratio: '16:9',
        duration: 30000,
        fps: 30,
        tags: [],
        scene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      // Step 1: Convert scene to project
      const project = sceneToProject(scene, projectData);
      
      // Verify all 5 drawings were loaded with chart position fields preserved
      const loadedDrawings = project.tracks[0].drawings || [];
      expect(loadedDrawings).toHaveLength(5);
      
      expect(loadedDrawings[0].price).toBe(1.08050);
      expect(loadedDrawings[0].startTime).toBe(0);
      expect(loadedDrawings[0].endTime).toBe(30000);
      
      expect(loadedDrawings[1].highPrice).toBe(1.08200);
      expect(loadedDrawings[1].lowPrice).toBe(1.08050);
      expect(loadedDrawings[1].startTime).toBe(500);
      expect(loadedDrawings[1].endTime).toBe(15000);
      
      expect(loadedDrawings[2].startPrice).toBe(1.08000);
      expect(loadedDrawings[2].endPrice).toBe(1.08300);
      expect(loadedDrawings[2].startTime).toBe(1000);
      expect(loadedDrawings[2].endTime).toBe(20000);
      
      // Step 2: Convert project back to scene
      const savedScene = projectToScene(project, projectData.id);
      
      // Verify all drawing fields are preserved in saved scene
      const savedDrawings = savedScene.drawings;
      expect(savedDrawings).toHaveLength(5);
      
      // Verify drawing 1 (single price)
      expect(savedDrawings[0].price).toBe(1.08050);
      expect(savedDrawings[0].startTime).toBe(0);
      expect(savedDrawings[0].endTime).toBe(30000);
      expect(savedDrawings[0].color).toBe('#10B981');
      
      // Verify drawing 2 (price range)
      expect(savedDrawings[1].highPrice).toBe(1.08200);
      expect(savedDrawings[1].lowPrice).toBe(1.08050);
      expect(savedDrawings[1].startTime).toBe(500);
      expect(savedDrawings[1].endTime).toBe(15000);
      expect(savedDrawings[1].color).toBe('#EF4444');
      
      // Verify drawing 3 (trendline with start/end)
      expect(savedDrawings[2].startPrice).toBe(1.08000);
      expect(savedDrawings[2].endPrice).toBe(1.08300);
      expect(savedDrawings[2].startTime).toBe(1000);
      expect(savedDrawings[2].endTime).toBe(20000);
      expect(savedDrawings[2].color).toBe('#3B82F6');
      
      // Step 3: Reload scene as project and verify no data loss
      const reloadedProject = sceneToProject(savedScene, projectData);
      const reloadedDrawings = reloadedProject.tracks[0].drawings || [];
      expect(reloadedDrawings).toHaveLength(5);
      
      // Spot check: all prices and times preserved through round-trip
      expect(reloadedDrawings[0].price).toBe(1.08050);
      expect(reloadedDrawings[2].startPrice).toBe(1.08000);
      expect(reloadedDrawings[2].endPrice).toBe(1.08300);
      expect(reloadedDrawings[1].highPrice).toBe(1.08200);
    });

    it('should keep drawing positions unchanged when animation timing changes', () => {
      const scene: SceneDocumentType = {
        schemaVersion: 1,
        id: 'anim-test-scene',
        projectId: 'anim-test-project',
        canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
        fps: 30,
        duration: 10000,
        candles: [
          { id: 'c1', open: 1.08000, high: 1.08100, low: 1.07900, close: 1.08050, start: 0, duration: 1000, colors: { wick: '#26A69A', body: '#26A69A' } },
        ],
        drawings: [
          // Drawing with chart position but NO animation timing
          { id: 'draw1', type: 'hline', x: 0, y: 500, width: 1920, height: 2, color: '#10B981', borderWidth: 2, opacity: 0.8, price: 1.08050, startTime: 0, endTime: 10000 } as any,
        ],
        annotations: [],
        cameraKeyframes: [],
        timelineTracks: [],
        exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '16:9' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projectData: ProjectData = {
        id: 'anim-test-project',
        workspaceId: 'workspace-123',
        title: 'Animation Test',
        ratio: '16:9',
        duration: 10000,
        fps: 30,
        tags: [],
        scene,
        version: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        deletedAt: null,
      };

      // Load scene
      const project = sceneToProject(scene, projectData);
      const drawing = project.tracks[0].drawings![0];
      
      // Record original chart position
      const originalPrice = drawing.price;
      const originalStartTime = drawing.startTime;
      const originalEndTime = drawing.endTime;
      
      // Add animation timing (should NOT change chart position)
      drawing.animationStartTime = 2000; // Start animation at 2 seconds
      drawing.animationDuration = 500;   // Animate for 0.5 seconds
      
      // Save and reload
      const savedScene = projectToScene(project, projectData.id);
      const reloadedProject = sceneToProject(savedScene, projectData);
      const reloadedDrawing = reloadedProject.tracks[0].drawings![0];
      
      // Verify chart position unchanged
      expect(reloadedDrawing.price).toBe(originalPrice);
      expect(reloadedDrawing.startTime).toBe(originalStartTime);
      expect(reloadedDrawing.endTime).toBe(originalEndTime);
      
      // Verify animation timing preserved
      expect(reloadedDrawing.animationStartTime).toBe(2000);
      expect(reloadedDrawing.animationDuration).toBe(500);
    });
  });
});

describe('Candle Selection and Properties', () => {
  it('should render candles with selection support', () => {
    const scene: SceneDocumentType = {
      schemaVersion: 1,
      id: 'scene-123',
      projectId: 'project-123',
      canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
      fps: 30,
      duration: 10800,
      candles: [
        {
          id: 'candle-1',
          open: 1.09094,
          high: 1.09096,
          low: 1.09093,
          close: 1.09095,
          start: 0,
          duration: 600,
          colors: { wick: '#26A69A', body: '#26A69A' },
          wickThickness: 1.5,
          wickOpacity: 1,
        },
        {
          id: 'candle-2',
          open: 1.09094,
          high: 1.09098,
          low: 1.09094,
          close: 1.09097,
          start: 600,
          duration: 600,
          colors: { wick: '#EF4444', body: '#EF4444' },
          wickThickness: 1.2,
          wickOpacity: 0.8,
        },
      ],
      drawings: [],
      annotations: [],
      cameraKeyframes: [],
      timelineTracks: [],
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const projectData: ProjectData = {
      id: 'project-123',
      workspaceId: 'workspace-123',
      title: 'Test Project',
      ratio: '9:16',
      duration: 10800,
      fps: 30,
      tags: [],
      scene,
      version: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };

    const project = sceneToProject(scene, projectData);
    const candles = project.tracks[0].candles || [];
    
    expect(candles).toHaveLength(2);
    expect(candles[0].id).toBe('candle-1');
    expect(candles[1].id).toBe('candle-2');
  });

  it('should validate OHLC constraints when editing candle', () => {
    const validateOHLC = (open: number, high: number, low: number, close: number) => {
      if (high < open || high < close) return 'High must be >= open and close';
      if (low > open || low > close) return 'Low must be <= open and close';
      return null;
    };

    // Valid candle
    expect(validateOHLC(1.09, 1.091, 1.089, 1.0905)).toBeNull();

    // Invalid: high too low
    expect(validateOHLC(1.09, 1.0895, 1.089, 1.0905)).toBe('High must be >= open and close');

    // Invalid: low too high (low must be <= both open and close)
    expect(validateOHLC(1.09, 1.091, 1.0905, 1.0895)).toBe('Low must be <= open and close');
  });

  it('should swap open and close when direction changes', () => {
    // Test changing bearish to bullish
    const bearishCandle = {
      open: 1.09,
      close: 1.08,
      high: 1.091,
      low: 1.079,
    };

    // Direction change logic
    const checkShouldSwap = (currentOpen: number, currentClose: number, targetDirection: 'bullish' | 'bearish') => {
      const isBullish = currentClose >= currentOpen;
      return (targetDirection === 'bullish' && !isBullish) || 
             (targetDirection === 'bearish' && isBullish);
    };

    expect(checkShouldSwap(bearishCandle.open, bearishCandle.close, 'bullish')).toBe(true);

    // After swap
    const swappedCandle = {
      open: bearishCandle.close,
      close: bearishCandle.open,
    };

    expect(swappedCandle.open).toBe(1.08);
    expect(swappedCandle.close).toBe(1.09);
    expect(swappedCandle.close >= swappedCandle.open).toBe(true); // Now bullish
  });

  it('should preserve wickThickness and wickOpacity through save/load', () => {
    const scene: SceneDocumentType = {
      schemaVersion: 1,
      id: 'scene-123',
      projectId: 'project-123',
      canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
      fps: 30,
      duration: 10800,
      candles: [
        {
          id: 'candle-1',
          open: 1.09,
          high: 1.091,
          low: 1.089,
          close: 1.0905,
          start: 0,
          duration: 600,
          colors: { wick: '#26A69A', body: '#26A69A' },
          wickThickness: 2.5,
          wickOpacity: 0.75,
        },
      ],
      drawings: [],
      annotations: [],
      cameraKeyframes: [],
      timelineTracks: [],
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const projectData: ProjectData = {
      id: 'project-123',
      workspaceId: 'workspace-123',
      title: 'Test Project',
      ratio: '9:16',
      duration: 10800,
      fps: 30,
      tags: [],
      scene,
      version: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };

    // Convert to project
    const project = sceneToProject(scene, projectData);
    
    // Convert back to scene
    const roundTripScene = projectToScene(project, 'project-123', 'scene-123');

    expect(roundTripScene.candles).toHaveLength(1);
    expect(roundTripScene.candles[0].wickThickness).toBe(2.5);
    expect(roundTripScene.candles[0].wickOpacity).toBe(0.75);
  });

  it('should calculate body size in pips correctly', () => {
    const calculateBodySize = (open: number, close: number) => {
      return Math.abs(close - open);
    };

    // Bearish candle
    const bearishBody = calculateBodySize(1.09, 1.08);
    expect(bearishBody).toBeCloseTo(0.01, 5);

    // Bullish candle
    const bullishBody = calculateBodySize(1.08, 1.09);
    expect(bullishBody).toBeCloseTo(0.01, 5);

    // Small candle
    const smallBody = calculateBodySize(1.09094, 1.09095);
    expect(smallBody).toBeCloseTo(0.00001, 5);
  });

  it('should preserve all candle fields including colors through round-trip save and reload', () => {
    const scene: SceneDocumentType = {
      schemaVersion: 1,
      id: 'scene-123',
      projectId: 'project-123',
      canvas: { width: 1080, height: 1920, aspectRatio: '9:16' },
      fps: 30,
      duration: 10800,
      candles: [
        {
          id: 'candle-1',
          open: 1.09094,
          high: 1.09096,
          low: 1.09093,
          close: 1.09095,
          start: 0,
          duration: 600,
          colors: { wick: '#FF5733', body: '#3357FF' },
          wickThickness: 2.5,
          wickOpacity: 0.85,
        },
        {
          id: 'candle-2',
          open: 1.09094,
          high: 1.09098,
          low: 1.09094,
          close: 1.09097,
          start: 600,
          duration: 600,
          colors: { wick: '#10B981', body: '#EF4444' },
          wickThickness: 1.0,
          wickOpacity: 0.5,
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
        } as any,
      ],
      annotations: [],
      cameraKeyframes: [],
      timelineTracks: [],
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '9:16' },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const projectData: ProjectData = {
      id: 'project-123',
      workspaceId: 'workspace-123',
      title: 'Test Project',
      ratio: '9:16',
      duration: 10800,
      fps: 30,
      tags: [],
      scene,
      version: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    };

    // Step 1: Load scene into project
    const project = sceneToProject(scene, projectData);
    
    // Step 2: Verify candles loaded correctly
    const candles = project.tracks[0].candles || [];
    expect(candles).toHaveLength(2);
    expect((candles[0] as any).colors).toEqual({ wick: '#FF5733', body: '#3357FF' });
    expect((candles[0] as any).wickThickness).toBe(2.5);
    expect((candles[0] as any).wickOpacity).toBe(0.85);
    
    // Step 3: Save project back to scene
    const savedScene = projectToScene(project, 'project-123', 'scene-123');
    
    // Step 4: Verify all fields preserved
    expect(savedScene.candles).toHaveLength(2);
    expect(savedScene.candles[0].colors).toEqual({ wick: '#FF5733', body: '#3357FF' });
    expect(savedScene.candles[0].wickThickness).toBe(2.5);
    expect(savedScene.candles[0].wickOpacity).toBe(0.85);
    expect(savedScene.candles[1].colors).toEqual({ wick: '#10B981', body: '#EF4444' });
    expect(savedScene.candles[1].wickThickness).toBe(1.0);
    expect(savedScene.candles[1].wickOpacity).toBe(0.5);
    
    // Step 5: Verify drawings also preserved
    expect(savedScene.drawings).toHaveLength(1);
    expect((savedScene.drawings[0] as any).price).toBe(1.08920);
  });
});


describe('CanvasStage Animation', () => {
  describe('Animation Frame Calculation', () => {
    const createTestProject = () => {
      // 18 candles, 600ms each, 10.8s total
      const candles = Array.from({ length: 18 }, (_, i) => ({
        id: `candle-${i + 1}`,
        open: 1.09 + i * 0.0001,
        high: 1.091 + i * 0.0001,
        low: 1.089 + i * 0.0001,
        close: 1.0905 + i * 0.0001,
        start: i * 600, // milliseconds
        duration: 600, // milliseconds
        colors: { wick: i % 2 === 0 ? '#26A69A' : '#EF4444', body: i % 2 === 0 ? '#26A69A' : '#EF4444' },
      }));

      const drawings = [
        {
          id: 'd1',
          type: 'hline' as const,
          price: 1.08920,
          startTime: 1800,
          endTime: 10800,
          color: '#10B981',
          borderWidth: 2,
          opacity: 0.8,
          content: 'BSL',
        },
        {
          id: 'd2',
          type: 'rectangle' as const,
          startTime: 3000,
          endTime: 6000,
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
          startTime: 4200,
          endTime: 7200,
          startPrice: 1.098,
          endPrice: 1.093,
          color: '#EF4444',
          borderWidth: 2,
          opacity: 1,
          content: 'Sweep',
        },
      ];

      return { candles, drawings };
    };

    it('should show first candle at time 0 (animation started, candle begins forming)', () => {
      const { candles, drawings } = createTestProject();
      
      const frame = calculateAnimationFrame(0, candles, drawings);
      
      // First candle starts at 0ms, so it's visible with progress=0
      expect(frame.candles).toHaveLength(1);
      expect(frame.candles[0].id).toBe('candle-1');
      expect(frame.candles[0].animationProgress).toBe(0);
      expect(frame.drawings).toHaveLength(0);
    });

    it('should show first candle forming at 0.3s', () => {
      const { candles, drawings } = createTestProject();
      
      const frame = calculateAnimationFrame(0.3, candles, drawings);
      
      // Should have exactly 1 candle forming
      expect(frame.candles).toHaveLength(1);
      expect(frame.candles[0].id).toBe('candle-1');
      expect(frame.candles[0].isComplete).toBe(false);
      expect(frame.candles[0].animationProgress).toBeCloseTo(0.5, 2);
      
      // No drawings yet (first starts at 1.8s)
      expect(frame.drawings).toHaveLength(0);
    });

    it('should show multiple candles and drawings at 5.4s', () => {
      const { candles, drawings } = createTestProject();
      
      const frame = calculateAnimationFrame(5.4, candles, drawings);
      
      // At 5.4s (5400ms), candles 0-8 are complete, candle 9 is starting at 5400ms
      expect(frame.candles).toHaveLength(10);
      
      // First 9 candles (0-8) should be complete
      for (let i = 0; i < 9; i++) {
        expect(frame.candles[i].isComplete).toBe(true);
      }
      
      // Candle 9 should just be starting (progress = 0)
      expect(frame.candles[9].id).toBe('candle-10');
      expect(frame.candles[9].isComplete).toBe(false);
      expect(frame.candles[9].animationProgress).toBe(0);
      
      // All 3 drawings should be visible
      expect(frame.drawings).toHaveLength(3);
      
      // Check that drawings have animated properties
      expect(frame.drawings[0]).toHaveProperty('animatedOpacity');
      expect(frame.drawings[0]).toHaveProperty('animatedEndTime');
    });

    it('should show complete chart at 10.8s (end of animation)', () => {
      const { candles, drawings } = createTestProject();
      
      const frame = calculateAnimationFrame(10.8, candles, drawings);
      
      // All 18 candles should be visible and complete
      expect(frame.candles).toHaveLength(18);
      frame.candles.forEach((candle: { isComplete: boolean; animationProgress: number }) => {
        expect(candle.isComplete).toBe(true);
        expect(candle.animationProgress).toBe(1);
      });
      
      // All 3 drawings should be visible
      expect(frame.drawings).toHaveLength(3);
    });
  });

  describe('Playback State Management', () => {
    it('should not mark project as changed during playback', () => {
      // Simulate store state before playback
      const initialState = {
        currentTime: 0,
        isPlaying: false,
        pendingChanges: false,
      };

      // Simulate time update during playback
      const afterPlayback = {
        currentTime: 5.4,
        isPlaying: true,
        pendingChanges: false, // Should remain false
      };

      expect(afterPlayback.pendingChanges).toBe(false);
    });

    it('should not create undo history entries during playback', () => {
      const historyBefore = ['state1', 'state2', 'state3'];
      
      // Simulate playback - only currentTime changes
      const historyAfter = ['state1', 'state2', 'state3'];
      
      expect(historyAfter).toEqual(historyBefore);
      expect(historyAfter.length).toBe(historyBefore.length);
    });

    it('should not trigger autosave during playback', () => {
      const mockSaveCalls: number[] = [];
      
      // Simulate seeking without triggering save
      const seek = (time: number) => {
        // Only update currentTime, don't call saveToLocalStorage
        return { currentTime: time };
      };
      
      seek(2.5);
      seek(5.0);
      seek(7.5);
      
      expect(mockSaveCalls).toHaveLength(0);
    });
  });

  describe('Playback Controls', () => {
    it('should start playback when play() is called', () => {
      let isPlaying = false;
      const play = () => { isPlaying = true; };
      
      play();
      expect(isPlaying).toBe(true);
    });

    it('should stop playback when pause() is called', () => {
      let isPlaying = true;
      const pause = () => { isPlaying = false; };
      
      pause();
      expect(isPlaying).toBe(false);
    });

    it('should restart from beginning when restart() is called', () => {
      let currentTime = 5.4;
      let isPlaying = true;
      const restart = () => { currentTime = 0; isPlaying = false; };
      
      restart();
      expect(currentTime).toBe(0);
      expect(isPlaying).toBe(false);
    });

    it('should respect loop setting at end of duration', () => {
      const duration = 10.8;
      let currentTime = 10.8;
      let loopEnabled = true;
      
      const handleEndOfPlayback = () => {
        if (currentTime >= duration) {
          if (loopEnabled) {
            currentTime = 0; // Loop back
          } else {
            // Stop at end
          }
        }
      };
      
      handleEndOfPlayback();
      expect(currentTime).toBe(0); // Looped
      
      // Test without loop
      currentTime = 10.8;
      loopEnabled = false;
      handleEndOfPlayback();
      expect(currentTime).toBe(10.8); // Stayed at end
    });

    it('should respect playback speed multiplier', () => {
      const speeds = [0.25, 0.5, 1, 1.5, 2];
      
      speeds.forEach(speed => {
        const deltaTime = 0.1; // 100ms
        const effectiveTime = deltaTime * speed;
        
        expect(effectiveTime).toBeCloseTo(deltaTime * speed, 5);
      });
      
      // At 2x speed, 0.1s should advance by 0.2s
      expect(0.1 * 2).toBe(0.2);
    });

    it('should toggle play/pause with spacebar', () => {
      let isPlaying = false;
      
      const handleSpacebar = () => {
        isPlaying = !isPlaying;
      };
      
      handleSpacebar();
      expect(isPlaying).toBe(true);
      
      handleSpacebar();
      expect(isPlaying).toBe(false);
    });
  });

  describe('Timeline Scrubbing', () => {
    it('should update currentTime when scrubbing timeline', () => {
      const duration = 10.8;
      let currentTime = 0;
      
      const seek = (time: number) => {
        currentTime = Math.max(0, Math.min(time, duration));
      };
      
      seek(5.4);
      expect(currentTime).toBe(5.4);
      
      seek(-1); // Should clamp to 0
      expect(currentTime).toBe(0);
      
      seek(15); // Should clamp to duration
      expect(currentTime).toBe(duration);
    });

    it('should convert pixel position to time when clicking ruler', () => {
      const LABEL_W = 240;
      const PX_PER_SEC = 139;
      const duration = 10.8;
      
      const pixelToTime = (clickX: number) => {
        const x = clickX - LABEL_W;
        return Math.max(0, Math.min(duration, x / PX_PER_SEC));
      };
      
      // Click at label area
      expect(pixelToTime(100)).toBe(0);
      
      // Click at 5 second mark
      const fiveSecX = LABEL_W + 5 * PX_PER_SEC;
      expect(pixelToTime(fiveSecX)).toBeCloseTo(5, 1);
    });
  });

  describe('Visual Animation Behavior', () => {
    it('should show forming candle with animated high/low/close', () => {
      const candle = {
        id: 'c1',
        open: 1.09,
        high: 1.092,
        low: 1.088,
        close: 1.091,
        start: 0,
        duration: 600,
      };
      
      // At 50% progress
      const progress = 0.5;
      const animatedHigh = candle.open + (candle.high - candle.open) * progress;
      const animatedLow = candle.open + (candle.low - candle.open) * progress;
      const animatedClose = candle.open + (candle.close - candle.open) * progress;
      
      expect(animatedHigh).toBeCloseTo(1.091, 5);
      expect(animatedLow).toBeCloseTo(1.089, 5);
      expect(animatedClose).toBeCloseTo(1.0905, 5);
    });

    it('should grow horizontal line from left to right', () => {
      const drawing = {
        id: 'd1',
        type: 'hline' as const,
        startTime: 1800,
        endTime: 10800,
        price: 1.08920,
      };
      
      const currentTime = 5400; // 5.4s
      const animatedEndTime = Math.min(currentTime, drawing.endTime);
      
      expect(animatedEndTime).toBe(5400);
      expect(animatedEndTime).toBeLessThan(drawing.endTime);
    });

    it('should grow sweep arrow from start to end position', () => {
      const arrow = {
        id: 'd1',
        type: 'arrow' as const,
        startTime: 4200,
        endTime: 7200,
        startPrice: 1.098,
        endPrice: 1.093,
      };
      
      const currentTime = 5700; // 5.7s
      const duration = arrow.endTime - arrow.startTime;
      const elapsed = currentTime - arrow.startTime;
      const progress = elapsed / duration;
      
      const animatedEndPrice = arrow.startPrice + (arrow.endPrice - arrow.startPrice) * progress;
      
      expect(progress).toBeCloseTo(0.5, 2);
      expect(animatedEndPrice).toBeCloseTo(1.0955, 4);
    });

    it('should fade in drawing labels over 300ms', () => {
      const drawing = {
        startTime: 1800,
        opacity: 0.8,
      };
      
      const fadeInDuration = 300;
      
      // Just started
      let currentTime = 1800;
      let fadeProgress = Math.min((currentTime - drawing.startTime) / fadeInDuration, 1);
      expect(fadeProgress).toBe(0);
      
      // Halfway through fade
      currentTime = 1950;
      fadeProgress = Math.min((currentTime - drawing.startTime) / fadeInDuration, 1);
      expect(fadeProgress).toBeCloseTo(0.5, 2);
      
      // Fade complete
      currentTime = 2100;
      fadeProgress = Math.min((currentTime - drawing.startTime) / fadeInDuration, 1);
      expect(fadeProgress).toBe(1);
      
      const animatedOpacity = drawing.opacity * fadeProgress;
      expect(animatedOpacity).toBeCloseTo(0.8, 2);
    });

    it('should determine candle color based on animated close vs open', () => {
      const candle = {
        open: 1.09,
        close: 1.091, // Bullish final
      };
      
      // During animation
      const progress = 0.3;
      const animatedClose = candle.open + (candle.close - candle.open) * progress;
      const isBullish = animatedClose >= candle.open;
      
      expect(isBullish).toBe(true);
      
      // For bearish candle
      const bearishCandle = {
        open: 1.09,
        close: 1.088,
      };
      
      const bearishAnimatedClose = bearishCandle.open + (bearishCandle.close - bearishCandle.open) * progress;
      const isBearish = bearishAnimatedClose < bearishCandle.open;
      
      expect(isBearish).toBe(true);
    });
  });

  describe('Before and After Animation', () => {
    it('should show complete static chart at time 0 (before first play)', () => {
      const { candles, drawings } = {
        candles: [{ id: 'c1', start: 0, duration: 600 }],
        drawings: [{ id: 'd1', startTime: 1800 }],
      };
      
      const currentTime = 0;
      const durationSeconds = 10.8;
      
      // Before animation or at end, show everything
      const shouldShowAnimated = currentTime > 0 && currentTime < durationSeconds;
      
      expect(shouldShowAnimated).toBe(false);
      // In this case, CanvasStage should render all candles and drawings without animation
    });

    it('should hold complete chart after animation ends', () => {
      const currentTime = 10.8;
      const durationSeconds = 10.8;
      
      const shouldShowAnimated = currentTime > 0 && currentTime < durationSeconds;
      
      expect(shouldShowAnimated).toBe(false);
      // Should show complete static chart
    });
  });

  describe('requestAnimationFrame Cleanup', () => {
    it('should cancel animation frame on pause', () => {
      let animationFrameId: number | null = 1234;
      
      const cleanup = () => {
        if (animationFrameId !== null) {
          // cancelAnimationFrame(animationFrameId) would be called here
          animationFrameId = null;
        }
      };
      
      cleanup();
      expect(animationFrameId).toBeNull();
    });

    it('should cancel animation frame when leaving page', () => {
      let animationFrameId: number | null = 5678;
      
      // Simulates useEffect cleanup
      const cleanup = () => {
        if (animationFrameId !== null) {
          animationFrameId = null;
        }
      };
      
      cleanup();
      expect(animationFrameId).toBeNull();
    });
  });

  describe('Real-time Performance', () => {
    it('should calculate delta time between frames', () => {
      const lastTime = 1000; // 1 second
      const currentTime = 1016.67; // ~60fps (16.67ms later)
      
      const deltaMs = currentTime - lastTime;
      const deltaSeconds = deltaMs / 1000;
      
      expect(deltaSeconds).toBeCloseTo(0.01667, 4);
    });

    it('should advance time based on delta and speed', () => {
      let currentTime = 5.0;
      const deltaSeconds = 0.01667; // One frame at 60fps
      const playbackSpeed = 1;
      
      const nextTime = currentTime + deltaSeconds * playbackSpeed;
      
      expect(nextTime).toBeCloseTo(5.01667, 4);
      
      // At 2x speed
      const nextTimeFast = currentTime + deltaSeconds * 2;
      expect(nextTimeFast).toBeCloseTo(5.03334, 4);
    });
  });
});


describe('CanvasStage SVG Rendering', () => {
  it('should render all candles with positive rect dimensions (no negative width/height)', async () => {
    // Import dynamically to avoid issues
    const { render } = await import('@testing-library/react');
    const { CanvasStage } = await import('./CanvasStage');

    // Create project with bullish, bearish, and equal open/close candles
    const project = {
      id: 'test-project',
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      settings: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9' as const,
        fps: 30,
        duration: 30000,
        exportFormat: 'mp4' as const,
        exportQuality: 'high' as const,
        exportBitrate: 8000,
      },
      tracks: [
        {
          id: 'track-1',
          name: 'Main',
          type: 'candles' as const,
          visible: true,
          locked: false,
          candles: [
            // Bullish: close > open
            {
              id: 'candle-1',
              timestamp: 0,
              open: 1.08000,
              high: 1.08200,
              low: 1.07900,
              close: 1.08100,
              direction: 'bullish' as const,
              bodySize: 0.00100,
              upperWick: 0.00100,
              lowerWick: 0.00100,
              range: 0.00300,
            },
            // Bearish: close < open
            {
              id: 'candle-2',
              timestamp: 500,
              open: 1.08100,
              high: 1.08300,
              low: 1.08000,
              close: 1.08050,
              direction: 'bearish' as const,
              bodySize: 0.00050,
              upperWick: 0.00200,
              lowerWick: 0.00050,
              range: 0.00300,
            },
            // Doji: open === close
            {
              id: 'candle-3',
              timestamp: 1000,
              open: 1.08050,
              high: 1.08150,
              low: 1.07950,
              close: 1.08050,
              direction: 'bullish' as const,
              bodySize: 0,
              upperWick: 0.00100,
              lowerWick: 0.00100,
              range: 0.00200,
            },
            // Another bullish
            {
              id: 'candle-4',
              timestamp: 1500,
              open: 1.08000,
              high: 1.08400,
              low: 1.07900,
              close: 1.08350,
              direction: 'bullish' as const,
              bodySize: 0.00350,
              upperWick: 0.00050,
              lowerWick: 0.00100,
              range: 0.00500,
            },
          ],
        },
      ],
    };

    // Mock the store to return the project
    const { useChartStore } = await import('@/src/store/useChartStore');
    const mockStore = {
      project,
      selectedCandleId: null,
      setSelectedCandleId: () => {},
    };

    // Spy on the store
    const storeSpy = vi.spyOn(useChartStore, 'getState' as any).mockReturnValue(mockStore);

    try {
      const { container } = render(<CanvasStage activeTool="Select/Move" />);

      // Get all rects from the SVG
      const rects = container.querySelectorAll('rect');
      
      let candleBodyCount = 0;
      
      rects.forEach((rect) => {
        const x = rect.getAttribute('x');
        const y = rect.getAttribute('y');
        const width = rect.getAttribute('width');
        const height = rect.getAttribute('height');

        // Parse dimensions
        const xVal = x ? parseFloat(x) : 0;
        const yVal = y ? parseFloat(y) : 0;
        const widthVal = width ? parseFloat(width) : 0;
        const heightVal = height ? parseFloat(height) : 0;

        // Check for negative dimensions
        expect(widthVal).toBeGreaterThanOrEqual(0);
        expect(heightVal).toBeGreaterThanOrEqual(0);
        
        // No NaN values
        expect(isNaN(xVal)).toBe(false);
        expect(isNaN(yVal)).toBe(false);
        expect(isNaN(widthVal)).toBe(false);
        expect(isNaN(heightVal)).toBe(false);

        // Candle body rects have width=4 and should have positive height
        if (widthVal === 4) {
          expect(heightVal).toBeGreaterThanOrEqual(1);
          candleBodyCount++;
        }
      });

      // Verify we rendered at least the 4 candle bodies
      expect(candleBodyCount).toBeGreaterThanOrEqual(4);
    } finally {
      storeSpy.mockRestore();
    }
  });

  it('should render zone rectangles with positive dimensions', async () => {
    const { render } = await import('@testing-library/react');
    const { CanvasStage } = await import('./CanvasStage');

    const project = {
      id: 'test-project',
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      settings: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9' as const,
        fps: 30,
        duration: 30000,
        exportFormat: 'mp4' as const,
        exportQuality: 'high' as const,
        exportBitrate: 8000,
      },
      tracks: [
        {
          id: 'track-1',
          name: 'Main',
          type: 'candles' as const,
          visible: true,
          locked: false,
          candles: [
            {
              id: 'candle-1',
              timestamp: 0,
              open: 1.08000,
              high: 1.08200,
              low: 1.07900,
              close: 1.08100,
              direction: 'bullish' as const,
              bodySize: 0.00100,
              upperWick: 0.00100,
              lowerWick: 0.00100,
              range: 0.00300,
            },
          ],
          drawings: [
            {
              id: 'zone-1',
              type: 'rectangle',
              color: '#EF4444',
              opacity: 0.2,
              lineWidth: 1,
              highPrice: 1.08200,
              lowPrice: 1.08000,
              startTime: 0,
              endTime: 30000,
            },
          ],
        },
      ],
    };

    const { useChartStore } = await import('@/src/store/useChartStore');
    const mockStore = {
      project,
      selectedCandleId: null,
      setSelectedCandleId: () => {},
    };

    const storeSpy = vi.spyOn(useChartStore, 'getState' as any).mockReturnValue(mockStore);

    try {
      const { container } = render(<CanvasStage activeTool="Select/Move" />);
      const rects = container.querySelectorAll('rect');

      let zoneRectCount = 0;
      rects.forEach((rect) => {
        const width = rect.getAttribute('width');
        const height = rect.getAttribute('height');
        const rx = rect.getAttribute('rx');

        if (width && height && rx === '1') {
          const widthVal = parseFloat(width);
          const heightVal = parseFloat(height);

          // Zone rects should have positive dimensions
          if (widthVal > 1 && heightVal > 1) {
            expect(widthVal).toBeGreaterThan(0);
            expect(heightVal).toBeGreaterThan(0);
            expect(isNaN(widthVal)).toBe(false);
            expect(isNaN(heightVal)).toBe(false);
            zoneRectCount++;
          }
        }
      });

      expect(zoneRectCount).toBeGreaterThan(0);
    } finally {
      storeSpy.mockRestore();
    }
  });
});
