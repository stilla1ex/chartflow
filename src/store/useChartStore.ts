'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Project, Track, OHLCCandle, Annotation, Drawing, CameraKeyframe, validateAndComputeOHLC } from '@/src/types/chart';

interface ChartStoreState {
  // Current project
  currentProject: Project | null;

  // Undo/Redo
  history: Project[];
  historyIndex: number;

  // UI state
  selectedTrackId: string | null;
  selectedCandleIds: string[];
  selectedAnnotationIds: string[];
  isPlaying: boolean;
  currentTime: number; // seconds
  activeTool: string; // Active tool in sidebar

  // Actions: Project Management
  createProject: (name: string, settings: Partial<Project['settings']>) => void;
  loadProject: (project: Project) => void;
  updateProjectSettings: (settings: Partial<Project['settings']>) => void;
  updateProjectName: (name: string) => void;

  // Actions: Track Management
  createTrack: (type: Track['type'], name: string) => void;
  deleteTrack: (trackId: string) => void;
  updateTrack: (trackId: string, updates: Partial<Track>) => void;
  toggleTrackVisibility: (trackId: string) => void;
  toggleTrackLock: (trackId: string) => void;

  // Actions: Candle Management
  addCandles: (trackId: string, candles: Partial<OHLCCandle>[]) => void;
  updateCandle: (trackId: string, candleId: string, updates: Partial<OHLCCandle>) => void;
  deleteCandle: (trackId: string, candleId: string) => void;
  getCandlesForTrack: (trackId: string) => OHLCCandle[];

  // Actions: Annotation Management
  addAnnotation: (trackId: string, annotation: Annotation) => void;
  updateAnnotation: (trackId: string, annotationId: string, updates: Partial<Annotation>) => void;
  deleteAnnotation: (trackId: string, annotationId: string) => void;

  // Actions: Drawing Management
  addDrawing: (trackId: string, drawing: Drawing) => void;
  updateDrawing: (trackId: string, drawingId: string, updates: Partial<Drawing>) => void;
  deleteDrawing: (trackId: string, drawingId: string) => void;

  // Actions: Camera Management
  addCameraKeyframe: (trackId: string, keyframe: CameraKeyframe) => void;
  updateCameraKeyframe: (trackId: string, keyframeId: string, updates: Partial<CameraKeyframe>) => void;
  deleteCameraKeyframe: (trackId: string, keyframeId: string) => void;

  // Actions: Playback
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setPlaybackTime: (time: number) => void;

  // Actions: Selection
  selectTrack: (trackId: string | null) => void;
  selectCandles: (candleIds: string[]) => void;
  selectAnnotations: (annotationIds: string[]) => void;
  setActiveTool: (toolId: string) => void;

  // Actions: Undo/Redo
  undo: () => void;
  redo: () => void;

  // Actions: Persistence
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
}

// Default project settings
const DEFAULT_SETTINGS = {
  width: 1080,
  height: 1920,
  aspectRatio: '9:16' as const,
  fps: 30,
  duration: 12,
  exportFormat: 'mp4' as const,
  exportQuality: 'high' as const,
  exportBitrate: 8000,
};

// Create empty project
function createEmptyProject(name: string, settings: Partial<Project['settings']> = {}): Project {
  const now = Date.now();
  return {
    id: `project-${Date.now()}`,
    name,
    createdAt: now,
    updatedAt: now,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    tracks: [],
  };
}

// Deep clone project for history
function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project));
}

