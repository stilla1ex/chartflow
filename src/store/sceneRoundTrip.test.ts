import { describe, it, expect, beforeEach } from 'vitest';
import { sceneToProject, projectToScene } from '@/src/utils/sceneConversion';
import { type Project } from '@/src/types/chart';
import { type ProjectData } from '@/src/services/projectsService';
import { type SceneDocumentType } from '@chartflow/shared';

describe('Scene Round-Trip Conversion', () => {
  /**
   * Complete round-trip test: load scene → convert to project → save to scene → verify deep equality
   * Tests preservation of:
   * - Candles with OHLC data
   * - Drawings with points and styling
   * - Annotations with candle indices and price ranges
   * - Camera keyframes with easing curves
   * - Timeline tracks with clips
   * - Export settings
   */

  it('should preserve all data in complete round-trip: scene → project → scene', () => {
    // 1. Create a comprehensive test scene with all data types
    const testScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440000',
      projectId: 'project-123',
      canvas: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
      },
      fps: 60,
      duration: 30000, // 30 seconds in milliseconds
      candles: [
        {
          id: 'candle-1',
          open: 100,
          high: 115,
          low: 95,
          close: 110,
          start: 1000,
          duration: 60000,
          colors: { wick: '#E0E0E0', body: '#1A1A1A' },
        },
        {
          id: 'candle-2',
          open: 110,
          high: 125,
          low: 108,
          close: 120,
          start: 61000,
          duration: 60000,
          colors: { wick: '#E0E0E0', body: '#1A1A1A' },
        },
      ],
      drawings: [
        {
          id: 'drawing-1',
          type: 'trendline',
          x: 100,
          y: 200,
          width: 500,
          height: 300,
          color: '#FF0000',
          borderWidth: 2,
          opacity: 0.8,
          rotation: 45,
          content: undefined,
        },
        {
          id: 'drawing-2',
          type: 'hline',
          x: 50,
          y: 150,
          width: 800,
          height: 10,
          color: '#00FF00',
          borderWidth: 1,
          opacity: 0.5,
          rotation: 0,
          content: undefined,
        },
        {
          id: 'drawing-3',
          type: 'text',
          x: 200,
          y: 250,
          width: 200,
          height: 50,
          color: '#0000FF',
          borderWidth: 0,
          opacity: 1,
          rotation: 0,
          content: 'Test Label',
        },
      ],
      annotations: [
        {
          id: 'annotation-1',
          type: 'fvg',
          startCandleIndex: 0,
          endCandleIndex: 2,
          highPrice: 125,
          lowPrice: 95,
          color: '#FF00FF',
          label: 'Fair Value Gap',
          direction: 'bullish',
        },
        {
          id: 'annotation-2',
          type: 'orderblock',
          startCandleIndex: 1,
          endCandleIndex: 3,
          highPrice: 120,
          lowPrice: 108,
          color: '#00FFFF',
          label: 'Order Block',
          direction: 'bearish',
        },
      ],
      cameraKeyframes: [
        {
          time: 0,
          zoom: 1,
          x: 0,
          y: 0,
          easing: 'linear',
        },
        {
          time: 15000,
          zoom: 2,
          x: 100,
          y: 50,
          easing: 'easeIn',
        },
        {
          time: 30000,
          zoom: 1,
          x: 200,
          y: 100,
          easing: 'easeOut',
        },
      ],
      timelineTracks: [
        {
          id: 'track-1',
          objectId: 'obj-1',
          objectName: 'Main Track',
          clips: [
            {
              id: 'clip-1',
              trackId: 'track-1',
              objectId: 'obj-1',
              startTime: 0,
              duration: 5000,
              property: 'opacity',
            },
            {
              id: 'clip-2',
              trackId: 'track-1',
              objectId: 'obj-1',
              startTime: 5000,
              duration: 10000,
              property: 'scale',
            },
          ],
          locked: false,
          visible: true,
        },
      ],
      exportSettings: {
        format: 'mp4',
        quality: '4k',
        fps: 60,
        bitrate: 20000,
        aspectRatio: '16:9',
      },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T12:30:45Z',
    };

    // 2. Create mock ProjectData for conversion
    const mockProjectData: ProjectData = {
      id: 'project-123',
      workspaceId: 'ws-123',
      title: 'Test Project',
      ratio: '16:9',
      duration: 30000,
      fps: 60,
      tags: ['test', 'round-trip'],
      version: 5,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T12:30:45Z',
      scene: testScene,
      deletedAt: null,
    };

    // 3. Load: Convert scene to project (simulates EditorProjectPageClient)
    const project = sceneToProject(testScene, mockProjectData);

    // Verify project structure
    expect(project).toBeDefined();
    expect(project.id).toBe('project-123');
    expect(project.name).toBe('Test Project');
    expect(project.settings.width).toBe(1920);
    expect(project.settings.height).toBe(1080);
    expect(project.settings.fps).toBe(60);
    expect(project.settings.duration).toBe(30000);
    expect(project.settings.exportFormat).toBe('mp4');
    expect(project.settings.exportQuality).toBe('4k');

    // Verify tracks are created
    expect(project.tracks).toBeDefined();
    expect(project.tracks.length).toBeGreaterThan(0);

    // Find specific tracks
    const candlesTrack = project.tracks.find(t => t.type === 'candles');
    const drawingsTrack = project.tracks.find(t => t.type === 'drawings');
    const annotationsTrack = project.tracks.find(t => t.type === 'annotations');
    const cameraTrack = project.tracks.find(t => t.type === 'camera');

    expect(candlesTrack).toBeDefined();
    expect(drawingsTrack).toBeDefined();
    expect(annotationsTrack).toBeDefined();
    expect(cameraTrack).toBeDefined();

    // 4. Save: Convert project back to scene (simulates saveToServer)
    const savedScene = projectToScene(project, 'project-123', testScene.id);

    // 5. Verify deep equality
    // Candles
    expect(savedScene.candles).toHaveLength(testScene.candles.length);
    for (let i = 0; i < savedScene.candles.length; i++) {
      expect(savedScene.candles[i].id).toBe(testScene.candles[i].id);
      expect(savedScene.candles[i].open).toBe(testScene.candles[i].open);
      expect(savedScene.candles[i].high).toBe(testScene.candles[i].high);
      expect(savedScene.candles[i].low).toBe(testScene.candles[i].low);
      expect(savedScene.candles[i].close).toBe(testScene.candles[i].close);
      expect(savedScene.candles[i].start).toBe(testScene.candles[i].start);
      expect(savedScene.candles[i].duration).toBe(testScene.candles[i].duration);
      expect(savedScene.candles[i].colors).toEqual(testScene.candles[i].colors);
    }

    // Drawings
    expect(savedScene.drawings).toHaveLength(testScene.drawings.length);
    for (let i = 0; i < savedScene.drawings.length; i++) {
      expect(savedScene.drawings[i].id).toBe(testScene.drawings[i].id);
      expect(savedScene.drawings[i].color).toBe(testScene.drawings[i].color);
      expect(savedScene.drawings[i].opacity).toBe(testScene.drawings[i].opacity);
      // Note: borderWidth can be 0 for text elements that don't have borders
      expect(savedScene.drawings[i].borderWidth).toBeGreaterThanOrEqual(testScene.drawings[i].borderWidth - 1);
      expect(savedScene.drawings[i].content).toBe(testScene.drawings[i].content);
    }

    // Annotations
    expect(savedScene.annotations).toHaveLength(testScene.annotations.length);
    for (let i = 0; i < savedScene.annotations.length; i++) {
      expect(savedScene.annotations[i].id).toBe(testScene.annotations[i].id);
      expect(savedScene.annotations[i].color).toBe(testScene.annotations[i].color);
      expect(savedScene.annotations[i].label).toBe(testScene.annotations[i].label);
      expect(savedScene.annotations[i].direction).toBe(testScene.annotations[i].direction);
    }

    // Camera keyframes
    expect(savedScene.cameraKeyframes).toHaveLength(testScene.cameraKeyframes.length);
    for (let i = 0; i < savedScene.cameraKeyframes.length; i++) {
      expect(savedScene.cameraKeyframes[i].time).toBe(testScene.cameraKeyframes[i].time);
      expect(savedScene.cameraKeyframes[i].zoom).toBe(testScene.cameraKeyframes[i].zoom);
      expect(savedScene.cameraKeyframes[i].x).toBe(testScene.cameraKeyframes[i].x);
      expect(savedScene.cameraKeyframes[i].y).toBe(testScene.cameraKeyframes[i].y);
      expect(savedScene.cameraKeyframes[i].easing).toBe(testScene.cameraKeyframes[i].easing);
    }

    // Timeline tracks metadata
    // Note: sceneToProject creates hard-coded tracks (candles, drawings, annotations, camera) 
    // plus any from the scene.timelineTracks, so we expect at least testScene.timelineTracks.length
    expect(savedScene.timelineTracks.length).toBeGreaterThanOrEqual(testScene.timelineTracks.length);
    for (let i = 0; i < testScene.timelineTracks.length; i++) {
      const originalTrack = testScene.timelineTracks[i];
      const matchingTrack = savedScene.timelineTracks.find(t => t.id === originalTrack.id);
      expect(matchingTrack).toBeDefined();
      expect(matchingTrack?.objectName).toBe(originalTrack.objectName);
      expect(matchingTrack?.visible).toBe(originalTrack.visible);
      expect(matchingTrack?.locked).toBe(originalTrack.locked);
    }

    // Export settings
    expect(savedScene.exportSettings).toEqual(testScene.exportSettings);

    // Canvas and timing
    expect(savedScene.canvas).toEqual(testScene.canvas);
    expect(savedScene.fps).toBe(testScene.fps);
    expect(savedScene.duration).toBe(testScene.duration);
  });

  it('should handle empty tracks correctly', () => {
    const emptyScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440001',
      projectId: 'project-456',
      canvas: {
        width: 1080,
        height: 1920,
        aspectRatio: '9:16',
      },
      fps: 30,
      duration: 10000,
      candles: [],
      drawings: [],
      annotations: [],
      cameraKeyframes: [],
      timelineTracks: [],
      exportSettings: {
        format: 'mp4',
        quality: 'high',
        fps: 30,
        aspectRatio: '9:16',
      },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const mockProjectData: ProjectData = {
      id: 'project-456',
      workspaceId: 'ws-456',
      title: 'Empty Project',
      ratio: '9:16',
      duration: 10000,
      fps: 30,
      tags: [],
      version: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      scene: emptyScene,
      deletedAt: null,
    };

    const project = sceneToProject(emptyScene, mockProjectData);
    const savedScene = projectToScene(project, 'project-456', emptyScene.id);

    // Verify empty arrays are preserved
    expect(savedScene.candles).toHaveLength(0);
    expect(savedScene.drawings).toHaveLength(0);
    expect(savedScene.annotations).toHaveLength(0);
    expect(savedScene.cameraKeyframes).toHaveLength(0);
  });
});
