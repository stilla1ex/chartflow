/**
 * Keyboard Shortcuts Handler
 * Provides common keyboard shortcuts for the editor
 */

export interface KeyboardShortcuts {
  onSave?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onDelete?: () => void;
  onSelectAll?: () => void;
}

/**
 * Setup keyboard event listeners
 */
export function setupKeyboardShortcuts(shortcuts: KeyboardShortcuts): () => void {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Ctrl+S / Cmd+S - Save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      shortcuts.onSave?.();
    }

    // Ctrl+Z / Cmd+Z - Undo
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      shortcuts.onUndo?.();
    }

    // Ctrl+Shift+Z / Cmd+Shift+Z - Redo
    if ((e.ctrlKey || e.metaKey) && e.key === 'z' && e.shiftKey) {
      e.preventDefault();
      shortcuts.onRedo?.();
    }

    // Space - Play/Pause
    if (e.key === ' ') {
      e.preventDefault();
      if (e.shiftKey) {
        shortcuts.onPause?.();
      } else {
        shortcuts.onPlay?.();
      }
    }

    // Delete - Delete selected
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      shortcuts.onDelete?.();
    }

    // Ctrl+A / Cmd+A - Select all
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      e.preventDefault();
      shortcuts.onSelectAll?.();
    }
  };

  window.addEventListener('keydown', handleKeyDown);

  // Return cleanup function
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * Key codes for reference
 */
export const KEY_CODES = {
  ENTER: 'Enter',
  ESCAPE: 'Escape',
  SPACE: ' ',
  DELETE: 'Delete',
  BACKSPACE: 'Backspace',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
};

/**
 * Check if a key combination is pressed
 */
export function isKeyPressed(
  e: KeyboardEvent,
  key: string,
  ctrl = false,
  shift = false,
  alt = false
): boolean {
  return (
    e.key === key &&
    e.ctrlKey === ctrl &&
    e.shiftKey === shift &&
    e.altKey === alt
  );
}
