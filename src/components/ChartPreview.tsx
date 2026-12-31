'use client';

import React from 'react';
import { theme } from '@/src/styles/theme';

interface ChartPreviewProps {
  candles: Array<[number, number, number, number, number]>; // [x, openY, closeY, highY, lowY]
  selectedCandleIndex?: number;
  currentTime: number;
}

export function ChartPreview({ candles, selectedCandleIndex, currentTime }: ChartPreviewProps) {
  const frameWidth = 341;
  const frameHeight = 604;
  const svgViewBoxWidth = 182;
  const svgViewBoxHeight = 322;

  return (
    <div
      style={{
        position: 'relative',
        width: frameWidth,
        height: frameHeight,
        border: `1px solid ${theme.colors.border}`,
        backgroundColor: theme.colors.canvasBg,
        borderRadius: '2px',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox={`0 0 ${svgViewBoxWidth} ${svgViewBoxHeight}`}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      >
        {/* Background */}
        <rect width={svgViewBoxWidth} height={svgViewBoxHeight} fill={theme.colors.canvasBg} />

        {/* Frame badge */}
        <text
          x="3"
          y="12"
          fontSize="8"
          fill={theme.colors.muted}
          fontFamily={theme.typography.fontFamily}
        >
          1080 × 1920 (9:16)
        </text>

        {/* Price axis labels (right) */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
          const price = 1.091 - (i * 0.001);
          const y = 26 + i * 30;
          return (
            <text
              key={`price-${i}`}
              x="156"
              y={y + 3}
              fontSize="8"
              fill={theme.colors.muted}
              fontFamily={theme.typography.monoFamily}
              textAnchor="end"
            >
              {price.toFixed(5)}
            </text>
          );
        })}

        {/* Grid lines */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
          const y = 26 + i * 30;
          return (
            <line
              key={`grid-${i}`}
              x1="10"
              y1={y}
              x2="155"
              y2={y}
              stroke={theme.colors.border}
              strokeWidth="0.5"
              opacity="0.3"
            />
          );
        })}

        {/* Candles */}
        {candles.map((candle, idx) => {
          const [x, openY, closeY, highY, lowY] = candle;
          const isBullish = closeY < openY; // Green if close < open (up)
          const color = isBullish ? theme.colors.bullish : theme.colors.bearish;
          const isSelected = idx === selectedCandleIndex;

          const bodyTop = Math.min(openY, closeY);
          const bodyBottom = Math.max(openY, closeY);
          const bodyHeight = Math.max(1, bodyBottom - bodyTop);

          return (
            <g key={`candle-${idx}`}>
              {/* Wick */}
              <line x1={x + 1.75} y1={highY} x2={x + 1.75} y2={lowY} stroke={color} strokeWidth="0.5" />

              {/* Body */}
              <rect
                x={x}
                y={bodyTop}
                width="3.5"
                height={bodyHeight}
                fill={color}
                stroke={isSelected ? theme.colors.primary : color}
                strokeWidth={isSelected ? '0.5' : '0'}
              />
            </g>
          );
        })}

        {/* Selection box around candle 14 */}
        {selectedCandleIndex === 14 && (
          <g>
            <rect
              x="85"
              y="138"
              width="16"
              height="48"
              fill="none"
              stroke={theme.colors.primary}
              strokeWidth="0.5"
            />
            {/* Corners */}
            {[
              [85, 138],
              [101, 138],
              [85, 186],
              [101, 186],
            ].map((corner, i) => (
              <rect
                key={`corner-${i}`}
                x={corner[0] - 1}
                y={corner[1] - 1}
                width="2"
                height="2"
                fill={theme.colors.primary}
              />
            ))}
          </g>
        )}

        {/* Buy-side Liquidity (BSL) line */}
        <line
          x1="48"
          y1="80"
          x2="82"
          y2="80"
          stroke={theme.colors.muted}
          strokeWidth="0.5"
          strokeDasharray="2,2"
        />
        <text x="64" y="72" fontSize="8" fill={theme.colors.muted} fontFamily={theme.typography.fontFamily} textAnchor="middle">
          Buy-side Liquidity (BSL)
        </text>

        {/* Short Position Zone (red) */}
        <rect
          x="97"
          y="100"
          width="48"
          height="70"
          fill={theme.colors.bearish}
          opacity="0.1"
        />
        <line x1="97" y1="128" x2="145" y2="128" stroke={theme.colors.bearish} strokeWidth="0.5" opacity="0.5" />
        <text
          x="120"
          y="115"
          fontSize="8"
          fill={theme.colors.bearish}
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          Short Position
        </text>

        {/* Long Position Zone (green) */}
        <rect x="97" y="170" width="48" height="54" fill={theme.colors.bullish} opacity="0.1" />

        {/* FVG Box */}
        <rect
          x="102"
          y="141"
          width="48"
          height="21"
          fill={theme.colors.fvgBg}
          stroke={theme.colors.fvgBg}
          strokeWidth="0.5"
        />
        <text
          x="126"
          y="149"
          fontSize="8"
          fontWeight="600"
          fill="#000000"
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          FVG
        </text>
        <text
          x="126"
          y="156"
          fontSize="7"
          fill="#000000"
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          (Fair Value Gap)
        </text>

        {/* Liquidity Sweep annotation */}
        <text
          x="57"
          y="158"
          fontSize="8"
          fill={theme.colors.bearish}
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          Liquidity Sweep
        </text>
        {/* Arrow */}
        <line x1="54" y1="151" x2="63" y2="135" stroke={theme.colors.bearish} strokeWidth="0.5" />
        <polygon
          points="63,135 61,139 65,138"
          fill={theme.colors.bearish}
        />

        {/* MSS Line (dashed) */}
        <line
          x1="8"
          y1="175"
          x2="101"
          y2="175"
          stroke={theme.colors.muted}
          strokeWidth="0.5"
          strokeDasharray="2,2"
        />
        <text
          x="52"
          y="174"
          fontSize="8"
          fill={theme.colors.muted}
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          MSS
        </text>
        <text
          x="52"
          y="182"
          fontSize="7"
          fill={theme.colors.muted}
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          (Market Structure Shift)
        </text>

        {/* Tooltip */}
        <rect x="35" y="191" width="115" height="13" fill="#000000" rx="2" />
        <text
          x="92"
          y="198"
          fontSize="7"
          fill={theme.colors.secondary}
          fontFamily={theme.typography.fontFamily}
          textAnchor="middle"
        >
          Candle #14 (Bearish Displacement)
        </text>

        {/* Time axis */}
        <line x1="10" y1="310" x2="155" y2="310" stroke={theme.colors.border} strokeWidth="0.5" />
        <text x="31" y="318" fontSize="8" fill={theme.colors.muted} fontFamily={theme.typography.monoFamily} textAnchor="middle">
          09:00
        </text>
        <text x="80" y="318" fontSize="8" fill={theme.colors.muted} fontFamily={theme.typography.monoFamily} textAnchor="middle">
          09:30
        </text>
        <text x="129" y="318" fontSize="8" fill={theme.colors.muted} fontFamily={theme.typography.monoFamily} textAnchor="middle">
          12:30
        </text>
      </svg>
    </div>
  );
}
