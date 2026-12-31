/**
 * Animation Engine for ChartFlow
 * Handles timeline playback and keyframe interpolation
 */

import { Project, Animation, KeyFrame } from '../types';

/**
 * Easing functions
 */
export const easingFunctions = {
  linear: (t: number) => t,
  easeIn: (t: number) => t * t,
  easeOut: (t: number) => t * (2 - t),
  easeInOut: (t: number) =>
    t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  custom: (t: number, cp: [number, number, number, number]) => {
    // Cubic Bezier approximation
    return t;
  },
};

/**
 * Apply easing to a value between 0 and 1
 */
export function applyEasing(
  progress: number,
  easing: string,
  customBezier?: [number, number, number, number]
): number {
  const easingFn =
    (easingFunctions as any)[easing] || easingFunctions.linear;
  return Math.min(1, Math.max(0, easingFn(progress, customBezier)));
}

/**
 * Interpolate between two keyframe values
 */
export function interpolateValue(
  value1: any,
  value2: any,
  progress: number
): any {
  if (typeof value1 === 'number' && typeof value2 === 'number') {
    return value1 + (value2 - value1) * progress;
  }
  if (typeof value1 === 'string') {
    return progress < 0.5 ? value1 : value2;
  }
  return value2;
}

/**
 * Get animated value at a specific time
 */
export function getAnimatedValue(
  animation: Animation,
  currentTime: number
): any {
  if (animation.keyframes.length === 0) return null;

  const keyframes = animation.keyframes.sort((a, b) => a.time - b.time);

  // Before first keyframe
  if (currentTime < keyframes[0].time) {
    return keyframes[0].value;
  }

  // After last keyframe
  if (currentTime > keyframes[keyframes.length - 1].time) {
    return keyframes[keyframes.length - 1].value;
  }

  // Find surrounding keyframes
  let kf1 = keyframes[0];
  let kf2 = keyframes[keyframes.length - 1];

  for (let i = 0; i < keyframes.length - 1; i++) {
    if (keyframes[i].time <= currentTime && currentTime <= keyframes[i + 1].time) {
      kf1 = keyframes[i];
      kf2 = keyframes[i + 1];
      break;
    }
  }

  // If at exact keyframe time
  if (currentTime === kf1.time) return kf1.value;
  if (currentTime === kf2.time) return kf2.value;

  // Interpolate
  const range = kf2.time - kf1.time;
  const progress = (currentTime - kf1.time) / range;
  const easedProgress = applyEasing(progress, kf2.easing, kf2.customBezier);

  return interpolateValue(kf1.value, kf2.value, easedProgress);
}

/**
 * Calculate all animation values at a specific time
 */
export function getAnimationValuesAtTime(
  project: Project,
  currentTime: number
): Map<string, any> {
  const values = new Map<string, any>();

  if (!project.timeline) return values;

  project.timeline.tracks.forEach((track) => {
    track.animations.forEach((animation) => {
      if (currentTime >= animation.startTime && currentTime <= animation.endTime) {
        const value = getAnimatedValue(animation, currentTime - animation.startTime);
        values.set(`${animation.objectId}-${animation.property}`, value);
      }
    });
  });

  return values;
}

/**
 * Animation controller
 */
export class AnimationController {
  private project: Project;
  private currentTime: number = 0;
  private isPlaying: boolean = false;
  private playbackSpeed: number = 1;
  private frameId: number | null = null;
  private lastFrameTime: number = 0;
  private onFrame: (values: Map<string, any>, time: number) => void;

  constructor(
    project: Project,
    onFrame: (values: Map<string, any>, time: number) => void
  ) {
    this.project = project;
    this.onFrame = onFrame;
  }

  play(): void {
    this.isPlaying = true;
    this.lastFrameTime = Date.now();
    this.update();
  }

  pause(): void {
    this.isPlaying = false;
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  stop(): void {
    this.pause();
    this.currentTime = 0;
    this.onFrame(getAnimationValuesAtTime(this.project, 0), 0);
  }

  seek(time: number): void {
    this.currentTime = Math.max(0, Math.min(time, this.project.timeline.duration));
    this.onFrame(
      getAnimationValuesAtTime(this.project, this.currentTime),
      this.currentTime
    );
  }

  setPlaybackSpeed(speed: number): void {
    this.playbackSpeed = Math.max(0.5, Math.min(2, speed));
  }

  private update = (): void => {
    if (!this.isPlaying) return;

    const now = Date.now();
    const deltaTime = now - this.lastFrameTime;
    this.lastFrameTime = now;

    this.currentTime += deltaTime * this.playbackSpeed;

    // Loop when reaching end
    if (this.currentTime >= this.project.timeline.duration) {
      this.currentTime = 0;
    }

    this.onFrame(
      getAnimationValuesAtTime(this.project, this.currentTime),
      this.currentTime
    );

    this.frameId = requestAnimationFrame(this.update);
  };

  getCurrentTime(): number {
    return this.currentTime;
  }

  getDuration(): number {
    return this.project.timeline.duration;
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

/**
 * Create animation from properties
 */
export function createAnimation(
  objectId: string,
  property: string,
  keyframes: Array<{ time: number; value: any }>
): Animation {
  return {
    id: `anim-${objectId}-${property}-${Date.now()}`,
    objectId,
    property: property as any,
    keyframes: keyframes.map((kf) => ({
      time: kf.time,
      value: kf.value,
      easing: 'linear',
    })),
    startTime: keyframes[0]?.time || 0,
    endTime: keyframes[keyframes.length - 1]?.time || 1000,
    duration: (keyframes[keyframes.length - 1]?.time || 1000) - (keyframes[0]?.time || 0),
  };
}
