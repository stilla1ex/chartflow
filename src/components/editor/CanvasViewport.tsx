'use client';

import React, { useEffect, useRef } from 'react';
import { useChartStore } from '@/src/store/useChartStore';

const styles = `
  .canvas-viewport-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background-color: #0A0D13;
    position: relative;
  }

  .canvas-top-info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 28px;
    padding: 0 16px;
    border-bottom: 1px solid #1A1F2E;
    background-color: #0D1018;
    font-size: 10px;
    color: #7C8FA3;
    font-family: 'JetBrains Mono', monospace;
  }

  .canvas-wrapper {
    display: flex;
    flex: 1;
    overflow: hidden;
    position: relative;
  }

  .canvas-left-axis {
    width: 50px;
    background-color: #0A0D13;
    border-right: 1px solid #1A1F2E;
    display: flex;
    flex-direction: column-reverse;
    padding: 8px 0;
    overflow: hidden;
    gap: 1px;
  }

  .price-tick {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #7C8FA3;
    text-align: right;
    padding-right: 8px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  .canvas-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background-color: #0A0D13;
  }

  .canvas-chart {
    flex: 1;
    position: relative;
    overflow: hidden;
  }

  .canvas-chart canvas {
    display: block;
    width: 100%;
    height: 100%;
    background-color: #0A0D13;
  }

  .canvas-overlay {
    position: absolute;
    top: 12px;
    left: 12px;
    background-color: rgba(10, 13, 19, 0.7);
    border: 1px solid #1A1F2E;
    border-radius: 3px;
    padding: 4px 8px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #9BA5B8;
    pointer-events: none;
    backdrop-filter: blur(2px);
  }

  .canvas-timecode {
    position: absolute;
    bottom: 44px;
    left: 50%;
    transform: translateX(-50%);
    background-color: rgba(10, 13, 19, 0.85);
    border: 1px solid #2DD4BF;
    border-radius: 4px;
    padding: 6px 12px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 11px;
    font-weight: 500;
    color: #E2E8F0;
    pointer-events: none;
    box-shadow: 0 4px 12px rgba(45, 212, 191, 0.1);
  }

  .canvas-bottom-axis {
    height: 28px;
    background-color: #0D1018;
    border-top: 1px solid #1A1F2E;
    display: flex;
    align-items: center;
    padding: 0;
    overflow: hidden;
    margin-left: 50px;
  }

  .time-tick {
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #7C8FA3;
    min-width: 60px;
    text-align: center;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border-right: 1px solid #1A1F2E;
  }

  .time-tick:last-child {
    border-right: none;
  }
`;

interface CanvasPoint {
  x: number;
  y: number;
}

