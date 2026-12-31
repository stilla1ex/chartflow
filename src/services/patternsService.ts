'use client';

import { apiClient, ApiError } from './api';
import {
  CreatePatternSchema,
  UpdatePatternSchema,
  ListPatternsSchema,
  InsertPatternIntoProjectSchema,
  type CreatePatternInput,
  type UpdatePatternInput,
  type ListPatternsInput,
  type InsertPatternIntoProjectInput,
} from '@chartflow/shared';

export interface Pattern {
  id: string;
  workspaceId: string | null;
  name: string;
  description?: string;
  category: 'Market Structure' | 'Liquidity Concepts' | 'Imbalances & Zones' | 'Advanced Setups';
  content: unknown;
  previewUrl?: string;
  tags: string[];
  createdByUserId?: string;
  isBuiltIn: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

export interface ListPatternsResponse {
  patterns: Pattern[];
  total: number;
  limit: number;
  offset: number;
}

export interface ListPatternsByCategory {
  patterns: Pattern[];
  category: string;
  limit: number;
  offset: number;
}

export interface InsertPatternIntoProjectResponse {
  patternId: string;
  projectId: string;
  position: { x: number; y: number };
}

export const patternsService = {
  async listPatterns(params?: ListPatternsInput): Promise<ListPatternsResponse> {
    const query = params ? ListPatternsSchema.parse(params) : {};
    return apiClient.get<ListPatternsResponse>('/api/patterns', query);
  },

  async getPattern(id: string): Promise<Pattern> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid pattern ID format');
    }
    return apiClient.get<Pattern>(`/api/patterns/${id}`);
  },

  async listPatternsByCategory(
    category: 'Market Structure' | 'Liquidity Concepts' | 'Imbalances & Zones' | 'Advanced Setups',
    params?: Omit<ListPatternsInput, 'category'>
  ): Promise<ListPatternsByCategory> {
    const validCategories = ['Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups'];
    if (!validCategories.includes(category)) {
      throw new ApiError(400, 'INVALID_CATEGORY', 'Invalid pattern category');
    }
    const query = params ? ListPatternsSchema.parse({ ...params, category }) : { category };
    return apiClient.get<ListPatternsByCategory>(`/api/patterns/category/${encodeURIComponent(category)}`, query);
  },

  async createPattern(input: CreatePatternInput): Promise<Pattern> {
    const validated = CreatePatternSchema.parse(input);
    return apiClient.post<Pattern>('/api/patterns', validated);
  },

  async updatePattern(id: string, updates: UpdatePatternInput): Promise<Pattern> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid pattern ID format');
    }
    const validated = UpdatePatternSchema.parse(updates);
    return apiClient.patch<Pattern>(`/api/patterns/${id}`, validated);
  },

  async deletePattern(id: string): Promise<{ id: string }> {
    if (!id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid pattern ID format');
    }
    return apiClient.delete<{ id: string }>(`/api/patterns/${id}`);
  },

  async insertPatternIntoProject(input: InsertPatternIntoProjectInput): Promise<InsertPatternIntoProjectResponse> {
    const validated = InsertPatternIntoProjectSchema.parse(input);
    if (!validated.patternId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i)) {
      throw new ApiError(400, 'INVALID_ID', 'Invalid pattern ID format');
    }
    return apiClient.post<InsertPatternIntoProjectResponse>(
      `/api/patterns/${validated.patternId}/insert-into-project`,
      validated
    );
  },
};
