'use client';

import { apiClient, ApiError } from './api';
import {
  CreateTemplateSchema,
  UpdateTemplateSchema,
  ListTemplatesSchema,
  SaveProjectAsTemplateSchema,
  type CreateTemplateInput,
  type UpdateTemplateInput,
  type ListTemplatesInput,
  type SaveProjectAsTemplateInput,
} from '@chartflow/shared';

export interface Template {
  id: string;
  workspaceId: string | null;
  name: string;
  description?: string;
  ratio: string;
  duration: number;
  fps: number;
  tags: string[];
  scene: unknown;
  createdByUserId?: string;
  isBuiltIn: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface ListTemplatesResponse {
  templates: Template[];
  total: number;
  limit: number;
  offset: number;
}

export interface CreateProjectFromTemplateResponse {
  id: string;
  workspaceId: string;
  title: string;
  ratio: string;
  duration: number;
  fps: number;
  tags: string[];
  scene: unknown;
  createdAt: string;
  updatedAt: string;
}

export const templatesService = {
  async listTemplates(params?: ListTemplatesInput): Promise<ListTemplatesResponse> {
    const query = params ? ListTemplatesSchema.parse(params) : {};
    return apiClient.get<ListTemplatesResponse>('/api/templates', query);
  },

  async getTemplate(id: string): Promise<Template> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid template ID format');
    }
    return apiClient.get<Template>(`/api/templates/${id}`);
  },

  async createTemplate(input: CreateTemplateInput): Promise<Template> {
    const validated = CreateTemplateSchema.parse(input);
    return apiClient.post<Template>('/api/templates', validated);
  },

  async updateTemplate(id: string, updates: UpdateTemplateInput): Promise<Template> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid template ID format');
    }
    const validated = UpdateTemplateSchema.parse(updates);
    return apiClient.patch<Template>(`/api/templates/${id}`, validated);
  },

  async deleteTemplate(id: string): Promise<{ id: string }> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid template ID format');
    }
    return apiClient.delete<{ id: string }>(`/api/templates/${id}`);
  },

  async saveProjectAsTemplate(
    projectId: string,
    input: SaveProjectAsTemplateInput
  ): Promise<Template> {
    if (!projectId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid project ID format');
    }
    const validated = SaveProjectAsTemplateSchema.parse(input);
    return apiClient.post<Template>(`/api/projects/${projectId}/save-as-template`, validated);
  },

  async useTemplate(templateId: string, projectTitle: string): Promise<CreateProjectFromTemplateResponse> {
    if (!templateId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid template ID format');
    }
    if (!projectTitle || projectTitle.trim().length === 0) {
      throw new ApiError(400, 'INVALID_INPUT', 'Project title is required');
    }
    return apiClient.post<CreateProjectFromTemplateResponse>(`/api/templates/${templateId}/use`, {
      projectTitle: projectTitle.trim(),
    });
  },
};
