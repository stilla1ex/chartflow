/**
 * Navigation utilities for editor routes
 */

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validates a project ID is a proper UUID v4
 */
export function isValidProjectId(id: string | null | undefined): id is string {
  if (!id || typeof id !== 'string') return false;
  return UUID_REGEX.test(id);
}

/**
 * Clears invalid lastProjectId from localStorage
 */
export function clearInvalidStoredProject(): void {
  const stored = localStorage.getItem('lastProjectId');
  if (stored && !isValidProjectId(stored)) {
    localStorage.removeItem('lastProjectId');
  }
}

/**
 * Opens the editor with the given project ID
 * - Validates the ID is a proper UUID
 * - Stores it in localStorage
 * - Returns the editor URL
 */
export function openEditor(projectId: string): string {
  if (!isValidProjectId(projectId)) {
    throw new Error(`Invalid project ID: ${projectId}`);
  }
  
  localStorage.setItem('lastProjectId', projectId);
  return `/editor/${projectId}`;
}
