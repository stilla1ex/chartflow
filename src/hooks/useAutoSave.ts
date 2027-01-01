import { useEffect, useRef } from 'react';
import { useChartStore } from '@/src/store/useChartStore';

const AUTOSAVE_DELAY_MS = 2000; // 2 seconds of inactivity

/**
 * Auto-save hook that debounces saves to the server
 * - Waits for 2 seconds of inactivity after edits
 * - Does not save during playback, scrubbing, or selection changes
 * - Prevents concurrent saves
 */
export function useAutoSave() {
  const pendingChanges = useChartStore((s) => s.pendingChanges);
  const saveStatus = useChartStore((s) => s.saveStatus);
  const saveToServer = useChartStore((s) => s.saveToServer);
  const isPlaying = useChartStore((s) => s.isPlaying);
  
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSaveAttemptRef = useRef<number>(0);

  useEffect(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    // Don't autosave if:
    // - No pending changes
    // - Currently saving
    // - Playing (to avoid saving during playback/scrubbing)
    // - Error or conflict state (user must manually retry)
    if (!pendingChanges || saveStatus === 'saving' || saveStatus === 'error' || saveStatus === 'conflict' || isPlaying) {
      return;
    }

    // Schedule autosave after delay
    timeoutRef.current = setTimeout(async () => {
      const now = Date.now();
      
      // Prevent rapid save attempts (at least 1 second between saves)
      if (now - lastSaveAttemptRef.current < 1000) {
        return;
      }

      lastSaveAttemptRef.current = now;
      
      try {
        await saveToServer();
      } catch (error) {
        // Error is handled in the store
        console.error('Autosave failed:', error);
      }
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [pendingChanges, saveStatus, isPlaying, saveToServer]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (pendingChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [pendingChanges]);
}
