/**
 * Mock OHLC data for EUR/USD and XAU/USD (Gold)
 * Real historical-like price movements for testing
 */

import { OHLCCandle, Annotation, Track, Project } from '@/src/types/chart';

// EUR/USD sample data (20 candles, 1H timeframe simulation)
export const EUR_USD_CANDLES: Partial<OHLCCandle>[] = [
  { timestamp: 1700000000000, open: 1.0850, high: 1.0865, low: 1.0840, close: 1.0860 },
  { timestamp: 1700003600000, open: 1.0860, high: 1.0875, low: 1.0855, close: 1.0870 },
  { timestamp: 1700007200000, open: 1.0870, high: 1.0880, low: 1.0845, close: 1.0848 },
  { timestamp: 1700010800000, open: 1.0848, high: 1.0860, low: 1.0835, close: 1.0855 },
  { timestamp: 1700014400000, open: 1.0855, high: 1.0885, low: 1.0850, close: 1.0880 },
  { timestamp: 1700018000000, open: 1.0880, high: 1.0895, low: 1.0875, close: 1.0890 },
  { timestamp: 1700021600000, open: 1.0890, high: 1.0905, low: 1.0885, close: 1.0900 },
  { timestamp: 1700025200000, open: 1.0900, high: 1.0920, low: 1.0895, close: 1.0915 },
  { timestamp: 1700028800000, open: 1.0915, high: 1.0925, low: 1.0900, close: 1.0905 },
  { timestamp: 1700032400000, open: 1.0905, high: 1.0910, low: 1.0875, close: 1.0880 },
  { timestamp: 1700036000000, open: 1.0880, high: 1.0895, low: 1.0860, close: 1.0870 },
  { timestamp: 1700039600000, open: 1.0870, high: 1.0875, low: 1.0840, close: 1.0845 },
  { timestamp: 1700043200000, open: 1.0845, high: 1.0860, low: 1.0825, close: 1.0855 },
  { timestamp: 1700046800000, open: 1.0855, high: 1.0870, low: 1.0845, close: 1.0865 },
  { timestamp: 1700050400000, open: 1.0865, high: 1.0885, low: 1.0860, close: 1.0880 },
  { timestamp: 1700054000000, open: 1.0880, high: 1.0895, low: 1.0870, close: 1.0875 },
  { timestamp: 1700057600000, open: 1.0875, high: 1.0885, low: 1.0855, close: 1.0860 },
  { timestamp: 1700061200000, open: 1.0860, high: 1.0870, low: 1.0840, close: 1.0850 },
  { timestamp: 1700064800000, open: 1.0850, high: 1.0865, low: 1.0835, close: 1.0860 },
  { timestamp: 1700068400000, open: 1.0860, high: 1.0875, low: 1.0855, close: 1.0870 },
];

// XAU/USD (Gold) sample data
export const XAU_USD_CANDLES: Partial<OHLCCandle>[] = [
  { timestamp: 1700000000000, open: 1945.5, high: 1952.3, low: 1942.1, close: 1950.8 },
  { timestamp: 1700003600000, open: 1950.8, high: 1958.5, low: 1948.2, close: 1955.3 },
  { timestamp: 1700007200000, open: 1955.3, high: 1962.1, low: 1950.0, close: 1951.5 },
  { timestamp: 1700010800000, open: 1951.5, high: 1958.0, low: 1945.3, close: 1952.8 },
  { timestamp: 1700014400000, open: 1952.8, high: 1965.2, low: 1950.5, close: 1963.5 },
  { timestamp: 1700018000000, open: 1963.5, high: 1970.3, low: 1960.0, close: 1968.2 },
  { timestamp: 1700021600000, open: 1968.2, high: 1975.8, low: 1965.0, close: 1972.5 },
  { timestamp: 1700025200000, open: 1972.5, high: 1985.0, low: 1970.3, close: 1980.5 },
  { timestamp: 1700028800000, open: 1980.5, high: 1988.3, low: 1975.0, close: 1982.1 },
  { timestamp: 1700032400000, open: 1982.1, high: 1986.5, low: 1975.8, close: 1976.3 },
  { timestamp: 1700036000000, open: 1976.3, high: 1982.5, low: 1970.0, close: 1975.5 },
  { timestamp: 1700039600000, open: 1975.5, high: 1979.8, low: 1965.3, close: 1968.0 },
  { timestamp: 1700043200000, open: 1968.0, high: 1975.2, low: 1960.5, close: 1972.3 },
  { timestamp: 1700046800000, open: 1972.3, high: 1982.5, low: 1970.0, close: 1980.5 },
  { timestamp: 1700050400000, open: 1980.5, high: 1988.0, low: 1978.3, close: 1985.5 },
  { timestamp: 1700054000000, open: 1985.5, high: 1992.3, low: 1980.0, close: 1988.2 },
  { timestamp: 1700057600000, open: 1988.2, high: 1995.5, low: 1985.0, close: 1990.3 },
  { timestamp: 1700061200000, open: 1990.3, high: 1998.5, low: 1988.0, close: 1995.8 },
  { timestamp: 1700064800000, open: 1995.8, high: 2002.3, low: 1992.5, close: 1998.5 },
  { timestamp: 1700068400000, open: 1998.5, high: 2005.0, low: 1996.0, close: 2002.3 },
];

