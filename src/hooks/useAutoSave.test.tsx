import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAutoSave } from './useAutoSave';
import { useChartStore } from '@/src/store/useChartStore';
import { projectsService } from '@/src/services/projectsService';

// Mock the projectsService
vi.mock('@/src/services/projectsService', () => ({
  projectsService: {
    saveScene: vi.fn(),
    getProject: vi.fn(),
    duplicateProject: vi.fn(),
  },
}));

describe('useAutoSave', () => {
  let mockSaveScene: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    // Reset store
    useChartStore.setState({
      currentProject: null,
      projectId: null,
      projectVersion: 0,
      pendingChanges: false,
      modificationCount: 0,
      saveStatus: 'idle',
      isPlaying: false,
      selectedCandleId: null,
      currentTime: 0,
      history: [],
      historyIndex: -1,
    });

    mockSaveScene = projectsService.saveScene as ReturnType<typeof vi.fn>;
    mockSaveScene.mockResolvedValue({ version: 2 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should save once after several quick edits', async () => {
    // Create a project
    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project-1',
        projectVersion: 1,
      });
    });

    const { rerender } = renderHook(() => useAutoSave());

    // Make several quick edits
    act(() => {
      useChartStore.getState().updateProjectName('Edit 1');
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    act(() => {
      useChartStore.getState().updateProjectName('Edit 2');
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });

    act(() => {
      useChartStore.getState().updateProjectName('Edit 3');
    });

    // Wait for debounce period
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    // Should have called saveScene exactly once after all edits settled
    expect(mockSaveScene).toHaveBeenCalledTimes(1);
  });

  it('should not save on load', async () => {
    // Load a project (pendingChanges should be false)
    act(() => {
      const project = {
        id: 'test-project',
        name: 'Test',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        settings: {
          width: 1080,
          height: 1920,
          aspectRatio: '9:16' as const,
          fps: 30,
          duration: 12000,
          exportFormat: 'mp4' as const,
          exportQuality: 'high' as const,
          exportBitrate: 8000,
        },
        tracks: [],
      };
      useChartStore.getState().loadProject(project, 'test-project', 1);
    });

    renderHook(() => useAutoSave());

    // Fast forward
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Should not save (no pending changes)
    expect(mockSaveScene).not.toHaveBeenCalled();
  });

  it('should not save on play/pause/seek', async () => {
    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
        pendingChanges: false,
      });
    });

    renderHook(() => useAutoSave());

    // Play
    act(() => {
      useChartStore.getState().play();
    });
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Pause
    act(() => {
      useChartStore.getState().pause();
    });
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Seek
    act(() => {
      useChartStore.getState().seek(5);
    });
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Should not save (playback operations don't set pendingChanges)
    expect(mockSaveScene).not.toHaveBeenCalled();
  });

  it('should not save on selection change', async () => {
    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
        pendingChanges: false,
      });
    });

    renderHook(() => useAutoSave());

    // Select candle
    act(() => {
      useChartStore.getState().selectCandle('candle-1');
    });
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Clear selection
    act(() => {
      useChartStore.getState().clearSelection();
    });
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Should not save (selection doesn't set pendingChanges)
    expect(mockSaveScene).not.toHaveBeenCalled();
  });

  it('should save an edit made during a save', async () => {
    // Make save slow
    let resolveSave: (value: { version: number }) => void;
    const savePromise = new Promise<{ version: number}>((resolve) => {
      resolveSave = resolve;
    });
    mockSaveScene.mockReturnValueOnce(savePromise);

    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
      });
    });

    renderHook(() => useAutoSave());

    // First edit at t=0
    act(() => {
      useChartStore.getState().updateProjectName('First Edit');
    });

    // Trigger save (advance 2 seconds to t=2000)
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    // Save should be in progress
    expect(useChartStore.getState().saveStatus).toBe('saving');
    expect(mockSaveScene).toHaveBeenCalledTimes(1);

    // Advance time before making another edit
    act(() => {
      vi.advanceTimersByTime(100); // Advance time by 100ms before the edit
    });

    // Make another edit while saving
    act(() => {
      useChartStore.getState().updateProjectName('Second Edit During Save');
    });

    // Verify pendingChanges is true after second edit
    expect(useChartStore.getState().pendingChanges).toBe(true);

    // Complete the first save
    act(() => {
      resolveSave!({ version: 2 });
    });

    // Wait for the promise to resolve but don't run all timers yet
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    // First save should be done, but pendingChanges should still be true
    expect(useChartStore.getState().saveStatus).toBe('saved');
    expect(useChartStore.getState().pendingChanges).toBe(true);

    // Reset mock for second save
    mockSaveScene.mockResolvedValue({ version: 3 });

    // Wait for second save to trigger (2 seconds after the save completed and effect re-ran)
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    // Should have saved twice total
    expect(mockSaveScene).toHaveBeenCalledTimes(2);
  });

  it('should keep the change and allow retry on failure', async () => {
    // Make save fail
    mockSaveScene.mockRejectedValue(new Error('Network error'));

    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
      });
    });

    renderHook(() => useAutoSave());

    // Make an edit
    act(() => {
      useChartStore.getState().updateProjectName('Test Edit');
    });

    // Trigger save
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    // Should have failed
    expect(mockSaveScene).toHaveBeenCalledTimes(1);
    expect(useChartStore.getState().saveStatus).toBe('error');
    expect(useChartStore.getState().saveError).toBeTruthy();

    // Local change should still be there
    expect(useChartStore.getState().currentProject?.name).toBe('Test Edit');
    expect(useChartStore.getState().pendingChanges).toBe(true);

    // Retry should work - manually call saveToServer
    mockSaveScene.mockResolvedValue({ version: 2 });
    
    await act(async () => {
      await useChartStore.getState().saveToServer();
    });

    expect(mockSaveScene).toHaveBeenCalledTimes(2);
    expect(useChartStore.getState().saveStatus).toBe('saved');
  });

  it('should show conflict dialog and not overwrite on 409', async () => {
    // Make save return 409 conflict
    mockSaveScene.mockRejectedValue(new Error('409 VERSION_CONFLICT'));

    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
      });
    });

    renderHook(() => useAutoSave());

    // Make an edit
    act(() => {
      useChartStore.getState().updateProjectName('Conflicting Edit');
    });

    // Trigger save
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    // Should detect conflict
    expect(mockSaveScene).toHaveBeenCalledTimes(1);
    expect(useChartStore.getState().saveStatus).toBe('conflict');
    expect(useChartStore.getState().conflictData).toEqual({
      currentVersion: 2,
      clientVersion: 1,
    });

    // Local change should still be there (not overwritten)
    expect(useChartStore.getState().currentProject?.name).toBe('Conflicting Edit');
    expect(useChartStore.getState().pendingChanges).toBe(true);

    // Version should not have been updated
    expect(useChartStore.getState().projectVersion).toBe(1);
  });

  it('should not save while playing', async () => {
    act(() => {
      useChartStore.getState().createProject('Test Project', {});
      useChartStore.setState({ 
        projectId: 'test-project',
        projectVersion: 1,
      });
    });

    renderHook(() => useAutoSave());

    // Make an edit
    act(() => {
      useChartStore.getState().updateProjectName('Edit While Playing');
    });

    // Start playing
    act(() => {
      useChartStore.getState().play();
    });

    // Try to trigger save
    await act(async () => {
      vi.advanceTimersByTime(3000);
      await vi.runAllTimersAsync();
    });

    // Should not save while playing
    expect(mockSaveScene).not.toHaveBeenCalled();
    expect(useChartStore.getState().pendingChanges).toBe(true);

    // Stop playing
    act(() => {
      useChartStore.getState().pause();
    });

    // Now it should save
    await act(async () => {
      vi.advanceTimersByTime(2000);
      await vi.runAllTimersAsync();
    });

    expect(mockSaveScene).toHaveBeenCalledTimes(1);
  });
});
