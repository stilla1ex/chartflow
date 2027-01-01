/**
 * Coordinate conversion utilities for price/time to canvas pixel mapping
 * Handles scaling OHLC data to canvas dimensions with proper axis calculation
 */

/**
 * Calculate Y pixel coordinate from price
 * @param price - Price value to convert
 * @param minPrice - Minimum price visible on chart
 * @param maxPrice - Maximum price visible on chart
 * @param canvasHeight - Height of canvas in pixels
 * @returns Y pixel coordinate (0 = top, canvasHeight = bottom)
 */
export function priceToPixelY(
  price: number,
  minPrice: number,
  maxPrice: number,
  canvasHeight: number
): number {
  if (maxPrice <= minPrice) return canvasHeight / 2;
  const priceRange = maxPrice - minPrice;
  const priceFraction = (price - minPrice) / priceRange;
  // Invert: top of canvas = high price, bottom = low price
  return canvasHeight * (1 - priceFraction);
}

/**
 * Calculate X pixel coordinate from time
 * @param timestamp - Unix timestamp in ms
 * @param minTime - Minimum time (ms) visible on chart
 * @param maxTime - Maximum time (ms) visible on chart
 * @param canvasWidth - Width of canvas in pixels
 * @param candleWidth - Width allocated per candle in pixels
 * @returns X pixel coordinate
 */
export function timeToPixelX(
  timestamp: number,
  minTime: number,
  maxTime: number,
  canvasWidth: number,
  candleWidth: number = 5
): number {
  if (maxTime <= minTime) return canvasWidth / 2;
  const timeRange = maxTime - minTime;
  const timeFraction = (timestamp - minTime) / timeRange;
  return timeFraction * canvasWidth;
}

/**
 * Calculate price range from candle data with padding
 * @param prices - Array of prices (opens, closes, highs, lows)
 * @param paddingPercent - Padding as percentage of range (default 5%)
 * @returns [minPrice, maxPrice]
 */
export function calculatePriceRange(
  prices: number[],
  paddingPercent: number = 5
): [number, number] {
  if (prices.length === 0) return [1.0, 1.1];
  
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice;
  const padding = (range * paddingPercent) / 100;
  
  return [minPrice - padding, maxPrice + padding];
}

/**
 * Calculate time range from candle timestamps with padding
 * @param timestamps - Array of timestamps (ms)
 * @param paddingMs - Padding in milliseconds (default 5% of range)
 * @returns [minTime, maxTime]
 */
export function calculateTimeRange(
  timestamps: number[],
  paddingMs: number = 0
): [number, number] {
  if (timestamps.length === 0) {
    const now = Date.now();
    return [now - 60000, now];
  }
  
  const minTime = Math.min(...timestamps);
  const maxTime = Math.max(...timestamps);
  const range = maxTime - minTime;
  const padding = paddingMs || (range * 5) / 100;
  
  return [minTime - padding, maxTime + padding];
}

/**
 * Normalize rectangle coordinates to ensure positive dimensions
 * Since priceToPixelY inverts the axis (high prices = lower y values),
 * y1 and y2 may be reversed. This helper ensures y is at the top
 * and height is always positive (minimum 1px).
 * 
 * @param y1 - First Y coordinate (often from higher price)
 * @param y2 - Second Y coordinate (often from lower price)
 * @returns { y: topmost y, height: positive height }
 */
export function normalizeRect(y1: number, y2: number): { y: number; height: number } {
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  const height = Math.max(maxY - minY, 1);
  return { y: minY, height };
}