// Sample FVG annotations
export const SAMPLE_ANNOTATIONS: Annotation[] = [
  {
    id: 'fvg-1',
    type: 'fvg',
    candleIndices: [3, 4],
    timeRange: [3, 4],
    color: '#10B981',
    opacity: 0.15,
    lineWidth: 1,
    label: 'Bullish FVG',
    direction: 'bullish',
  },
  {
    id: 'ob-1',
    type: 'order-block',
    candleIndices: [10, 12],
    timeRange: [10, 12],
    color: '#EF4444',
    opacity: 0.15,
    lineWidth: 1,
    label: 'Bearish Order Block',
    direction: 'bearish',
  },
  {
    id: 'mss-1',
    type: 'mss',
    candleIndices: [15, 18],
    timeRange: [15, 18],
    color: '#F59E0B',
    opacity: 0.15,
    lineWidth: 1,
    label: 'Market Structure Shift',
    direction: 'bullish',
  },
];

/**
 * Create a sample EUR/USD project with candles and annotations
 */
export function createEURUSDProject(): Project {
  const candleTrack: Track = {
    id: 'track-candles-eurusd',
    name: 'EUR/USD Candles',
    type: 'candles',
    visible: true,
    locked: false,
    candles: EUR_USD_CANDLES.map((c, i) => ({
      ...c,
      id: `candle-eurusd-${i}`,
      animationMode: i < 10 ? 'sequential' : 'body-growth',
      animationStartTime: i * 0.3,
      animationDuration: 0.2,
    })) as OHLCCandle[],
  };

  const annotationTrack: Track = {
    id: 'track-annotations-eurusd',
    name: 'Trading Annotations',
    type: 'annotations',
    visible: true,
    locked: false,
    annotations: SAMPLE_ANNOTATIONS,
  };

  const cameraTrack: Track = {
    id: 'track-camera-eurusd',
    name: 'Camera',
    type: 'camera',
    visible: true,
    locked: false,
    cameraKeyframes: [
      { id: 'kf-cam-1', time: 0, x: 0, y: 0, zoom: 1, easing: 'linear' },
      { id: 'kf-cam-2', time: 6, x: 50, y: 20, zoom: 1.2, easing: 'ease-in-out' },
      { id: 'kf-cam-3', time: 12, x: 0, y: 0, zoom: 1, easing: 'ease-in-out' },
    ],
  };

  return {
    id: 'project-eurusd-liquidity',
    name: 'EUR/USD Liquidity Sweep & MSS Breakdown',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    description: 'Trading analysis animation showing liquidity sweeps and market structure shifts',
    tags: ['forex', 'liquidity', 'structure', 'animation'],
    settings: {
      width: 1080,
      height: 1920,
      aspectRatio: '9:16',
      fps: 30,
      duration: 12,
      exportFormat: 'mp4',
      exportQuality: 'high',
      exportBitrate: 8000,
    },
    tracks: [candleTrack, annotationTrack, cameraTrack],
  };
}

/**
 * Create a sample XAU/USD project with candles
 */
export function createXAUUSDProject(): Project {
  const candleTrack: Track = {
    id: 'track-candles-xauusd',
    name: 'XAU/USD Candles',
    type: 'candles',
    visible: true,
    locked: false,
    candles: XAU_USD_CANDLES.map((c, i) => ({
      ...c,
      id: `candle-xauusd-${i}`,
      animationMode: 'live-formation',
      animationStartTime: 0,
      animationDuration: 0.1,
    })) as OHLCCandle[],
  };

  return {
    id: 'project-xauusd-trend',
    name: 'XAU/USD Daily Trend Analysis',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    description: 'Gold trading analysis with live candle formation animation',
    tags: ['commodities', 'gold', 'trend', 'animation'],
    settings: {
      width: 1080,
      height: 1920,
      aspectRatio: '9:16',
      fps: 30,
      duration: 12,
      exportFormat: 'mp4',
      exportQuality: 'high',
      exportBitrate: 8000,
    },
    tracks: [candleTrack],
  };
}
