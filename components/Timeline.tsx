'use client';

import { Project } from '@/lib/types';
import { useState } from 'react';

interface TimelineProps {
  project: Project | null;
  currentTime: number;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onSeek: (time: number) => void;
  onSpeedChange: (speed: number) => void;
}

export function Timeline({
  project,
  currentTime,
  isPlaying,
  onPlay,
  onPause,
  onSeek,
  onSpeedChange,
}: TimelineProps) {
  const [speed, setSpeed] = useState(1);

  if (!project) {
    return (
      <div
        className="h-32 border-t p-4"
        style={{
          backgroundColor: '#1a1a1a',
          borderColor: '#333333',
        }}
      >
        <p style={{ color: '#cccccc' }} className="text-sm">
          No project loaded
        </p>
      </div>
    );
  }

  const duration = project.timeline.duration;
  const progress = (currentTime / duration) * 100;

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const milliseconds = Math.floor(ms % 1000 / 10);
    return `${seconds}:${milliseconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className="h-32 border-t p-4 flex flex-col"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      {/* Controls */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={isPlaying ? onPause : onPlay}
          className="font-medium py-2 px-4 transition"
          style={{
            backgroundColor: '#cc0000',
            color: '#ffffff',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#ff0000';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#cc0000';
          }}
        >
          {isPlaying ? 'PAUSE' : 'PLAY'}
        </button>

        <button
          onClick={() => {
            onSeek(0);
            if (isPlaying) onPause();
          }}
          className="font-medium py-2 px-4 transition border"
          style={{
            backgroundColor: '#2a2a2a',
            color: '#ffffff',
            borderColor: '#333333',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#3a3a3a';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2a2a';
          }}
        >
          STOP
        </button>

        <div className="flex items-center gap-2">
          <label className="text-sm" style={{ color: '#cccccc' }}>
            Speed:
          </label>
          <select
            value={speed}
            onChange={(e) => {
              const newSpeed = parseFloat(e.target.value);
              setSpeed(newSpeed);
              onSpeedChange(newSpeed);
            }}
            className="text-sm border"
            style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              borderColor: '#333333',
              padding: '6px 8px',
            }}
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
        </div>

        <div className="flex-1 text-right text-sm" style={{ color: '#999999' }}>
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>

      {/* Timeline bar */}
      <div className="flex-1">
        <div
          className="h-16 relative cursor-pointer overflow-hidden border"
          style={{
            backgroundColor: '#000000',
            borderColor: '#333333',
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const percent = x / rect.width;
            const newTime = percent * duration;
            onSeek(newTime);
          }}
        >
          {/* Tracks info */}
          <div
            className="text-xs p-2"
            style={{ color: '#999999' }}
          >
            {project.candles.length > 0 && (
              <div className="mb-1">
                {project.candles.length} candles
              </div>
            )}
            {project.drawings.length > 0 && (
              <div>
                {project.drawings.length} drawings
              </div>
            )}
          </div>

          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-1 pointer-events-none"
            style={{
              backgroundColor: '#cc0000',
              left: `${progress}%`,
              transform: 'translateX(-50%)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
