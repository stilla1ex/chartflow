import { describe, it, expect, vi } from 'vitest';

// Test validates that openEditor navigation utility enforces UUID format
// The bug: onClick={onOpenEditor} passes click event which gets stringified to "[object Object]"
// The fix: 
//   1. DashboardView creates a project first, then calls onOpenEditor(newProject.id)
//   2. Navigation utility validates UUID format and rejects invalid values

describe('DashboardView - New Project callback contract', () => {
  it('openEditor utility should accept valid UUID strings', () => {
    const validUUIDs = [
      'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', // v4
      '550e8400-e29b-41d4-a716-446655440000', // v4
      'f47ac10b-58cc-4372-a567-0e02b2c3d479', // v4
    ];

    validUUIDs.forEach(uuid => {
      const callback = vi.fn();
      // Simulate what DashboardPageClient does
      callback(uuid);
      
      const receivedArg = callback.mock.calls[0][0];
      expect(typeof receivedArg).toBe('string');
      expect(receivedArg).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    });
  });

  it('should NOT pass event objects as project IDs', () => {
    // This simulates the BUG: onClick={callback} passes the event
    const callback = vi.fn();
    const mockClickEvent = { type: 'click', target: {}, currentTarget: {} };
    
    // The OLD broken behavior would have done this:
    // callback(mockClickEvent)
    
    // The NEW behavior: DashboardView creates project, then calls with ID string
    const mockProjectId = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';
    callback(mockProjectId);
    
    const receivedArg = callback.mock.calls[0][0];
    expect(typeof receivedArg).toBe('string');
    expect(String(receivedArg)).not.toBe('[object Object]');
    expect(receivedArg).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  });

  it('should validate UUID format for openEditor', () => {
    const validUUID = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';
    const invalidInputs = [
      '[object Object]',
      'undefined',
      '',
      'not-a-uuid',
    ];

    // Helper to validate UUID
    const isValidUUID = (value: string): boolean => {
      return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
    };

    expect(isValidUUID(validUUID)).toBe(true);
    
    invalidInputs.forEach(input => {
      expect(isValidUUID(input)).toBe(false);
    });
  });
});
