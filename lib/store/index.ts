import { create } from 'zustand';
import {
  EditorState,
  Project,
  Candle,
  DrawingObject,
  OHLC,
  ChartSettings,
  ExportSettings,
  Timeline,
  UndoRedoState,
} from '../types';
import { generateId } from '../utils/id';
import {
  saveProjectsToStorage,
  loadProjectsFromStorage,
  saveProjectToStorage,
  deleteProjectFromStorage,
} from '../storage/localStorage';

const DEFAULT_CHART_SETTINGS: ChartSettings = {
  title: 'Chart',
  symbol: 'EUR/USD',
  timeframe: '5M',
  minPrice: 1.0700,
  maxPrice: 1.1000,
  candleWidth: 40,
  gridColor: '#2a2a3a',
  backgroundColor: '#0a0e27',
};

const DEFAULT_CANVAS_SETTINGS = {
  width: 1920,
  height: 1080,
  aspectRatio: '16:9' as const,
};

const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  format: 'mp4',
  quality: 'high',
  fps: 30,
  bitrate: 5000,
  duration: 10,
  aspectRatio: '16:9',
};

const DEFAULT_TIMELINE: Timeline = {
  duration: 10000, // 10 seconds in ms
  tracks: [],
  playbackPosition: 0,
  fps: 30,
};

function createDefaultProject(name: string): Project {
  return {
    id: generateId(),
    name,
    createdAt: new Date(),
    updatedAt: new Date(),
    chart: DEFAULT_CHART_SETTINGS,
    canvas: DEFAULT_CANVAS_SETTINGS,
    candles: [],
    drawings: [],
    annotations: [],
    timeline: DEFAULT_TIMELINE,
    exportSettings: DEFAULT_EXPORT_SETTINGS,
  };
}

