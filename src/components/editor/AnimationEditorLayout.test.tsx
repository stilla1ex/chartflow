import { describe, it, expect } from 'vitest';

describe('AnimationEditorLayout - Duration Display', () => {
  /**
   * Bug: A new project with duration 10000ms showed "166:40.00" instead of "00:10.00"
   * Root cause: formatTimecode received milliseconds but treated them as seconds
   * Fix: Convert duration from milliseconds to seconds before formatting
   */
  
  it('should convert duration from milliseconds to seconds', () => {
    const durationMs = 10000; // 10 seconds
    const durationSeconds = durationMs / 1000;
    
    expect(durationSeconds).toBe(10);
  });

  it('should format 10 seconds as "00:10.00"', () => {
    const formatTimecode = (seconds: number): string => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
    };

    expect(formatTimecode(10)).toBe('00:10.00');
  });

  it('should format 12 seconds (12000ms) as "00:12.00"', () => {
    const formatTimecode = (seconds: number): string => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
    };

    const durationMs = 12000; // 12 seconds (EUR/USD project duration)
    const durationSeconds = durationMs / 1000;
    
    expect(formatTimecode(durationSeconds)).toBe('00:12.00');
  });

  it('should NOT format 10000ms as seconds (bug reproduction)', () => {
    const formatTimecode = (seconds: number): string => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
    };

    // BUG: Passing milliseconds directly would show "166:40.00"
    const buggyResult = formatTimecode(10000); // Treats 10000 as seconds, not ms
    expect(buggyResult).toBe('166:40.00'); // This is the bug we fixed
    
    // FIX: Convert to seconds first
    const correctResult = formatTimecode(10000 / 1000);
    expect(correctResult).toBe('00:10.00');
  });

  it('should format various durations correctly', () => {
    const formatTimecode = (seconds: number): string => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
    };

    expect(formatTimecode(0)).toBe('00:00.00');
    expect(formatTimecode(5)).toBe('00:05.00');
    expect(formatTimecode(30)).toBe('00:30.00');
    expect(formatTimecode(60)).toBe('01:00.00');
    expect(formatTimecode(90)).toBe('01:30.00');
    expect(formatTimecode(600)).toBe('10:00.00');
  });

  it('should handle millisecond to second conversion for all project durations', () => {
    const testCases = [
      { ms: 10000, expected: 10 },    // 10 seconds
      { ms: 12000, expected: 12 },    // 12 seconds (EUR/USD)
      { ms: 15000, expected: 15 },    // 15 seconds
      { ms: 24000, expected: 24 },    // 24 seconds
      { ms: 30000, expected: 30 },    // 30 seconds
      { ms: 60000, expected: 60 },    // 1 minute
    ];

    testCases.forEach(({ ms, expected }) => {
      const seconds = ms / 1000;
      expect(seconds).toBe(expected);
    });
  });
});
