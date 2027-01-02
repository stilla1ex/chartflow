/**
 * Mock data for ChartFlow Editor
 * All content except the project title is sample data for UI demonstration
 */

export interface MockCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MockTextClip {
  id: string;
  track: string;
  content: string;
  startTime: number;
  duration: number;
  style: {
    fontFamily: string;
    fontSize: number;
    color: string;
    bold: boolean;
    italic: boolean;
  };
}

export interface MockOverlayClip {
  id: string;
  track: string;
  type: 'FVG' | 'BSL' | 'SSL' | 'BOS' | 'CHOCH';
  startTime: number;
  duration: number;
  thumbnail: string;
}

export interface MockAudioClip {
  id: string;
  track: string;
  name: string;
  startTime: number;
  duration: number;
  volumePoints: { time: number; level: number }[];
}

export const mockCandles: MockCandle[] = [
  { time: 0, open: 100, high: 105, low: 98, close: 103 },
  { time: 1, open: 103, high: 108, low: 102, close: 106 },
  { time: 2, open: 106, high: 107, low: 101, close: 102 },
  { time: 3, open: 102, high: 110, low: 101, close: 108 },
  { time: 4, open: 108, high: 112, low: 107, close: 110 },
  { time: 5, open: 110, high: 111, low: 105, close: 107 },
  { time: 6, open: 107, high: 109, low: 104, close: 105 },
  { time: 7, open: 105, high: 115, low: 104, close: 113 },
  { time: 8, open: 113, high: 116, low: 111, close: 114 },
  { time: 9, open: 114, high: 115, low: 109, close: 111 },
];

export const mockTextClips: MockTextClip[] = [
  {
    id: 'text-1',
    track: 'text',
    content: 'LIQUIDITY SWEEP',
    startTime: 2,
    duration: 3,
    style: {
      fontFamily: 'Inter',
      fontSize: 28,
      color: '#6D5CE0',
      bold: true,
      italic: false,
    },
  },
  {
    id: 'text-2',
    track: 'text',
    content: 'MARKET STRUCTURE SHIFT',
    startTime: 6,
    duration: 4,
    style: {
      fontFamily: 'Inter',
      fontSize: 28,
      color: '#6D5CE0',
      bold: true,
      italic: false,
    },
  },
];

export const mockOverlayClips: MockOverlayClip[] = [
  {
    id: 'overlay-1',
    track: 'overlays',
    type: 'FVG',
    startTime: 3,
    duration: 2,
    thumbnail: '',
  },
  {
    id: 'overlay-2',
    track: 'overlays',
    type: 'BOS',
    startTime: 7,
    duration: 1.5,
    thumbnail: '',
  },
];

export const mockAudioClips: MockAudioClip[] = [
  {
    id: 'audio-1',
    track: 'audio-1',
    name: 'Ambient Music',
    startTime: 0,
    duration: 10,
    volumePoints: [
      { time: 0, level: 0.6 },
      { time: 5, level: 0.8 },
      { time: 10, level: 0.6 },
    ],
  },
  {
    id: 'audio-2',
    track: 'audio-2',
    name: 'Voiceover/SFX',
    startTime: 2,
    duration: 6,
    volumePoints: [
      { time: 2, level: 1.0 },
      { time: 8, level: 1.0 },
    ],
  },
];

export const TIMELINE_DURATION = 10; // seconds
export const PLAYHEAD_POSITION = 5.5; // current playhead position in seconds
