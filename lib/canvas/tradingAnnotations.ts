/**
 * Trading Annotations for ChartFlow
 * FVG, Order Blocks, Liquidity, BOS, etc.
 */

import { Annotation } from '../types';
import { generateId } from '../utils/id';

/**
 * Create Fair Value Gap (FVG) annotation
 * FVG is a gap between candles representing imbalance
 */
export function createFVG(
  startCandleIndex: number,
  endCandleIndex: number,
  highPrice: number,
  lowPrice: number,
  direction: 'bullish' | 'bearish' = 'bullish'
): Annotation {
  const color = direction === 'bullish' 
    ? 'rgba(204, 0, 0, 0.1)'      // Red for bullish FVG
    : 'rgba(255, 255, 255, 0.1)'; // White for bearish FVG

  return {
    id: generateId(),
    type: 'fvg',
    candleIndices: [startCandleIndex, endCandleIndex],
    properties: {
      color,
      label: `FVG [${startCandleIndex}-${endCandleIndex}]`,
      direction,
    },
    animations: [],
  };
}

/**
 * Create Order Block annotation
 * Order blocks mark areas of significant price action
 */
export function createOrderBlock(
  startCandleIndex: number,
  endCandleIndex: number,
  highPrice: number,
  lowPrice: number,
  direction: 'bullish' | 'bearish' = 'bullish'
): Annotation {
  const color = direction === 'bullish'
    ? 'rgba(204, 0, 0, 0.15)'      // Red for bullish OB
    : 'rgba(255, 255, 255, 0.15)'; // White for bearish OB

  return {
    id: generateId(),
    type: 'orderblock',
    candleIndices: [startCandleIndex, endCandleIndex],
    properties: {
      color,
      label: `Order Block [${startCandleIndex}-${endCandleIndex}]`,
      direction,
    },
    animations: [],
  };
}

/**
 * Create Liquidity annotation
 * Marks support/resistance levels where liquidity is pooled
 */
export function createLiquidity(
  candleIndex: number,
  price: number,
  direction: 'bullish' | 'bearish' = 'bullish',
  label: string = 'Liquidity'
): Annotation {
  return {
    id: generateId(),
    type: 'liquidity',
    candleIndices: [candleIndex],
    properties: {
      color: direction === 'bullish' ? '#cc0000' : '#ffffff',
      label,
      direction,
    },
    animations: [],
  };
}

/**
 * Create Break of Structure (BOS) annotation
 * Marks when price breaks previous structure
 */
export function createBOS(
  candleIndex: number,
  price: number,
  direction: 'bullish' | 'bearish' = 'bullish'
): Annotation {
  return {
    id: generateId(),
    type: 'bos',
    candleIndices: [candleIndex],
    properties: {
      color: direction === 'bullish' ? '#cc0000' : '#ffffff',
      label: `BOS [${candleIndex}]`,
      direction,
    },
    animations: [],
  };
}

/**
 * Create Market Structure Shift (MSS) annotation
 */
export function createMSS(
  candleIndex: number,
  price: number,
  direction: 'bullish' | 'bearish' = 'bullish'
): Annotation {
  return {
    id: generateId(),
    type: 'mss',
    candleIndices: [candleIndex],
    properties: {
      color: direction === 'bullish' ? '#cc0000' : '#ffffff',
      label: `MSS [${candleIndex}]`,
      direction,
    },
    animations: [],
  };
}
