// Complete mock state matching the screenshot exactly
export const mockState = {
  currentView: 'editor' as const,
  currentTime: 4120, // 00:04.12
  totalDuration: 12000, // 00:12.00
  fps: 30,
  isPlaying: false,
  playbackSpeed: '1x',
  showPreview: false,
  
  projectTitle: 'EUR/USD Liquidity Sweep & MSS Breakdown',
  projectSize: '1080x1920 • 9:16 Vertical',
  projectStatus: 'Draft saved',
  
  selectedTool: 'select',
  selectedCandle: 14, // Index of bearish displacement candle
  
  // Candle data: [x, openY, closeY, highY, lowY] in SVG viewBox coords
  candles: [
    [3, 168, 163, 158, 172],
    [8, 166, 150, 146, 170],
    [13, 150, 163, 145, 168],
    [18, 163, 155, 150, 166],
    [23, 156, 140, 136, 160],
    [28, 142, 122, 118, 148],
    [33, 124, 108, 103, 128],
    [38, 110, 98, 92, 114],
    [43, 97, 108, 92, 112],
    [48, 106, 116, 80, 122],
    [53, 116, 108, 102, 120],
    [58, 110, 128, 104, 134],
    [63, 126, 110, 104, 135],
    [68, 112, 98, 92, 116],
    [74, 99, 113, 80, 118], // Selected candle
    [80, 112, 138, 106, 144],
    [86, 138, 162, 132, 168],
    [92, 160, 172, 154, 184],
  ],

  // Timeline clips
  timelineTracks: [
    {
      id: 'audio',
      name: 'Audio',
      icon: 'Volume2',
      visible: true,
      locked: false,
      clips: [
        {
          id: 'audio-1',
          name: 'Voiceover — MSS Explanation.wav',
          startTime: 0.1,
          endTime: 12,
          type: 'audio',
          waveform: true,
        },
      ],
    },
    {
      id: 'annotations',
      name: 'Annotations',
      icon: 'Pencil',
      visible: true,
      locked: false,
      clips: [
        { id: 'ann-1', name: 'Liquidity Line', startTime: 3.2, endTime: 4.45, type: 'clip' },
        { id: 'ann-2', name: 'MSS Line', startTime: 4.55, endTime: 5.45, type: 'clip' },
        { id: 'ann-3', name: 'FVG Highlight Box', startTime: 5.55, endTime: 8.05, type: 'clip' },
      ],
    },
    {
      id: 'drawings',
      name: 'Drawings',
      icon: 'Pencil',
      visible: true,
      locked: false,
      clips: [
        { id: 'draw-1', name: 'Short Trade Overlay', startTime: 3.2, endTime: 5.75, type: 'clip' },
        { id: 'draw-2', name: 'Arrow Annotation', startTime: 5.8, endTime: 8.05, type: 'clip' },
      ],
    },
    {
      id: 'candles',
      name: 'Candles',
      icon: 'ChartCandlestick',
      visible: true,
      locked: false,
      selected: true,
      clips: [
        {
          id: 'candles-seq',
          name: 'Sequential reveal',
          startTime: 3.15,
          endTime: 8.05,
          type: 'candles',
          keyframes: [3.15, 4.15, 5.15, 6.15, 7.15, 8.05],
          labels: ['0s', '1s', '2s', '3s', '4s', '5s'],
        },
      ],
    },
    {
      id: 'camera',
      name: 'Camera',
      icon: 'Video',
      visible: true,
      locked: false,
      clips: [
        {
          id: 'camera-1',
          name: 'Pan & Zoom — Sweep to FVG',
          startTime: 3.2,
          endTime: 8.05,
          type: 'camera',
          keyframes: [3.2, 8.05],
        },
      ],
    },
  ],

  // Right panel candle properties
  candleProperties: {
    candleIndex: 14,
    type: 'Bearish',
    ohlc: {
      open: 1.08820,
      high: 1.08865,
      low: 1.08610,
      close: 1.08635,
    },
    body: '18.5 pips',
    appearance: {
      bodyColor: '#EF4444',
      wickColor: '#F87171',
      wickThickness: 1.5,
      opacity: 100,
    },
    animation: {
      mode: 'Sequential Reveal / Live Formation',
      easing: 'Ease In-Out',
      start: '00:03.20s',
      duration: '0.85s',
      revealStyle: 'Wick & Body Growth',
    },
  },
};

export type MockState = typeof mockState;
