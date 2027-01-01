import { type SceneDocumentType } from '@chartflow/shared';
import { type ProjectData } from '@/src/services/projectsService';
import { type Project } from '@/src/types/chart';

/**
 * Convert from API SceneDocumentType to store Project format.
 * Used when loading a project from the API.
 * 
 * Data distribution strategy:
 * Global data (candles, drawings, annotations, camera) is assigned to the FIRST track.
 * This guarantees no data loss even if no matching track exists.
 * 
 * Tracks are created as-is from timelineTracks, all data flows into the first track.
 * This ensures predictable, robust behavior independent of track naming.
 */
export function sceneToProject(scene: SceneDocumentType, projectData: ProjectData): Project {
  // If there are no timeline tracks but there IS global data, create a default track
  // This prevents data loss when a project has candles/drawings/annotations/camera but no tracks
  const timelineTracksToProcess = scene.timelineTracks.length === 0 && 
    (scene.candles.length > 0 || scene.drawings.length > 0 || scene.annotations.length > 0 || scene.cameraKeyframes.length > 0)
    ? [{ id: crypto.randomUUID(), objectId: crypto.randomUUID(), objectName: 'Main', clips: [], locked: false, visible: true }]
    : scene.timelineTracks;

  return {
    id: projectData.id,
    name: projectData.title,
    createdAt: new Date(projectData.createdAt).getTime(),
    updatedAt: new Date(projectData.updatedAt).getTime(),
    settings: {
      width: scene.canvas.width,
      height: scene.canvas.height,
      aspectRatio: scene.canvas.aspectRatio as '9:16' | '16:9' | '1:1' | '4:5',
      fps: scene.fps,
      duration: scene.duration,
      exportFormat: scene.exportSettings.format as 'mp4' | 'png' | 'gif',
      exportQuality: scene.exportSettings.quality as 'low' | 'medium' | 'high' | '4k',
      exportBitrate: scene.exportSettings.bitrate || 8000,
    },
    // Convert each scene timeline track
    tracks: timelineTracksToProcess.map((t, trackIndex) => {
      const track: any = {
        id: t.id,
        name: t.objectName,
        type: 'candles' as const,
        visible: t.visible,
        locked: t.locked,
      };

      // Attach ALL global data to the FIRST track only
      // This ensures no data is ever lost, regardless of track names or count
      if (trackIndex === 0) {
        // Attach candles
        if (scene.candles.length > 0) {
          track.candles = scene.candles.map(c => ({
            ...c,
            id: c.id,
            timestamp: c.start,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
            direction: c.close >= c.open ? 'bullish' as const : 'bearish' as const,
            bodySize: Math.abs(c.close - c.open),
            upperWick: c.high - Math.max(c.open, c.close),
            lowerWick: Math.min(c.open, c.close) - c.low,
            range: c.high - c.low,
            colors: c.colors,
            wickThickness: c.wickThickness,
            wickOpacity: c.wickOpacity,
            duration: c.duration,
          }));
        }

        // Attach drawings
        if (scene.drawings.length > 0) {
          track.drawings = scene.drawings.map(d => {
            const drawing = d as any; // Cast to allow all fields
            return {
              id: drawing.id,
              type: (drawing.type === 'hline' ? 'horizontal-line' : drawing.type === 'vline' ? 'vertical-line' : drawing.type === 'fib' ? 'fibonacci' : drawing.type) as 'trendline' | 'horizontal-line' | 'vertical-line' | 'rectangle' | 'arrow' | 'path' | 'text' | 'fibonacci' | 'circle' | 'wave',
              color: drawing.color,
              lineWidth: drawing.borderWidth,
              opacity: drawing.opacity,
              fill: undefined,
              text: drawing.content,
              fontSize: 12,
              // Chart position fields (preserved as-is)
              price: drawing.price,
              startPrice: drawing.startPrice,
              endPrice: drawing.endPrice,
              highPrice: drawing.highPrice,
              lowPrice: drawing.lowPrice,
              startTime: drawing.startTime,
              endTime: drawing.endTime,
              // Animation timing fields
              animationStartTime: drawing.animationStartTime,
              animationDuration: drawing.animationDuration,
              // Legacy canvas fields (kept for backward compatibility)
              points: drawing.x !== undefined && drawing.y !== undefined ? [
                { x: drawing.x, y: drawing.y },
                { x: drawing.x + (drawing.width || 0), y: drawing.y + (drawing.height || 0) },
              ] : undefined,
            };
          });
        }

        // Attach annotations
        if (scene.annotations.length > 0) {
          track.annotations = scene.annotations.map(a => ({
            id: a.id,
            type: (a.type === 'orderblock' ? 'order-block' : a.type === 'liquidity' ? 'liquidity-sweep' : a.type) as 'fvg' | 'order-block' | 'mss' | 'liquidity-sweep' | 'bos' | 'structure',
            candleIndices: [a.startCandleIndex, a.endCandleIndex] as [number, number],
            timeRange: [a.lowPrice, a.highPrice] as [number, number],
            color: a.color,
            opacity: 0.3,
            lineWidth: 1,
            label: a.label || '',
            direction: a.direction as 'bullish' | 'bearish' | undefined,
          }));
        }

        // Attach camera keyframes
        if (scene.cameraKeyframes.length > 0) {
          track.cameraKeyframes = scene.cameraKeyframes.map(k => ({
            id: k.time !== undefined ? `keyframe-${k.time}` : crypto.randomUUID(),
            time: (k.time || 0) / 1000,
            x: k.x,
            y: k.y,
            zoom: k.zoom,
            easing: (k.easing === 'easeIn' ? 'ease-in' : k.easing === 'easeOut' ? 'ease-out' : k.easing === 'easeInOut' ? 'ease-in-out' : 'linear') as 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | { type: 'cubic-bezier'; x1: number; y1: number; x2: number; y2: number },
          }));
        }
      }

      return track;
    }),
  };
}

