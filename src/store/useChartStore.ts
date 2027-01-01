'use client';

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { Project, Track, OHLCCandle, Annotation, Drawing, CameraKeyframe, validateAndComputeOHLC } from '@/src/types/chart';
import { type SceneDocumentType } from '@chartflow/shared';
import { projectsService } from '@/src/services/projectsService';
import { projectToScene, sceneToProject } from '@/src/utils/sceneConversion';

interface ChartStoreState {
  currentProject: Project | null;
  projectVersion: number;
  projectId: string | null;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error' | 'conflict';
  saveError: string | null;
  lastSaveTime: number | null;
  pendingChanges: boolean;
  modificationCount: number; // Track number of modifications for detecting edits during save
  conflictData: { currentVersion: number; clientVersion: number } | null;
  history: Project[];
  historyIndex: number;
  selectedTrackId: string | null;
  selectedCandleIds: string[];
  selectedAnnotationIds: string[];
  selectedCandleId: string | null;
  isPlaying: boolean;
  currentTime: number;
  playbackSpeed: number;
  loopEnabled: boolean;
  activeTool: string;

  createProject: (name: string, settings: Partial<Project['settings']>) => void;
  loadProject: (project: Project, projectId: string, version: number) => void;
  updateProjectSettings: (settings: Partial<Project['settings']>) => void;
  updateProjectName: (name: string) => void;
  createTrack: (type: Track['type'], name: string) => void;
  deleteTrack: (trackId: string) => void;
  updateTrack: (trackId: string, updates: Partial<Track>) => void;
  toggleTrackVisibility: (trackId: string) => void;
  toggleTrackLock: (trackId: string) => void;
  addCandles: (trackId: string, candles: Partial<OHLCCandle>[]) => void;
  updateCandle: (trackId: string, candleId: string, updates: Partial<OHLCCandle>) => void;
  deleteCandle: (trackId: string, candleId: string) => void;
  duplicateCandle: (trackId: string, candleId: string) => void;
  getCandlesForTrack: (trackId: string) => OHLCCandle[];
  addAnnotation: (trackId: string, annotation: Annotation) => void;
  updateAnnotation: (trackId: string, annotationId: string, updates: Partial<Annotation>) => void;
  deleteAnnotation: (trackId: string, annotationId: string) => void;
  addDrawing: (trackId: string, drawing: Drawing) => void;
  updateDrawing: (trackId: string, drawingId: string, updates: Partial<Drawing>) => void;
  deleteDrawing: (trackId: string, drawingId: string) => void;
  addCameraKeyframe: (trackId: string, keyframe: CameraKeyframe) => void;
  updateCameraKeyframe: (trackId: string, keyframeId: string, updates: Partial<CameraKeyframe>) => void;
  deleteCameraKeyframe: (trackId: string, keyframeId: string) => void;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setPlaybackTime: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleLoop: () => void;
  restart: () => void;
  selectTrack: (trackId: string | null) => void;
  selectCandles: (candleIds: string[]) => void;
  selectAnnotations: (annotationIds: string[]) => void;
  selectCandle: (candleId: string | null) => void;
  clearSelection: () => void;
  setActiveTool: (toolId: string) => void;
  undo: () => void;
  redo: () => void;
  saveToServer: () => Promise<void>;
  resolveConflict: (action: 'reload' | 'save-as-copy') => Promise<void>;
  clearSaveStatus: () => void;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => boolean;
}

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

function cloneProject(project: Project): Project {
  return JSON.parse(JSON.stringify(project));
}

// Helper to mark project as modified (for operations that should trigger autosave)
function markModified(state: Partial<ChartStoreState>): Partial<ChartStoreState> {
  const currentState = useChartStore.getState();
  return {
    ...state,
    pendingChanges: true,
    saveStatus: 'idle' as const,
    modificationCount: (currentState.modificationCount || 0) + 1,
  };
}