export const useEditorStore = create<EditorState>((set, get) => {
  // Don't load on server - only on client
  const initialProjects: Project[] = [];

  // Undo/Redo state per project
  const undoRedoStates: Map<string, UndoRedoState> = new Map();

  // Helper to initialize undo/redo for a project
  const initializeUndoRedo = (projectId: string, project: Project) => {
    undoRedoStates.set(projectId, {
      history: [JSON.parse(JSON.stringify(project))],
      historyIndex: 0,
    });
  };

  // Helper to save state to undo history
  const saveToHistory = (project: Project) => {
    const state = undoRedoStates.get(project.id);
    if (!state) return;

    // Remove any redo history if we're not at the end
    state.history = state.history.slice(0, state.historyIndex + 1);

    // Add new state (limit to 50 items)
    state.history.push(JSON.parse(JSON.stringify(project)));
    if (state.history.length > 50) {
      state.history.shift();
    } else {
      state.historyIndex++;
    }
  };

  return {
    projects: initialProjects,
    currentProject: null,
    selectedObjectId: null,
    isPlaying: false,
    playbackSpeed: 1,

    createProject: (name: string) => {
      const newProject = createDefaultProject(name);
      initializeUndoRedo(newProject.id, newProject);
      set((state) => {
        const updatedProjects = [...state.projects, newProject];
        if (typeof window !== 'undefined') {
          saveProjectsToStorage(updatedProjects);
        }
        return {
          projects: updatedProjects,
          currentProject: newProject,
        };
      });
      return newProject;
    },

    loadProject: (projectId: string) => {
      set((state) => {
        const project = state.projects.find((p) => p.id === projectId) || null;
        if (project && !undoRedoStates.has(projectId)) {
          initializeUndoRedo(projectId, project);
        }
        return {
          currentProject: project,
        };
      });
    },

    saveProject: () => {
      set((state) => {
        if (!state.currentProject) return state;
        const updatedProject = {
          ...state.currentProject,
          updatedAt: new Date(),
        };
        const updatedProjects = state.projects.map((p) =>
          p.id === updatedProject.id ? updatedProject : p
        );
        saveToHistory(updatedProject);
        if (typeof window !== 'undefined') {
          saveProjectsToStorage(updatedProjects);
        }
        return {
          projects: updatedProjects,
          currentProject: updatedProject,
        };
      });
    },

    deleteProject: (projectId: string) => {
      set((state) => {
        undoRedoStates.delete(projectId);
        const updatedProjects = state.projects.filter(
          (p) => p.id !== projectId
        );
        if (typeof window !== 'undefined') {
          deleteProjectFromStorage(projectId);
        }
        return {
          projects: updatedProjects,
          currentProject:
            state.currentProject?.id === projectId ? null : state.currentProject,
        };
      });
    },

    addCandle: (ohlc: OHLC) => {
      set((state) => {
        if (!state.currentProject) return state;

        const candleId = generateId();
        const isBullish = ohlc.close >= ohlc.open;
        const newCandle: Candle = {
          id: candleId,
          ohlc,
          timeIndex: state.currentProject.candles.length,
          position: { x: 0, y: 0 },
          bodyWidth: state.currentProject.chart.candleWidth,
          color: isBullish ? 'bullish' : 'bearish',
          wickColor: '#999999',
          animations: [],
        };

        return {
          currentProject: {
            ...state.currentProject,
            candles: [...state.currentProject.candles, newCandle],
            updatedAt: new Date(),
          },
        };
      });
    },

    updateCandle: (candleId: string, updates: Partial<Candle>) => {
      set((state) => {
        if (!state.currentProject) return state;
        
        let updatesToApply = updates;
        if (updates.ohlc) {
          const isBullish = updates.ohlc.close >= updates.ohlc.open;
          updatesToApply = {
            ...updates,
            color: isBullish ? 'bullish' : 'bearish',
          };
        }

        return {
          currentProject: {
            ...state.currentProject,
            candles: state.currentProject.candles.map((c) =>
              c.id === candleId ? { ...c, ...updatesToApply } : c
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    deleteCandle: (candleId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            candles: state.currentProject.candles.filter(
              (c) => c.id !== candleId
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    addDrawing: (drawing: DrawingObject) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            drawings: [...state.currentProject.drawings, drawing],
            updatedAt: new Date(),
          },
        };
      });
    },

    updateDrawing: (drawingId: string, updates: Partial<DrawingObject>) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            drawings: state.currentProject.drawings.map((d) =>
              d.id === drawingId ? { ...d, ...updates } : d
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    deleteDrawing: (drawingId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            drawings: state.currentProject.drawings.filter(
              (d) => d.id !== drawingId
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    addAnnotation: (annotation: any) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            annotations: [...state.currentProject.annotations, annotation],
            updatedAt: new Date(),
          },
        };
      });
    },

    updateAnnotation: (annotationId: string, updates: Partial<any>) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            annotations: state.currentProject.annotations.map((a) =>
              a.id === annotationId ? { ...a, ...updates } : a
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    deleteAnnotation: (annotationId: string) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            annotations: state.currentProject.annotations.filter(
              (a) => a.id !== annotationId
            ),
            updatedAt: new Date(),
          },
        };
      });
    },

    undo: () => {
      set((state) => {
        if (!state.currentProject) return state;
        
        const projectState = undoRedoStates.get(state.currentProject.id);
        if (!projectState || projectState.historyIndex <= 0) return state;

        projectState.historyIndex--;
        const previousProject = JSON.parse(
          JSON.stringify(projectState.history[projectState.historyIndex])
        );

        const updatedProjects = state.projects.map((p) =>
          p.id === previousProject.id ? previousProject : p
        );
        if (typeof window !== 'undefined') {
          saveProjectsToStorage(updatedProjects);
        }

        return {
          projects: updatedProjects,
          currentProject: previousProject,
        };
      });
    },

    redo: () => {
      set((state) => {
        if (!state.currentProject) return state;

        const projectState = undoRedoStates.get(state.currentProject.id);
        if (!projectState || projectState.historyIndex >= projectState.history.length - 1) return state;

        projectState.historyIndex++;
        const nextProject = JSON.parse(
          JSON.stringify(projectState.history[projectState.historyIndex])
        );

        const updatedProjects = state.projects.map((p) =>
          p.id === nextProject.id ? nextProject : p
        );
        if (typeof window !== 'undefined') {
          saveProjectsToStorage(updatedProjects);
        }

        return {
          projects: updatedProjects,
          currentProject: nextProject,
        };
      });
    },

    selectObject: (objectId: string | null) => {
      set({ selectedObjectId: objectId });
    },

    updateTimeline: (timeline: Timeline) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            timeline,
            updatedAt: new Date(),
          },
        };
      });
    },

    play: () => {
      set({ isPlaying: true });
    },

    pause: () => {
      set({ isPlaying: false });
    },

    setPlaybackSpeed: (speed: number) => {
      set({ playbackSpeed: Math.max(0.5, Math.min(2, speed)) });
    },

    updateChartSettings: (settings: Partial<ChartSettings>) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            chart: { ...state.currentProject.chart, ...settings },
            updatedAt: new Date(),
          },
        };
      });
    },

    updateExportSettings: (settings: Partial<ExportSettings>) => {
      set((state) => {
        if (!state.currentProject) return state;
        return {
          currentProject: {
            ...state.currentProject,
            exportSettings: {
              ...state.currentProject.exportSettings,
              ...settings,
            },
            updatedAt: new Date(),
          },
        };
      });
    },
  };
});
