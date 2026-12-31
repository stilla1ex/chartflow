import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useChartStore } from '@/src/store/useChartStore';
import { projectsService } from '@/src/services/projectsService';
import { type SceneDocumentType } from '@chartflow/shared';

// Mock projectsService
vi.mock('@/src/services/projectsService');

describe('useChartStore', () => {
  beforeEach(() => {
    useChartStore.getState().createProject('Test', {});
    vi.clearAllMocks();
  });

  describe('Saving', () => {
    it('should mark project as saving during save', async () => {
      vi.mocked(projectsService.saveScene).mockResolvedValueOnce({
        project: {
          id: 'test-1',
          title: 'Test',
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
          version: 2,
          workspaceId: 'ws-1',
          ratio: '9:16',
          duration: 12000,
          fps: 30,
          tags: [],
          deletedAt: null,
          scene: {} as SceneDocumentType,
        },
        version: 2,
      });

      useChartStore.getState().projectId = 'test-1';
      useChartStore.getState().projectVersion = 1;

      const savePromise = useChartStore.getState().saveToServer();

      let state = useChartStore.getState();
      expect(state.saveStatus).toBe('saving');

      await savePromise;

      state = useChartStore.getState();
      expect(state.saveStatus).toBe('saved');
      expect(state.projectVersion).toBe(2);
    });

    it('should handle save errors', async () => {
      const error = new Error('Network error');
      vi.mocked(projectsService.saveScene).mockRejectedValueOnce(error);

      useChartStore.getState().projectId = 'test-1';
      useChartStore.getState().projectVersion = 1;

      await useChartStore.getState().saveToServer();

      const state = useChartStore.getState();
      expect(state.saveStatus).toBe('error');
      expect(state.saveError).toBe('Network error');
    });

    it('should mark pending changes after mutations', () => {
      let state = useChartStore.getState();
      expect(state.pendingChanges).toBe(false);

      useChartStore.getState().updateProjectName('Updated');

      state = useChartStore.getState();
      expect(state.pendingChanges).toBe(true);
      expect(state.saveStatus).toBe('idle');
    });
  });

  describe('Version Conflict', () => {
    beforeEach(() => {
      const project = useChartStore.getState().currentProject;
      if (project) {
        useChartStore.getState().loadProject(project, 'test-1', 1);
      }
    });

    it('should detect version conflict on save', async () => {
      const conflictError = new Error('VERSION_CONFLICT: Scene has been modified by another client');
      vi.mocked(projectsService.saveScene).mockRejectedValueOnce(conflictError);

      useChartStore.getState().projectId = 'test-1';
      useChartStore.getState().projectVersion = 1;

      await useChartStore.getState().saveToServer();

      const state = useChartStore.getState();
      expect(state.saveStatus).toBe('conflict');
      expect(state.saveError).toContain('modified');
    });

    it('should reload project on conflict resolution', async () => {
      useChartStore.setState({ saveStatus: 'conflict', conflictData: { currentVersion: 2, clientVersion: 1 } });

      const reloadedProject = {
        id: 'test-1',
        title: 'Reloaded',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        version: 2,
        workspaceId: 'ws-1',
        ratio: '9:16',
        duration: 12000,
        fps: 30,
        tags: [],
        deletedAt: null,
        scene: {
          schemaVersion: 1,
          id: 'scene-1',
          projectId: 'test-1',
          canvas: { width: 1080, height: 1920, aspectRatio: '9:16' as const },
          fps: 30,
          duration: 12000,
          candles: [],
          drawings: [],
          annotations: [],
          cameraKeyframes: [],
          timelineTracks: [],
          exportSettings: { format: 'mp4' as const, quality: 'high' as const, fps: 30, aspectRatio: '9:16' as const },
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        } as SceneDocumentType,
      };

      vi.mocked(projectsService.getProject).mockResolvedValueOnce(reloadedProject);

      await useChartStore.getState().resolveConflict('reload');

      const state = useChartStore.getState();
      expect(state.currentProject?.name).toBe('Reloaded');
      expect(state.projectVersion).toBe(2);
      expect(state.saveStatus).toBe('saved');
    });

    it('should save as copy on conflict resolution', async () => {
      useChartStore.setState({ 
        saveStatus: 'conflict', 
        conflictData: { currentVersion: 2, clientVersion: 1 },
        projectId: 'test-1'
      });

      const copiedProject = {
        id: 'test-1-copy',
        title: 'Test (Copy)',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
        version: 0,
        workspaceId: 'ws-1',
        ratio: '9:16',
        duration: 12000,
        fps: 30,
        tags: [],
        deletedAt: null,
        scene: {
          schemaVersion: 1,
          id: 'scene-1-copy',
          projectId: 'test-1-copy',
          canvas: { width: 1080, height: 1920, aspectRatio: '9:16' as const },
          fps: 30,
          duration: 12000,
          candles: [],
          drawings: [],
          annotations: [],
          cameraKeyframes: [],
          timelineTracks: [],
          exportSettings: { format: 'mp4' as const, quality: 'high' as const, fps: 30, aspectRatio: '9:16' as const },
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        } as SceneDocumentType,
      };

      vi.mocked(projectsService.duplicateProject).mockResolvedValueOnce(copiedProject);

      await useChartStore.getState().resolveConflict('save-as-copy');

      const state = useChartStore.getState();
      expect(state.projectId).toBe('test-1-copy');
      expect(state.projectVersion).toBe(0);
      expect(state.saveStatus).toBe('saved');
    });
  });
});
