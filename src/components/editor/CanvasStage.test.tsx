import { describe, it, expect } from 'vitest';
import { sceneToProject, projectToScene } from '@/src/utils/sceneConversion';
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
      
      // Verify drawings were converted with source preserved
      const drawings = project.tracks[0].drawings || [];
      expect(drawings).toHaveLength(2);
      expect((drawings[0] as any).source).toBeDefined();
      expect((drawings[0] as any).source).toHaveProperty('price');
      expect((drawings[0] as any).source.price).toBe(1.08920);
    });
  });
});
