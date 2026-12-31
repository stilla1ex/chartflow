'use client';

import { Project } from '@/lib/types';
import { useState } from 'react';

interface ExportPanelProps {
  project: Project | null;
  onExport?: (format: string, quality: string) => void;
}

export function ExportPanel({ project, onExport }: ExportPanelProps) {
  const [format, setFormat] = useState<'mp4' | 'gif' | 'png-seq'>('mp4');
  const [quality, setQuality] = useState<'high' | 'medium' | 'low'>('high');
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!project) return;
    setExporting(true);
    
    try {
      // Call export function
      onExport?.(format, quality);
      
      // Show success message
      alert(`Export started: ${format} (${quality} quality)`);
    } catch (error) {
      alert('Export failed: ' + String(error));
    } finally {
      setExporting(false);
    }
  };

  if (!project) {
    return (
      <div className="p-4" style={{ color: '#999999' }}>
        No project loaded
      </div>
    );
  }

  return (
    <div
      className="p-4 border-t"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      <h3
        className="font-bold mb-3"
        style={{ color: '#ffffff' }}
      >
        Export Video
      </h3>

      <div className="space-y-3">
        {/* Format */}
        <div>
          <label
            className="text-sm block mb-1"
            style={{ color: '#cccccc' }}
          >
            Format
          </label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as any)}
            className="w-full px-2 py-1 border"
            style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              borderColor: '#333333',
            }}
          >
            <option value="mp4">MP4 (H.264)</option>
            <option value="gif">GIF Animation</option>
            <option value="png-seq">PNG Sequence</option>
          </select>
        </div>

        {/* Quality */}
        <div>
          <label
            className="text-sm block mb-1"
            style={{ color: '#cccccc' }}
          >
            Quality
          </label>
          <select
            value={quality}
            onChange={(e) => setQuality(e.target.value as any)}
            className="w-full px-2 py-1 border"
            style={{
              backgroundColor: '#000000',
              color: '#ffffff',
              borderColor: '#333333',
            }}
          >
            <option value="low">Low (480p)</option>
            <option value="medium">Medium (720p)</option>
            <option value="high">High (1080p)</option>
          </select>
        </div>

        {/* Export Button */}
        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full font-bold py-2 transition"
          style={{
            backgroundColor: exporting ? '#666666' : '#cc0000',
            color: '#ffffff',
            opacity: exporting ? 0.6 : 1,
            cursor: exporting ? 'not-allowed' : 'pointer',
          }}
          onMouseEnter={(e) => {
            if (!exporting) e.currentTarget.style.backgroundColor = '#ff0000';
          }}
          onMouseLeave={(e) => {
            if (!exporting) e.currentTarget.style.backgroundColor = '#cc0000';
          }}
        >
          {exporting ? 'Exporting...' : 'Export'}
        </button>

        <p
          className="text-xs"
          style={{ color: '#666666' }}
        >
          Remotion-powered export. Requires FFmpeg.
        </p>
      </div>
    </div>
  );
}