/**
 * Build a SceneDocumentType from a store Project for saving.
 * Used when saving a project to the API.
 */
export function projectToScene(project: Project, projectId: string, sceneId: string = ''): SceneDocumentType {
  return {
    schemaVersion: 1,
    id: sceneId || crypto.randomUUID(),
    projectId,
    canvas: {
      width: project.settings.width,
      height: project.settings.height,
      aspectRatio: project.settings.aspectRatio,
    },
    fps: project.settings.fps,
    duration: project.settings.duration,
    candles: project.tracks
      .flatMap((t) => (t.candles ? t.candles : []))
      .map((c) => {
        const saved = c as typeof c & { duration?: number; colors?: { wick: string; body: string }; wickThickness?: number; wickOpacity?: number };
        return {
          id: c.id,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
          start: c.timestamp ?? 0,
          duration: saved.duration ?? 600,
          colors: saved.colors ?? { wick: '#E0E0E0', body: '#1A1A1A' },
          wickThickness: saved.wickThickness,
          wickOpacity: saved.wickOpacity,
        };
      }),
    drawings: project.tracks
      .flatMap((t) => (t.drawings ? t.drawings : []))
      .filter(d => d)
      .map((d) => {
        // Convert from project format back to scene format
        let sceneType: 'trendline' | 'hline' | 'vline' | 'rectangle' | 'arrow' | 'circle' | 'path' | 'text' | 'fib' | 'wave';
        if (d.type === 'horizontal-line') {
          sceneType = 'hline';
        } else if (d.type === 'vertical-line') {
          sceneType = 'vline';
        } else if (d.type === 'fibonacci') {
          sceneType = 'fib';
        } else {
          sceneType = d.type as any;
        }
        
        // Save chart position fields (not canvas pixels)
        const result: any = {
          id: d.id,
          type: sceneType,
          color: d.color || '#000000',
          borderWidth: d.lineWidth !== undefined ? d.lineWidth : 1,
          opacity: d.opacity !== undefined ? d.opacity : 1,
          content: d.text,
          // Chart position fields (source of truth)
          price: d.price,
          startPrice: d.startPrice,
          endPrice: d.endPrice,
          highPrice: d.highPrice,
          lowPrice: d.lowPrice,
          startTime: d.startTime,
          endTime: d.endTime,
          // Animation timing fields
          animationStartTime: d.animationStartTime,
          animationDuration: d.animationDuration,
        };
        
        // Remove undefined fields to keep JSON clean
        Object.keys(result).forEach(key => result[key] === undefined && delete result[key]);
        
        return result;
      }),
    annotations: project.tracks
      .flatMap((t) => (t.annotations ? t.annotations : []))
      .filter(a => a)
      .map((a) => {
        // Convert from project format back to scene format
        let sceneType: 'fvg' | 'orderblock' | 'liquidity' | 'bos' | 'mss' | 'structure';
        if (a.type === 'order-block') {
          sceneType = 'orderblock';
        } else if (a.type === 'liquidity-sweep') {
          sceneType = 'liquidity';
        } else {
          sceneType = a.type as any;
        }
        
        return {
          id: a.id,
          type: sceneType,
          startCandleIndex: a.candleIndices?.[0] ?? 0,
          endCandleIndex: a.candleIndices?.[1] ?? 0,
          highPrice: a.timeRange?.[1] ? Math.max(a.timeRange[0], a.timeRange[1]) : 100,
          lowPrice: a.timeRange?.[0] ? Math.min(a.timeRange[0], a.timeRange[1]) : 50,
          color: a.color || '#000000',
          label: a.label,
          direction: a.direction as 'bullish' | 'bearish' | undefined,
        };
      }),
    cameraKeyframes: project.tracks
      .flatMap((t) => (t.cameraKeyframes ? t.cameraKeyframes : []))
      .filter(k => k)
      .map((k) => ({
        time: (k.time || 0) * 1000, // Convert seconds to milliseconds
        zoom: k.zoom || 1,
        x: k.x || 0,
        y: k.y || 0,
        easing: (k.easing === 'ease-in' ? 'easeIn' : k.easing === 'ease-out' ? 'easeOut' : k.easing === 'ease-in-out' ? 'easeInOut' : 'linear') as 'linear' | 'easeIn' | 'easeOut' | 'easeInOut',
      })),
    timelineTracks: project.tracks.map((t) => ({
      id: t.id,
      objectId: t.id,
      objectName: t.name,
      clips: [],
      locked: t.locked,
      visible: t.visible,
    })),
    exportSettings: {
      format: project.settings.exportFormat as 'mp4' | 'gif' | 'png' | 'png-sequence',
      quality: project.settings.exportQuality as 'low' | 'medium' | 'high' | '4k',
      fps: project.settings.fps,
      aspectRatio: project.settings.aspectRatio,
      bitrate: project.settings.exportBitrate,
    },
    createdAt: new Date(project.createdAt).toISOString(),
    updatedAt: new Date(project.updatedAt).toISOString(),
  };
}
