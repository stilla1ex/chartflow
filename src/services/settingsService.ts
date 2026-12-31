'use client';

import { apiClient, ApiError } from './api';
import { SettingsSchema, UpdateSettingsSchema, type Settings, type UpdateSettingsInput } from '@chartflow/shared';

export const settingsService = {
  async getSettings(): Promise<Settings> {
    const data = await apiClient.get<Settings>('/api/settings');
    return SettingsSchema.parse(data);
  },

  async updateSettings(updates: UpdateSettingsInput): Promise<Settings> {
    const validated = UpdateSettingsSchema.parse(updates);
    const data = await apiClient.post<Settings>('/api/settings', validated);
    return SettingsSchema.parse(data);
  },

  async resetSettings(): Promise<Settings> {
    const data = await apiClient.post<Settings>('/api/settings/reset');
    return SettingsSchema.parse(data);
  },

  async getTheme(): Promise<'light' | 'dark'> {
    const data = await apiClient.get<{ theme: 'light' | 'dark' }>('/api/settings/theme');
    return data.theme;
  },

  async updateTheme(theme: 'light' | 'dark'): Promise<Settings> {
    if (!['light', 'dark'].includes(theme)) {
      throw new ApiError(400, 'INVALID_THEME', 'Theme must be "light" or "dark"');
    }
    const data = await apiClient.patch<Settings>('/api/settings/theme', { theme });
    return SettingsSchema.parse(data);
  },

  async updatePreferences(preferences: Record<string, unknown>): Promise<Settings> {
    const data = await apiClient.patch<Settings>('/api/settings/preferences', { preferences });
    return SettingsSchema.parse(data);
  },
};