export const useChartStore = create<ChartStoreState>()(
  subscribeWithSelector((set, get) => ({
    currentProject: null,
    projectVersion: 0,
    projectId: null,
    saveStatus: 'idle',
    saveError: null,
    lastSaveTime: null,
    pendingChanges: false,
    modificationCount: 0,
    conflictData: null,
    history: [],
    historyIndex: -1,
    selectedTrackId: null,
    selectedCandleIds: [],
    selectedAnnotationIds: [],
    selectedCandleId: null,
    isPlaying: false,
    currentTime: 0,
    playbackSpeed: 1,
    loopEnabled: false,
    activeTool: 'Select/Move',

    createProject: (name: string, settings = {}) => {
      const project = createEmptyProject(name, settings);
      set((state) => ({
        currentProject: project,
        projectId: project.id,
        projectVersion: 0,
        history: [cloneProject(project)],
        historyIndex: 0,
        pendingChanges: false,
        saveStatus: 'saved',
      }));
      get().saveToLocalStorage();
    },

    loadProject: (project: Project, projectId: string, version: number) => {
      set((state) => ({
        currentProject: cloneProject(project),
        projectId,
        projectVersion: version,
        history: [cloneProject(project)],
        historyIndex: 0,
        pendingChanges: false,
        saveStatus: 'saved',
        saveError: null,
        conflictData: null,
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
          selectedTrackId: state.selectedTrackId === trackId ? null : state.selectedTrackId,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

    duplicateCandle: (trackId: string, candleId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        const updated = {
          ...state.currentProject,
          tracks: state.currentProject.tracks.map((t) => {
            if (t.id === trackId && t.type === 'candles' && t.candles) {
              const candleToClone = t.candles.find((c) => c.id === candleId);
              if (candleToClone) {
                const clonedCandle = {
                  ...candleToClone,
                  id: `candle-${Date.now()}`,
                  start: candleToClone.start + candleToClone.duration,
                };
                return { ...t, candles: [...t.candles, clonedCandle] };
              }
            }
            return t;
          }),
          updatedAt: Date.now(),
        };
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push(cloneProject(updated));
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

    getCandlesForTrack: (trackId: string) => {
      const track = get().currentProject?.tracks.find((t) => t.id === trackId);
      return track?.type === 'candles' && track.candles ? track.candles : [];
    },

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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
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
        return markModified({
          currentProject: updated,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
      });
      get().saveToLocalStorage();
    },

    play: () => set({ isPlaying: true }),
    pause: () => set({ isPlaying: false }),

    seek: (time: number) => {
      const project = get().currentProject;
      if (!project) return;
      const durationSeconds = project.settings.duration / 1000;
      const clamped = Math.max(0, Math.min(time, durationSeconds));
      set({ currentTime: clamped });
    },

    setPlaybackTime: (time: number) => {
      get().seek(time);
    },

    setPlaybackSpeed: (speed: number) => {
      set({ playbackSpeed: speed });
    },

    toggleLoop: () => {
      set((state) => ({ loopEnabled: !state.loopEnabled }));
    },

    restart: () => {
      set({ currentTime: 0, isPlaying: false });
    },

    selectTrack: (trackId: string | null) => {
      set({ selectedTrackId: trackId });
    },

    selectCandles: (candleIds: string[]) => {
      set({ selectedCandleIds: candleIds });
    },

    selectAnnotations: (annotationIds: string[]) => {
      set({ selectedAnnotationIds: annotationIds });
    },

    selectCandle: (candleId: string | null) => {
      set({ selectedCandleId: candleId });
    },

    clearSelection: () => {
      set({ selectedCandleId: null, selectedCandleIds: [], selectedAnnotationIds: [] });
    },

    setActiveTool: (toolId: string) => {
      set({ activeTool: toolId });
    },

    undo: () => {
      set((state) => {
        if (state.historyIndex > 0) {
          return markModified({
            currentProject: cloneProject(state.history[state.historyIndex - 1]),
            historyIndex: state.historyIndex - 1,
          });
        }
        return state;
      });
      get().saveToLocalStorage();
    },

    redo: () => {
      set((state) => {
        if (state.historyIndex < state.history.length - 1) {
          return markModified({
            currentProject: cloneProject(state.history[state.historyIndex + 1]),
            historyIndex: state.historyIndex + 1,
          });
        }
        return state;
      });
      get().saveToLocalStorage();
    },

    saveToServer: async () => {
      const state = get();
      if (!state.currentProject || !state.projectId) return;

      // Capture the modification count when we start saving
      const saveStartedAtCount = state.modificationCount;

      set({ saveStatus: 'saving' });

      try {
        const scene = projectToScene(state.currentProject, state.projectId);
        const result = await projectsService.saveScene(state.projectId, scene, state.projectVersion);
        
        // Check if any edits were made during the save (modificationCount increased)
        const currentState = get();
        const wasModifiedDuringSave = currentState.modificationCount > saveStartedAtCount;

        set({
          saveStatus: 'saved',
          projectVersion: result.version,
          pendingChanges: wasModifiedDuringSave,
          lastSaveTime: Date.now(),
          saveError: null,
        });
      } catch (error) {
        const err = error instanceof Error ? error : new Error('Unknown error');
        
        if (err.message.includes('409') || err.message.includes('VERSION_CONFLICT')) {
          set({
            saveStatus: 'conflict',
            saveError: 'Scene has been modified by another client',
            conflictData: { currentVersion: state.projectVersion + 1, clientVersion: state.projectVersion },
          });
        } else {
          set({
            saveStatus: 'error',
            saveError: err.message,
          });
        }
      }
    },

    resolveConflict: async (action: 'reload' | 'save-as-copy') => {
      const state = get();
      if (!state.projectId) return;

      if (action === 'reload') {
        try {
          const updated = await projectsService.getProject(state.projectId);
          const project = sceneToProject(updated.scene, updated);
          get().loadProject(project, updated.id, updated.version);
          set({ saveStatus: 'saved' });
        } catch (error) {
          set({
            saveStatus: 'error',
            saveError: error instanceof Error ? error.message : 'Failed to reload',
          });
        }
      } else if (action === 'save-as-copy') {
        try {
          const copy = await projectsService.duplicateProject(state.projectId);
          const project = sceneToProject(copy.scene, copy);
          get().loadProject(project, copy.id, copy.version);
          localStorage.setItem('lastProjectId', copy.id);
          set({ projectId: copy.id, saveStatus: 'saved' });
        } catch (error) {
          set({
            saveStatus: 'error',
            saveError: error instanceof Error ? error.message : 'Failed to save as copy',
          });
        }
      }
    },

    clearSaveStatus: () => {
      set({ saveStatus: 'idle', saveError: null, conflictData: null });
    },

    saveToLocalStorage: () => {
      const state = get();
      if (state.currentProject) {
        try {
          localStorage.setItem('chartflow_project', JSON.stringify(state.currentProject));
          localStorage.setItem('chartflow_history', JSON.stringify(state.history));
          localStorage.setItem('chartflow_historyIndex', JSON.stringify(state.historyIndex));
          localStorage.setItem('chartflow_projectVersion', JSON.stringify(state.projectVersion));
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
        const versionData = localStorage.getItem('chartflow_projectVersion');

        if (projectData && historyData && historyIndexData) {
          const project = JSON.parse(projectData);
          const history = JSON.parse(historyData);
          const historyIndex = JSON.parse(historyIndexData);
          const projectVersion = versionData ? JSON.parse(versionData) : 0;

          set({
            currentProject: project,
            history,
            historyIndex,
            projectVersion,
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