export const useChartStore = create<ChartStoreState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    currentProject: null,
    history: [],
    historyIndex: -1,
    selectedTrackId: null,
    selectedCandleIds: [],
    selectedAnnotationIds: [],
    isPlaying: false,
    currentTime: 0,
    activeTool: 'Select/Move',

    // Project Management
    createProject: (name: string, settings = {}) => {
      const project = createEmptyProject(name, settings);
      set((state) => ({
        currentProject: project,
        history: [cloneProject(project)],
        historyIndex: 0,
      }));
      get().saveToLocalStorage();
    },

    loadProject: (project: Project) => {
      set((state) => ({
        currentProject: cloneProject(project),
        history: [cloneProject(project)],
        historyIndex: 0,
      }));
      get().saveToLocalStorage();
    },

    updateProjectSettings: (settings) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          settings: { ...state.currentProject.settings, ...settings },
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    updateProjectName: (name: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          name,
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    // Track Management
    createTrack: (type: Track['type'], name: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const newTrack: Track = {
          id: `track-${Date.now()}`,
          name,
          type,
          visible: true,
          locked: false,
          candles: type === 'candles' ? [] : undefined,
          annotations: type === 'annotations' ? [] : undefined,
          drawings: type === 'drawings' ? [] : undefined,
          cameraKeyframes: type === 'camera' ? [] : undefined,
        };
        const updated = {
          ...state.currentProject,
          tracks: [...state.currentProject.tracks, newTrack],
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    deleteTrack: (trackId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.filter((t) => t.id !== trackId),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
          selectedTrackId: state.selectedTrackId === trackId ? null : state.selectedTrackId,
        };
      });
      get().saveToLocalStorage();
    },

    updateTrack: (trackId: string, updates: Partial<Track>) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId ? { ...t, ...updates } : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    toggleTrackVisibility: (trackId: string) => {
      const track = get().currentProject?.tracks.find((t) => t.id === trackId);
      if (track) {
        get().updateTrack(trackId, { visible: !track.visible });
      }
    },

    toggleTrackLock: (trackId: string) => {
      const track = get().currentProject?.tracks.find((t) => t.id === trackId);
      if (track) {
        get().updateTrack(trackId, { locked: !track.locked });
      }
    },

    // Candle Management
    addCandles: (trackId: string, candlesInput: Partial<OHLCCandle>[]) => {
      set((state) => {
        if (!state.currentProject) return state;
        const candles = candlesInput.map(validateAndComputeOHLC);
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'candles'
              ? { ...t, candles: [...(t.candles || []), ...candles] }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    updateCandle: (trackId: string, candleId: string, updates: Partial<OHLCCandle>) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'candles' && t.candles
              ? {
                  ...t,
                  candles: t.candles.map((c) =>
                    c.id === candleId
                      ? validateAndComputeOHLC({ ...c, ...updates })
                      : c
                  ),
                }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    deleteCandle: (trackId: string, candleId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'candles' && t.candles
              ? { ...t, candles: t.candles.filter((c) => c.id !== candleId) }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    getCandlesForTrack: (trackId: string) => {
      const track = get().currentProject?.tracks.find((t) => t.id === trackId);
      return track?.type === 'candles' && track.candles ? track.candles : [];
    },

    // Annotation Management
    addAnnotation: (trackId: string, annotation: Annotation) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'annotations'
              ? { ...t, annotations: [...(t.annotations || []), annotation] }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    updateAnnotation: (trackId: string, annotationId: string, updates: Partial<Annotation>) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'annotations' && t.annotations
              ? {
                  ...t,
                  annotations: t.annotations.map((a) =>
                    a.id === annotationId ? { ...a, ...updates } : a
                  ),
                }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    deleteAnnotation: (trackId: string, annotationId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'annotations' && t.annotations
              ? { ...t, annotations: t.annotations.filter((a) => a.id !== annotationId) }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    // Drawing Management
    addDrawing: (trackId: string, drawing: Drawing) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'drawings'
              ? { ...t, drawings: [...(t.drawings || []), drawing] }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    updateDrawing: (trackId: string, drawingId: string, updates: Partial<Drawing>) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'drawings' && t.drawings
              ? {
                  ...t,
                  drawings: t.drawings.map((d) =>
                    d.id === drawingId ? { ...d, ...updates } : d
                  ),
                }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    deleteDrawing: (trackId: string, drawingId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'drawings' && t.drawings
              ? { ...t, drawings: t.drawings.filter((d) => d.id !== drawingId) }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    // Camera Management
    addCameraKeyframe: (trackId: string, keyframe: CameraKeyframe) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'camera'
              ? { ...t, cameraKeyframes: [...(t.cameraKeyframes || []), keyframe] }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    updateCameraKeyframe: (trackId: string, keyframeId: string, updates: Partial<CameraKeyframe>) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'camera' && t.cameraKeyframes
              ? {
                  ...t,
                  cameraKeyframes: t.cameraKeyframes.map((k) =>
                    k.id === keyframeId ? { ...k, ...updates } : k
                  ),
                }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    deleteCameraKeyframe: (trackId: string, keyframeId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) =>
            t.id === trackId && t.type === 'camera' && t.cameraKeyframes
              ? {
                  ...t,
                  cameraKeyframes: t.cameraKeyframes.filter((k) => k.id !== keyframeId),
                }
              : t
          ),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return {
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        };
      });
      get().saveToLocalStorage();
    },

    // Playback
    play: () => set({ isPlaying: true }),
    pause: () => set({ isPlaying: false }),

    seek: (time: number) => {
      const project = get().currentProject;
      if (!project) return;
      const clamped = Math.max(0, Math.min(time, project.settings.duration));
      set({ currentTime: clamped });
    },

    setPlaybackTime: (time: number) => {
      get().seek(time);
    },

    // Selection
    selectTrack: (trackId: string | null) => {
      set({ selectedTrackId: trackId });
    },

    selectCandles: (candleIds: string[]) => {
      set({ selectedCandleIds: candleIds });
    },

    selectAnnotations: (annotationIds: string[]) => {
      set({ selectedAnnotationIds: annotationIds });
    },

    setActiveTool: (toolId: string) => {
      set({ activeTool: toolId });
    },

    // Undo/Redo
    undo: () => {
      set((state) => {
        if (state.historyIndex > 0) {
          return {
            currentProject: cloneProject(state.history[state.historyIndex - 1]),
            historyIndex: state.historyIndex - 1,
          };
        }
        return state;
      });
      get().saveToLocalStorage();
    },

    redo: () => {
      set((state) => {
        if (state.historyIndex < state.history.length - 1) {
          return {
            currentProject: cloneProject(state.history[state.historyIndex + 1]),
            historyIndex: state.historyIndex + 1,
          };
        }
        return state;
      });
      get().saveToLocalStorage();
    },

    // Persistence
    saveToLocalStorage: () => {
      const state = get();
      if (state.currentProject) {
        try {
          localStorage.setItem('chartflow_project', JSON.stringify(state.currentProject));
          localStorage.setItem('chartflow_history', JSON.stringify(state.history));
          localStorage.setItem('chartflow_historyIndex', JSON.stringify(state.historyIndex));
        } catch (e) {
          console.error('Failed to save to localStorage:', e);
        }
      }
    },

    loadFromLocalStorage: () => {
      try {
        const projectData = localStorage.getItem('chartflow_project');
        const historyData = localStorage.getItem('chartflow_history');
        const historyIndexData = localStorage.getItem('chartflow_historyIndex');

        if (projectData && historyData && historyIndexData) {
          const project = JSON.parse(projectData);
          const history = JSON.parse(historyData);
          const historyIndex = JSON.parse(historyIndexData);

          set({
            currentProject: project,
            history,
            historyIndex,
          });
          return true;
        }
      } catch (e) {
        console.error('Failed to load from localStorage:', e);
      }
      return false;
    },
  }))
);
