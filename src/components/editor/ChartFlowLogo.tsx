'use client';

import React from 'react';

/**
 * ChartFlow logo — inline SVG, no external file dependency.
 * A teal OHLC candlestick mark inside a dark rounded square tile.
 */
export function ChartFlowLogo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Tile background */}
      <rect width="32" height="32" rx="7" fill="#12302F" />

      {/* Left bullish candle */}
      {/* Wick */}
      <line x1="9" y1="7"  x2="9" y2="25" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
      {/* Body */}
      <rect x="6.5" y="12" width="5" height="8" rx="1" fill="#2DD4BF" />

      {/* Right bearish candle */}
      {/* Wick */}
      <line x1="21" y1="6"  x2="21" y2="26" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
      {/* Body (open higher than close = bearish, body goes down) */}
      <rect x="18.5" y="10" width="5" height="9" rx="1" fill="#12302F" stroke="#2DD4BF" strokeWidth="1.5" />

      {/* Center micro candle / connecting bar */}
      <line x1="15" y1="10" x2="15" y2="22" stroke="#2DD4BF" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="13" y="13" width="4" height="6" rx="0.8" fill="#2DD4BF" opacity="0.7" />
    </svg>
  );
}
