'use client';

import { z } from 'zod';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  details?: unknown;
}

const API_TIMEOUT = 30000; // 30 seconds
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

  try {
    return await fetch(url, {
      ...options,
      credentials: 'include', // Include cookies for session auth
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

function getErrorMessage(status: number, errorData: any): string {
  if (errorData?.message) return errorData.message;
  if (errorData?.error) return errorData.error;

  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 401:
      return 'Your session expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested resource was not found.';
    case 409:
      return 'This name already exists in your workspace.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
}

export const apiClient = {
  async get<T>(path: string, params?: Record<string, unknown>): Promise<T> {
    const url = new URL(`${API_BASE_URL}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    try {
      const response = await fetchWithTimeout(url.toString(), { method: 'GET' });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.error || 'API_ERROR',
          getErrorMessage(response.status, errorData),
          errorData.details
        );
      }

      const data: ApiResponse<T> = await response.json();
      if (!data.success) {
        throw new ApiError(500, 'API_ERROR', data.message || 'API request failed');
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof TypeError && error.message.includes('AbortError')) {
        throw new ApiError(0, 'TIMEOUT', 'Request took too long. Please try again.');
      }
      throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Check your connection.');
    }
  },

  async post<T>(path: string, body?: unknown): Promise<T> {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
        method: 'POST',
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.error || 'API_ERROR',
          getErrorMessage(response.status, errorData),
          errorData.details
        );
      }

      const data: ApiResponse<T> = await response.json();
      if (!data.success) {
        throw new ApiError(500, 'API_ERROR', data.message || 'API request failed');
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof TypeError && error.message.includes('AbortError')) {
        throw new ApiError(0, 'TIMEOUT', 'Request took too long. Please try again.');
      }
      throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Check your connection.');
    }
  },

  async patch<T>(path: string, body?: unknown): Promise<T> {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
        method: 'PATCH',
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.error || 'API_ERROR',
          getErrorMessage(response.status, errorData),
          errorData.details
        );
      }

      const data: ApiResponse<T> = await response.json();
      if (!data.success) {
        throw new ApiError(500, 'API_ERROR', data.message || 'API request failed');
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof TypeError && error.message.includes('AbortError')) {
        throw new ApiError(0, 'TIMEOUT', 'Request took too long. Please try again.');
      }
      throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Check your connection.');
    }
  },

  async delete<T>(path: string): Promise<T> {
    try {
      const response = await fetchWithTimeout(`${API_BASE_URL}${path}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.error || 'API_ERROR',
          getErrorMessage(response.status, errorData),
          errorData.details
        );
      }

      const data: ApiResponse<T> = await response.json();
      if (!data.success) {
        throw new ApiError(500, 'API_ERROR', data.message || 'API request failed');
      }

      return data.data as T;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (error instanceof TypeError && error.message.includes('AbortError')) {
        throw new ApiError(0, 'TIMEOUT', 'Request took too long. Please try again.');
      }
      throw new ApiError(0, 'NETWORK_ERROR', 'Network error. Check your connection.');
    }
  },
};
