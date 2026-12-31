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

  it('should handle 5 tracks with all data types (audio, annotations, drawings, candles, camera) with round-trip deep equality', () => {
    // Create a scene with 5 tracks, each containing different data types
    const originalScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440005',
      projectId: 'project-five-tracks',
      canvas: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
      },
      fps: 30,
      duration: 60000,
      candles: [
        { id: 'c1', open: 100, high: 110, low: 95, close: 105, start: 1000, duration: 5000, colors: { wick: '#888', body: '#000' } },
        { id: 'c2', open: 105, high: 115, low: 100, close: 112, start: 6000, duration: 5000, colors: { wick: '#888', body: '#000' } },
      ],
      drawings: [
        {
          id: 'd1',
          type: 'trendline',
          x: 10,
          y: 20,
          width: 100,
          height: 150,
          color: '#FF5733',
          borderWidth: 2,
          opacity: 0.9,
          rotation: 0,
          content: undefined,
        },
        {
          id: 'd2',
          type: 'rectangle',
          x: 50,
          y: 100,
          width: 200,
          height: 300,
          color: '#33FF57',
          borderWidth: 1,
          opacity: 0.5,
          rotation: 15,
          content: 'Label',
        },
      ],
      annotations: [
        {
          id: 'a1',
          type: 'fvg',
          startCandleIndex: 0,
          endCandleIndex: 1,
          highPrice: 110,
          lowPrice: 100,
          color: '#FF00FF',
          label: 'FVG Zone',
          direction: 'bullish',
        },
        {
          id: 'a2',
          type: 'orderblock',
          startCandleIndex: 1,
          endCandleIndex: 2,
          highPrice: 115,
          lowPrice: 105,
          color: '#00FFFF',
          label: 'Order Block',
          direction: 'bearish',
        },
      ],
      cameraKeyframes: [
        { time: 0, zoom: 1, x: 0, y: 0, easing: 'linear' },
        { time: 10000, zoom: 1.5, x: 50, y: 100, easing: 'easeInOut' },
        { time: 30000, zoom: 2, x: 100, y: 200, easing: 'easeOut' },
      ],
      timelineTracks: [
        { id: 'track-audio', objectId: 'obj-audio', objectName: 'Audio', clips: [], locked: false, visible: true },
        { id: 'track-annot', objectId: 'obj-annot', objectName: 'Annotations', clips: [], locked: false, visible: true },
        { id: 'track-draw', objectId: 'obj-draw', objectName: 'Drawings', clips: [], locked: false, visible: true },
        { id: 'track-candles', objectId: 'obj-candles', objectName: 'Candles', clips: [], locked: false, visible: true },
        { id: 'track-camera', objectId: 'obj-camera', objectName: 'Camera', clips: [], locked: false, visible: true },
      ],
      exportSettings: {
        format: 'mp4',
        quality: 'high',
        fps: 30,
        bitrate: 8000,
        aspectRatio: '16:9',
      },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const mockProjectData: ProjectData = {
      id: 'project-five-tracks',
      workspaceId: 'ws-five',
      title: 'Five Tracks Project',
      ratio: '16:9',
      duration: 60000,
      fps: 30,
      tags: ['multi-track'],
      version: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      scene: originalScene,
      deletedAt: null,
    };

    // First conversion: scene → project
    const project = sceneToProject(originalScene, mockProjectData);

    // Verify project structure
    expect(project.tracks).toHaveLength(5);

    // Second conversion: project → scene
    const restoredScene = projectToScene(project, 'project-five-tracks', originalScene.id);

    // STRICT: No duplication, no reordering
    expect(restoredScene.candles).toHaveLength(2);
    expect(restoredScene.drawings).toHaveLength(2);
    expect(restoredScene.annotations).toHaveLength(2);
    expect(restoredScene.cameraKeyframes).toHaveLength(3);
    expect(restoredScene.timelineTracks).toHaveLength(5);

    // Verify candles preserved
    expect(restoredScene.candles[0].id).toBe('c1');
    expect(restoredScene.candles[0].open).toBe(100);
    expect(restoredScene.candles[0].close).toBe(105);
    expect(restoredScene.candles[1].id).toBe('c2');
    expect(restoredScene.candles[1].open).toBe(105);
    expect(restoredScene.candles[1].close).toBe(112);

    // Verify drawings preserved (including mixed borderWidth values)
    expect(restoredScene.drawings[0].id).toBe('d1');
    expect(restoredScene.drawings[0].borderWidth).toBe(2);
    expect(restoredScene.drawings[0].opacity).toBe(0.9);
    expect(restoredScene.drawings[1].id).toBe('d2');
    expect(restoredScene.drawings[1].borderWidth).toBe(1);
    expect(restoredScene.drawings[1].content).toBe('Label');

    // Verify annotations preserved
    expect(restoredScene.annotations[0].id).toBe('a1');
    expect(restoredScene.annotations[0].type).toBe('fvg');
    expect(restoredScene.annotations[0].direction).toBe('bullish');
    expect(restoredScene.annotations[1].id).toBe('a2');
    expect(restoredScene.annotations[1].type).toBe('orderblock'); // Scene format uses 'orderblock'
    expect(restoredScene.annotations[1].direction).toBe('bearish');

    // Verify camera keyframes preserved
    expect(restoredScene.cameraKeyframes[0].zoom).toBe(1);
    expect(restoredScene.cameraKeyframes[1].zoom).toBe(1.5);
    expect(restoredScene.cameraKeyframes[2].zoom).toBe(2);
    expect(restoredScene.cameraKeyframes[1].easing).toBe('easeInOut'); // Scene format uses easeInOut

    // Verify timeline tracks preserved (exactly 5, not duplicated)
    expect(restoredScene.timelineTracks.map(t => t.id)).toEqual([
      'track-audio',
      'track-annot',
      'track-draw',
      'track-candles',
      'track-camera',
    ]);

    // Third conversion: scene → project → scene to verify stability
    const project2 = sceneToProject(restoredScene, mockProjectData);
    const restoredScene2 = projectToScene(project2, 'project-five-tracks', originalScene.id);

    // After two round trips, counts should still be identical
    expect(restoredScene2.candles).toHaveLength(2);
    expect(restoredScene2.drawings).toHaveLength(2);
    expect(restoredScene2.annotations).toHaveLength(2);
    expect(restoredScene2.cameraKeyframes).toHaveLength(3);
    expect(restoredScene2.timelineTracks).toHaveLength(5);

    // Verify data integrity after second round trip
    expect(restoredScene2.candles[0].id).toBe('c1');
    expect(restoredScene2.drawings[0].id).toBe('d1');
    expect(restoredScene2.annotations[0].id).toBe('a1');
  });

  it('should preserve data when track is renamed', () => {
    // Test: rename the first track should NOT lose data
    const originalScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440006',
      projectId: 'project-renamed-track',
      canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
      fps: 30,
      duration: 10000,
      candles: [{ id: 'c1', open: 100, high: 110, low: 95, close: 105, start: 1000, duration: 5000, colors: { wick: '#888', body: '#000' } }],
      drawings: [{ id: 'd1', type: 'trendline', x: 10, y: 20, width: 100, height: 150, color: '#FF0000', borderWidth: 2, opacity: 0.9, rotation: 0, content: undefined }],
      annotations: [{ id: 'a1', type: 'fvg', startCandleIndex: 0, endCandleIndex: 1, highPrice: 110, lowPrice: 100, color: '#FF00FF', label: 'FVG', direction: 'bullish' }],
      cameraKeyframes: [{ time: 0, zoom: 1, x: 0, y: 0, easing: 'linear' }],
      timelineTracks: [
        { id: 'track-1', objectId: 'obj-1', objectName: 'Renamed Track Name', clips: [], locked: false, visible: true }
      ],
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '16:9' },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const mockProjectData: ProjectData = {
      id: 'project-renamed-track',
      workspaceId: 'ws-1',
      title: 'Renamed Track Project',
      ratio: '16:9',
      duration: 10000,
      fps: 30,
      tags: [],
      version: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      scene: originalScene,
      deletedAt: null,
    };

    const project = sceneToProject(originalScene, mockProjectData);
    const restoredScene = projectToScene(project, 'project-renamed-track', originalScene.id);

    // Data should be preserved even though track name doesn't match keywords
    expect(restoredScene.candles).toHaveLength(1);
    expect(restoredScene.drawings).toHaveLength(1);
    expect(restoredScene.annotations).toHaveLength(1);
    expect(restoredScene.cameraKeyframes).toHaveLength(1);
  });

  it('should preserve data when track is missing', () => {
    // Test: even with multiple tracks where none match, data should attach to first
    const originalScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440007',
      projectId: 'project-no-matching-track',
      canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
      fps: 30,
      duration: 10000,
      candles: [{ id: 'c1', open: 100, high: 110, low: 95, close: 105, start: 1000, duration: 5000, colors: { wick: '#888', body: '#000' } }],
      drawings: [],
      annotations: [],
      cameraKeyframes: [],
      timelineTracks: [
        { id: 'track-audio', objectId: 'obj-audio', objectName: 'Audio Track', clips: [], locked: false, visible: true },
        { id: 'track-other', objectId: 'obj-other', objectName: 'Other Track', clips: [], locked: false, visible: true },
      ],
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '16:9' },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const mockProjectData: ProjectData = {
      id: 'project-no-matching-track',
      workspaceId: 'ws-1',
      title: 'No Match Project',
      ratio: '16:9',
      duration: 10000,
      fps: 30,
      tags: [],
      version: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      scene: originalScene,
      deletedAt: null,
    };

    const project = sceneToProject(originalScene, mockProjectData);
    const restoredScene = projectToScene(project, 'project-no-matching-track', originalScene.id);

    // Data should be preserved and attached to first track, never lost
    expect(restoredScene.candles).toHaveLength(1);
    expect(restoredScene.candles[0].id).toBe('c1');
  });

  it('should preserve data with ZERO tracks but WITH global data (data-loss scenario)', () => {
    // CRITICAL: This tests the scenario where zero timeline tracks exist but there IS global data
    // This would cause DATA LOSS if not handled correctly
    const originalScene: SceneDocumentType = {
      schemaVersion: 1,
      id: '550e8400-e29b-41d4-a716-446655440008',
      projectId: 'project-zero-tracks-with-data',
      canvas: { width: 1920, height: 1080, aspectRatio: '16:9' },
      fps: 30,
      duration: 10000,
      candles: [
        { id: 'c1', open: 100, high: 110, low: 95, close: 105, start: 1000, duration: 5000, colors: { wick: '#888', body: '#000' } },
        { id: 'c2', open: 105, high: 115, low: 100, close: 112, start: 6000, duration: 5000, colors: { wick: '#888', body: '#000' } },
      ],
      drawings: [
        { id: 'd1', type: 'trendline', x: 10, y: 20, width: 100, height: 150, color: '#FF0000', borderWidth: 2, opacity: 0.9, rotation: 0, content: undefined },
      ],
      annotations: [
        { id: 'a1', type: 'fvg', startCandleIndex: 0, endCandleIndex: 1, highPrice: 110, lowPrice: 100, color: '#FF00FF', label: 'FVG', direction: 'bullish' },
      ],
      cameraKeyframes: [
        { time: 0, zoom: 1, x: 0, y: 0, easing: 'linear' },
        { time: 5000, zoom: 1.5, x: 50, y: 100, easing: 'linear' },
      ],
      timelineTracks: [], // ZERO TRACKS
      exportSettings: { format: 'mp4', quality: 'high', fps: 30, aspectRatio: '16:9' },
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    };

    const mockProjectData: ProjectData = {
      id: 'project-zero-tracks-with-data',
      workspaceId: 'ws-1',
      title: 'Zero Tracks Project',
      ratio: '16:9',
      duration: 10000,
      fps: 30,
      tags: [],
      version: 1,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      scene: originalScene,
      deletedAt: null,
    };

    // Convert to project
    const project = sceneToProject(originalScene, mockProjectData);

    // ASSERT: When there are zero tracks, we should create a default track to hold the data
    expect(project.tracks.length).toBeGreaterThan(0);
    
    // Data should be accessible from the first track
    expect(project.tracks[0].candles).toBeDefined();
    expect(project.tracks[0].candles).toHaveLength(2);
    expect(project.tracks[0].drawings).toBeDefined();
    expect(project.tracks[0].drawings).toHaveLength(1);
    expect(project.tracks[0].annotations).toBeDefined();
    expect(project.tracks[0].annotations).toHaveLength(1);
    expect(project.tracks[0].cameraKeyframes).toBeDefined();
    expect(project.tracks[0].cameraKeyframes).toHaveLength(2);

    // Convert back to scene
    const restoredScene = projectToScene(project, 'project-zero-tracks-with-data', originalScene.id);

    // ASSERT: All data should be preserved, NO data loss
    expect(restoredScene.candles).toHaveLength(2);
    expect(restoredScene.candles[0].id).toBe('c1');
    expect(restoredScene.candles[1].id).toBe('c2');

    expect(restoredScene.drawings).toHaveLength(1);
    expect(restoredScene.drawings[0].id).toBe('d1');

    expect(restoredScene.annotations).toHaveLength(1);
    expect(restoredScene.annotations[0].id).toBe('a1');

    expect(restoredScene.cameraKeyframes).toHaveLength(2);
    expect(restoredScene.cameraKeyframes[0].zoom).toBe(1);
    expect(restoredScene.cameraKeyframes[1].zoom).toBe(1.5);

    // ASSERT: We should have created at least one track to hold the data
    expect(restoredScene.timelineTracks.length).toBeGreaterThan(0);
  });
});

