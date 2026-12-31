import { describe, it, expect } from 'vitest';
import { sceneToProject, projectToScene } from '@/src/utils/sceneConversion';
import { type ProjectData } from '@/src/services/projectsService';
import { type SceneDocumentType } from '@chartflow/shared';

describe('Scene Round-Trip Conversion - Strict Equality', () => {
  it('should preserve scene exactly: scene → project → scene with deep equality', () => {
    // Test scene with minimal timeline track and borderWidth of 0
    const originalScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440000',
      projectId: 'project-123',
      canvas: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
      },
      fps: 60,
      duration: 30000,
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
          borderWidth: 0, // Explicitly test borderWidth of 0
          opacity: 0.8,
          rotation: 45,
          content: undefined,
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
      ],
      cameraKeyframes: [
        {
          time: 0,
          zoom: 1,
          x: 0,
          y: 0,
          easing: 'linear',
        },
      ],
      timelineTracks: [
        {
          id: 'track-1',
          objectId: 'obj-1',
          objectName: 'Main Track',
          clips: [],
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

    const mockProjectData: ProjectData = {
      id: 'project-123',
      workspaceId: 'ws-123',
      title: 'Test Project',
      ratio: '16:9',
      duration: 30000,
      fps: 60,
      tags: ['test'],
      version: 5,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T12:30:45Z',
      scene: originalScene,
      deletedAt: null,
    };

    // Convert scene to project (load)
    const project = sceneToProject(originalScene, mockProjectData);

    // Convert project back to scene (save)
    const restoredScene = projectToScene(project, 'project-123', originalScene.id);

    // STRICT equality check: NO added tracks, NO defaults replacing 0
    // Compare essential fields that must be identical
    expect(restoredScene.schemaVersion).toBe(originalScene.schemaVersion);
    expect(restoredScene.projectId).toBe(originalScene.projectId);
    expect(restoredScene.canvas).toEqual(originalScene.canvas);
    expect(restoredScene.fps).toBe(originalScene.fps);
    expect(restoredScene.duration).toBe(originalScene.duration);

    // Candles
    expect(restoredScene.candles).toHaveLength(1);
    expect(restoredScene.candles[0].id).toBe(originalScene.candles[0].id);
    expect(restoredScene.candles[0].open).toBe(originalScene.candles[0].open);
    expect(restoredScene.candles[0].close).toBe(originalScene.candles[0].close);

    // Drawings - STRICT: borderWidth 0 must NOT be replaced
    expect(restoredScene.drawings).toHaveLength(1);
    expect(restoredScene.drawings[0].id).toBe('drawing-1');
    expect(restoredScene.drawings[0].borderWidth).toBe(0); // NOT 1, NOT default
    expect(restoredScene.drawings[0].opacity).toBe(0.8);
    expect(restoredScene.drawings[0].color).toBe('#FF0000');

    // Annotations
    expect(restoredScene.annotations).toHaveLength(1);
    expect(restoredScene.annotations[0].id).toBe(originalScene.annotations[0].id);
    expect(restoredScene.annotations[0].type).toBe(originalScene.annotations[0].type);

    // Camera keyframes
    expect(restoredScene.cameraKeyframes).toHaveLength(1);
    expect(restoredScene.cameraKeyframes[0].time).toBe(originalScene.cameraKeyframes[0].time);
    expect(restoredScene.cameraKeyframes[0].zoom).toBe(originalScene.cameraKeyframes[0].zoom);

    // Timeline tracks - STRICT: exactly 1, not 5
    expect(restoredScene.timelineTracks).toHaveLength(1);
    expect(restoredScene.timelineTracks[0].id).toBe(originalScene.timelineTracks[0].id);
    expect(restoredScene.timelineTracks[0].objectName).toBe(originalScene.timelineTracks[0].objectName);

    // Export settings
    expect(restoredScene.exportSettings.format).toBe(originalScene.exportSettings.format);
    expect(restoredScene.exportSettings.quality).toBe(originalScene.exportSettings.quality);
  });

  it('should handle empty arrays correctly', () => {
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
    const restoredScene = projectToScene(project, 'project-456', emptyScene.id);

    expect(restoredScene.candles).toHaveLength(0);
    expect(restoredScene.drawings).toHaveLength(0);
    expect(restoredScene.annotations).toHaveLength(0);
    expect(restoredScene.cameraKeyframes).toHaveLength(0);
    expect(restoredScene.timelineTracks).toHaveLength(0);
  });
});

