'use client';

import { forwardRef, useEffect, useRef, useState } from 'react';
import { Project } from '@/lib/types';
import { renderChart } from '@/lib/canvas/renderer';
import { AnimationController, getAnimationValuesAtTime } from '@/lib/animation/engine';

interface CanvasProps {
  project: Project | null;
  isPlaying: boolean;
  playbackSpeed: number;
  onTimeUpdate?: (time: number) => void;
  onClick?: (e: React.MouseEvent<HTMLCanvasElement>) => void;
}

export const Canvas = forwardRef<HTMLCanvasElement, CanvasProps>(
  ({ project, isPlaying, playbackSpeed, onTimeUpdate, onClick }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const controllerRef = useRef<AnimationController | null>(null);
    const [animationValues, setAnimationValues] = useState<Map<string, any>>(
      new Map()
    );

    // Merge refs
    useEffect(() => {
      if (typeof ref === 'function') {
        ref(canvasRef.current);
      } else if (ref) {
        ref.current = canvasRef.current;
      }
    }, [ref]);

    useEffect(() => {
      if (!project || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Create animation controller
      const controller = new AnimationController(project, (values, time) => {
        setAnimationValues(values);
        onTimeUpdate?.(time);
      });

      controllerRef.current = controller;

      if (isPlaying) {
        controller.setPlaybackSpeed(playbackSpeed);
        controller.play();
      } else {
        controller.pause();
      }

      return () => {
        controller.pause();
      };
    }, [project, isPlaying, playbackSpeed, onTimeUpdate]);

    // Render loop
    useEffect(() => {
      if (!canvasRef.current || !project) return;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const render = () => {
        renderChart(ctx, canvas, project, animationValues);
        requestAnimationFrame(render);
      };

      const frameId = requestAnimationFrame(render);
      return () => cancelAnimationFrame(frameId);
    }, [project, animationValues]);

    if (!project) {
      return (
        <div
          className="flex items-center justify-center w-full h-full"
          style={{ backgroundColor: '#000000' }}
        >
          <p style={{ color: '#999999' }}>No project loaded</p>
        </div>
      );
    }

    return (
      <canvas
        ref={canvasRef}
        width={project.canvas.width}
        height={project.canvas.height}
        onClick={onClick}
        style={{
          border: '2px solid #333333',
          display: 'block',
          margin: '0 auto',
          maxWidth: '100%',
          height: 'auto',
          cursor: 'crosshair',
        }}
      />
    );
  }
);