export function CanvasViewport() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Store subscriptions
  const currentProject = useChartStore((state) => state.currentProject);
  const currentTime = useChartStore((state) => state.currentTime);

  useEffect(() => {
    if (!canvasRef.current || !currentProject) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match container
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    }

    const width = canvas.width / (window.devicePixelRatio || 1);
    const height = canvas.height / (window.devicePixelRatio || 1);

    // Get candles
    const candleTrack = currentProject.tracks.find((t) => t.type === 'candles');
    const candles = candleTrack?.candles || [];

    if (candles.length === 0) {
      ctx.fillStyle = '#0A0D13';
      ctx.fillRect(0, 0, width, height);
      return;
    }

    // Calculate price range
    const prices = candles.flatMap((c) => [c.open, c.close, c.high, c.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    const paddedMin = minPrice - priceRange * 0.15;
    const paddedMax = maxPrice + priceRange * 0.15;

    // Chart dimensions - centered in canvas
    const chartLeft = 0;
    const chartTop = 0;
    const chartWidth = width;
    const chartHeight = height;
    const candleWidth = 16;
    const candleGap = 4;
    
    // Calculate total candle width
    const totalCandleWidth = candles.length * (candleWidth + candleGap);
    const startX = (width - totalCandleWidth) / 2; // Center horizontally

    // Clear background
    ctx.fillStyle = '#0A0D13';
    ctx.fillRect(0, 0, width, height);

    // Draw subtle grid
    ctx.strokeStyle = 'rgba(26, 31, 46, 0.5)';
    ctx.lineWidth = 0.5;
    const gridLevels = 8;
    for (let i = 0; i <= gridLevels; i++) {
      const y = (chartHeight / gridLevels) * i;
      ctx.beginPath();
      ctx.moveTo(chartLeft, y);
      ctx.lineTo(chartLeft + chartWidth, y);
      ctx.stroke();
    }

    // Helper to convert price to Y coordinate
    const priceToY = (price: number): number => {
      return chartHeight - ((price - paddedMin) / (paddedMax - paddedMin)) * chartHeight;
    };

    // Draw candles
    candles.forEach((candle, idx) => {
      const x = startX + idx * (candleWidth + candleGap) + (candleWidth + candleGap) / 2;

      const openY = priceToY(candle.open);
      const closeY = priceToY(candle.close);
      const highY = priceToY(candle.high);
      const lowY = priceToY(candle.low);

      const isBullish = candle.close >= candle.open;
      const bodyTop = Math.min(openY, closeY);
      const bodyBottom = Math.max(openY, closeY);
      const bodyHeight = bodyBottom - bodyTop;

      // Draw wick
      ctx.strokeStyle = isBullish ? '#10B981' : '#EF4444';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Draw body
      ctx.fillStyle = isBullish ? '#10B981' : '#EF4444';
      ctx.globalAlpha = 0.9;
      if (bodyHeight > 1) {
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, Math.max(bodyHeight, 1));
      } else {
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, 1);
      }
      ctx.globalAlpha = 1;
    });

    // Draw annotations if any
    const annotationTrack = currentProject.tracks.find((t) => t.type === 'annotations');
    if (annotationTrack?.annotations) {
      annotationTrack.annotations.forEach((annotation) => {
        const [startIdx, endIdx] = annotation.candleIndices;
        const annoStartX = startX + startIdx * (candleWidth + candleGap);
        const annoEndX = startX + (endIdx + 1) * (candleWidth + candleGap);
        const annWidth = annoEndX - annoStartX;

        ctx.fillStyle = annotation.color;
        ctx.globalAlpha = annotation.opacity;
        ctx.fillRect(annoStartX, 0, annWidth, chartHeight);
        ctx.globalAlpha = 1;

        // Label
        ctx.fillStyle = annotation.color;
        ctx.font = 'bold 11px Inter';
        ctx.globalAlpha = 0.7;
        ctx.fillText(annotation.label, annoStartX + 6, 20);
        ctx.globalAlpha = 1;
      });
    }

  }, [currentProject, currentTime]);

  if (!currentProject) return null;

  const candleTrack = currentProject.tracks.find((t) => t.type === 'candles');
  const candles = candleTrack?.candles || [];
  const prices = candles.length > 0 ? candles.flatMap((c) => [c.open, c.close, c.high, c.low]) : [];
  const minPrice = prices.length > 0 ? Math.min(...prices) : 1.0800;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 1.0900;
  const priceRange = maxPrice - minPrice;
  const paddedMin = minPrice - priceRange * 0.15;
  const paddedMax = maxPrice + priceRange * 0.15;

  // Generate price labels
  const priceLabels: number[] = [];
  for (let i = 0; i <= 7; i++) {
    priceLabels.push(paddedMin + (priceRange * 1.3 * i) / 7);
  }

  // Generate time labels
  const timeLabels = ['09:00', '09:30', '10:00', '10:30', '11:00', '12:30'];

  const formatTimecode = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
  };

  return (
    <>
      <style>{styles}</style>
      <div className="canvas-viewport-container">
        {/* Top info bar */}
        <div className="canvas-top-info">
          <span>1960 × 1920 (9:16)</span>
        </div>

        {/* Canvas with axes */}
        <div className="canvas-wrapper">
          {/* Left price axis */}
          <div className="canvas-left-axis">
            {priceLabels.map((price, i) => (
              <div key={i} className="price-tick">
                {price.toFixed(5)}
              </div>
            ))}
          </div>

          {/* Center canvas */}
          <div className="canvas-main">
            <div className="canvas-chart" ref={containerRef}>
              <canvas
                ref={canvasRef}
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'block',
                }}
              />

              {/* Resolution overlay */}
              <div className="canvas-overlay">
                1960 × 1920 (9:16)
              </div>

              {/* Timecode overlay */}
              <div className="canvas-timecode">
                {formatTimecode(currentTime)} / {formatTimecode(currentProject.settings.duration)}
              </div>
            </div>

            {/* Bottom time axis */}
            <div className="canvas-bottom-axis">
              {timeLabels.map((time, i) => (
                <div key={i} className="time-tick">
                  {time}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
