'use client';

import { apiClient, ApiError } from './api';
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  ListProjectsSchema,
  SaveSceneSchema,
  SceneDocumentSchema,
  type SaveSceneInput,
  type SceneDocumentType,
} from '@chartflow/shared';

export interface ProjectData {
  id: string;
  workspaceId: string;
  title: string;
  ratio: string;
  duration: number;
  fps: number;
  tags: string[];
  version: number;
  createdAt: string;
  updatedAt: string;
  scene: SceneDocumentType;
  deletedAt: string | null;
}

export interface ListProjectsResponse {
  projects: ProjectData[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

export const projectsService = {
  async listProjects(params?: { limit?: number; offset?: number; sort?: string; order?: string; search?: string; ratio?: string }): Promise<ListProjectsResponse> {
    const response = await apiClient.get<ListProjectsResponse>('/api/projects', {
      limit: params?.limit || 50,
      offset: params?.offset || 0,
      sort: params?.sort || 'updated',
      order: params?.order || 'desc',
      ...(params?.search && { search: params.search }),
      ...(params?.ratio && { ratio: params.ratio }),
    });
    return response;
  },

  async getProject(projectId: string): Promise<ProjectData> {
    const data = await apiClient.get<ProjectData>(`/api/projects/${projectId}`);
    return data;
  },

  async createProject(input: { title: string; ratio: string; duration: number; fps: number; tags?: string[] }): Promise<ProjectData> {
    const validated = CreateProjectSchema.parse(input);
    const data = await apiClient.post<ProjectData>('/api/projects', validated);
    return data;
  },

  async updateProject(projectId: string, input: { title?: string; tags?: string[] }): Promise<ProjectData> {
    const validated = UpdateProjectSchema.parse(input);
    const data = await apiClient.patch<ProjectData>(`/api/projects/${projectId}`, validated);
    return data;
  },

  async deleteProject(projectId: string): Promise<void> {
    await apiClient.delete(`/api/projects/${projectId}`);
  },

  async saveScene(projectId: string, scene: SceneDocumentType, version: number): Promise<{ project: ProjectData; version: number }> {
    const payload: SaveSceneInput = {
      scene: SceneDocumentSchema.parse(scene),
      version,
    };
    const data = await apiClient.post<{ project: ProjectData; version: number }>(`/api/projects/${projectId}/scene`, payload);
    return data;
  },

  async duplicateProject(projectId: string): Promise<ProjectData> {
    const data = await apiClient.post<ProjectData>(`/api/projects/${projectId}/duplicate`);
    return data;
  },

  async restoreProject(projectId: string): Promise<void> {
    await apiClient.post(`/api/projects/${projectId}/restore`);
  },
};
