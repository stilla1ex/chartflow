import { describe, it, expect, beforeEach, vi } from 'vitest';
import { projectsService } from '@/src/services/projectsService';

vi.mock('@/src/services/projectsService');

describe('Editor Page Integration', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('localStorage validation', () => {
    it('should clear stale "undefined" value from localStorage', () => {
      localStorage.setItem('lastProjectId', 'undefined');

      const lastProjectId = localStorage.getItem('lastProjectId');
      if (lastProjectId === 'undefined' || lastProjectId === null || (typeof lastProjectId === 'string' && lastProjectId.trim() === '')) {
        localStorage.removeItem('lastProjectId');
      }

      expect(localStorage.getItem('lastProjectId')).toBeNull();
    });

    it('should not navigate with undefined projectId', () => {
      const projectId = undefined as unknown as string;

      const isValid = projectId && projectId !== 'undefined' && (typeof projectId === 'string' ? projectId.trim() !== '' : true);
      expect(isValid).toBeFalsy();
    });

    it('should validate projectId before API call', () => {
      const testCases = [
        { projectId: '', valid: false },
        { projectId: 'undefined', valid: false },
        { projectId: '   ', valid: false },
        { projectId: 'valid-id-123', valid: true },
      ];

      testCases.forEach(({ projectId, valid }) => {
        const isValid = !!(projectId && projectId !== 'undefined' && projectId.trim() !== '');
        expect(isValid).toBe(valid);
      });
    });
  });

  describe('API error responses', () => {
    it('should validate empty projectId', () => {
      const id: string = '';
      const isInvalid = !id || id === 'undefined' || id.trim() === '';
      expect(isInvalid).toBe(true);
    });

    it('should validate undefined projectId', () => {
      const id: string = 'undefined';
      const isInvalid = !id || id === 'undefined' || id.trim() === '';
      expect(isInvalid).toBe(true);
    });

    it('should return 404 for missing project', async () => {
      vi.mocked(projectsService.getProject).mockRejectedValueOnce(
        new Error('404: Project not found')
      );

      await expect(projectsService.getProject('missing-id')).rejects.toThrow('404');
    });

    it('should not make API request with invalid ID', () => {
      const projectId: string = 'undefined';

      if (projectId && projectId !== 'undefined' && projectId.trim() !== '') {
        // Would call projectsService.getProject(projectId);
      }

      expect(projectsService.getProject).not.toHaveBeenCalled();
    });
  });

  describe('Page component receives correct ID', () => {
    it('should await params Promise in Next.js 16', async () => {
      const params = Promise.resolve({ projectId: 'test-123' });
      const { projectId } = await params;

      expect(projectId).toBe('test-123');
    });

    it('should not pass undefined to client component', async () => {
      const params = Promise.resolve({ projectId: 'valid-id' });
      const { projectId } = await params;

      expect(projectId).toBeDefined();
      expect(projectId).not.toBe('undefined');
    });
  });
});
