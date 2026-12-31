'use client';

import { Animation, KeyFrame } from '@/lib/types';
import { useState } from 'react';

interface KeyframeEditorProps {
  animation: Animation | null;
  onAddKeyframe?: (time: number, value: any) => void;
  onUpdateKeyframe?: (index: number, keyframe: KeyFrame) => void;
  onDeleteKeyframe?: (index: number) => void;
}

export function KeyframeEditor({
  animation,
  onAddKeyframe,
  onUpdateKeyframe,
  onDeleteKeyframe,
}: KeyframeEditorProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!animation) {
    return (
      <div className="p-4" style={{ color: '#999999' }}>
        No animation selected
      </div>
    );
  }

  return (
    <div
      className="p-4 border-t space-y-3"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      <h3 className="font-bold" style={{ color: '#ffffff' }}>
        Keyframes: {animation.property}
      </h3>

      {/* Keyframe List */}
      <div
        className="space-y-1 max-h-64 overflow-y-auto"
        style={{
          backgroundColor: '#0a0a0a',
          border: '1px solid #333333',
          borderRadius: '4px',
        }}
      >
        {animation.keyframes.map((kf, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 p-2 cursor-pointer transition"
            style={{
              backgroundColor: selectedIndex === idx ? '#2a2a2a' : '#1a1a1a',
              borderLeft: selectedIndex === idx ? '3px solid #cc0000' : 'none',
            }}
            onClick={() => setSelectedIndex(idx)}
          >
            <div className="flex-1 text-xs" style={{ color: '#cccccc' }}>
              <span>t: {kf.time}ms</span>
              <span style={{ color: '#999999' }}> → {JSON.stringify(kf.value)}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteKeyframe?.(idx);
              }}
              className="px-1 text-xs"
              style={{
                backgroundColor: '#cc0000',
                color: '#ffffff',
                border: 'none',
              }}
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Add Keyframe */}
      <button
        onClick={() => {
          const time = Math.round(Date.now() % 10000);
          onAddKeyframe?.(time, 1);
        }}
        className="w-full font-bold py-2 transition"
        style={{
          backgroundColor: '#2a2a2a',
          color: '#ffffff',
          border: '1px solid #333333',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#3a3a3a';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#2a2a2a';
        }}
      >
        + Add Keyframe
      </button>

      {/* Easing */}
      <div>
        <label className="text-sm block mb-1" style={{ color: '#cccccc' }}>
          Easing
        </label>
        <select
          className="w-full px-2 py-1 border"
          style={{
            backgroundColor: '#000000',
            color: '#ffffff',
            borderColor: '#333333',
          }}
        >
          <option>linear</option>
          <option>easeIn</option>
          <option>easeOut</option>
          <option>easeInOut</option>
        </select>
      </div>
    </div>
  );
}
