/**
 * Local Storage Persistence
 * Save and load projects from browser localStorage
 */

import { Project } from '../types';

const STORAGE_KEY = 'chartflow_projects';

/**
 * Check if localStorage is available (client-side only)
 */
function isClientSide(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

/**
 * Save projects to localStorage
 */
export function saveProjectsToStorage(projects: Project[]): void {
  if (!isClientSide()) return;

  try {
    const json = JSON.stringify(projects);
    localStorage.setItem(STORAGE_KEY, json);
  } catch (error) {
    console.error('Failed to save projects to storage:', error);
  }
}

/**
 * Load projects from localStorage
 */
export function loadProjectsFromStorage(): Project[] {
  if (!isClientSide()) return [];

  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return [];
    const projects = JSON.parse(json) as Project[];
    // Convert date strings back to Date objects
    return projects.map((p) => ({
      ...p,
      createdAt: new Date(p.createdAt as any),
      updatedAt: new Date(p.updatedAt as any),
    }));
  } catch (error) {
    console.error('Failed to load projects from storage:', error);
    return [];
  }
}

/**
 * Save single project to localStorage
 */
export function saveProjectToStorage(project: Project): void {
  if (!isClientSide()) return;

  try {
    const projects = loadProjectsFromStorage();
    const index = projects.findIndex((p) => p.id === project.id);
    if (index >= 0) {
      projects[index] = project;
    } else {
      projects.push(project);
    }
    saveProjectsToStorage(projects);
  } catch (error) {
    console.error('Failed to save project to storage:', error);
  }
}

/**
 * Delete project from localStorage
 */
export function deleteProjectFromStorage(projectId: string): void {
  if (!isClientSide()) return;

  try {
    const projects = loadProjectsFromStorage();
    const filtered = projects.filter((p) => p.id !== projectId);
    saveProjectsToStorage(filtered);
  } catch (error) {
    console.error('Failed to delete project from storage:', error);
  }
}

/**
 * Clear all projects from storage
 */
export function clearAllProjects(): void {
  if (!isClientSide()) return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear projects from storage:', error);
  }
}
