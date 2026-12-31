/**
 * Easing functions for smooth animations
 */

import { EasingCurve } from '@/src/types/chart';

export type EasingFunction = (t: number) => number;

// Standard easing functions
export const easingFunctions: Record<string, EasingFunction> = {
  linear: (t: number) => t,

  'ease-in': (t: number) => t * t,
  'ease-in-cubic': (t: number) => t * t * t,
  'ease-in-quart': (t: number) => t * t * t * t,
  'ease-in-quint': (t: number) => t * t * t * t * t,

  'ease-out': (t: number) => 1 - (1 - t) * (1 - t),
  'ease-out-cubic': (t: number) => 1 - Math.pow(1 - t, 3),
  'ease-out-quart': (t: number) => 1 - Math.pow(1 - t, 4),
  'ease-out-quint': (t: number) => 1 - Math.pow(1 - t, 5),

  'ease-in-out': (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  'ease-in-out-cubic': (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  'ease-in-out-quart': (t: number) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2,
  'ease-in-out-quint': (t: number) =>
    t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2,
};

/**
 * Cubic Bezier interpolation
 * Based on Kevin Ennis's implementation
 */
function cubicBezier(
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number
): number {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const mt3 = mt2 * mt;
  const t2 = t * t;
  const t3 = t2 * t;

  return mt3 * p0 + 3 * mt2 * t * p1 + 3 * mt * t2 * p2 + t3 * p3;
}

/**
 * Solve cubic bezier for Y given X using Newton-Raphson method
 */
function solveCubicBezierX(
  x1: number,
  x2: number,
  t: number,
  epsilon: number = 1e-6
): number {
  // Initial guess
  let u = t;
  for (let i = 0; i < 6; i++) {
    const f = cubicBezier(0, x1, x2, 1, u) - t;
    const f_prime =
      3 * (1 - u) * (1 - u) * (x1 - 0) +
      6 * (1 - u) * u * (x2 - x1) +
      3 * u * u * (1 - x2);

    if (Math.abs(f_prime) < epsilon) break;
    u = u - f / f_prime;
  }
  return u;
}

/**
 * Apply easing curve to a time value (0-1)
 */
export function interpolateEasing(t: number, easing: EasingCurve): number {
  // Clamp
  t = Math.max(0, Math.min(1, t));

  if (typeof easing === 'string') {
    const fn = easingFunctions[easing] || easingFunctions.linear;
    return fn(t);
  }

  if (easing.type === 'cubic-bezier') {
    // Solve for t on the cubic bezier curve
    const tCurve = solveCubicBezierX(easing.x1, easing.x2, t);
    // Now get Y value
    return cubicBezier(0, easing.y1, easing.y2, 1, tCurve);
  }

  return t;
}

/**
 * Ease a numeric value from start to end over a duration
 */
export function easeValue(
  currentTime: number, // ms
  startTime: number, // ms
  endTime: number, // ms
  startValue: number,
  endValue: number,
  easing: EasingCurve = 'ease-in-out'
): number {
  const duration = endTime - startTime;
  const elapsed = Math.max(0, currentTime - startTime);
  const progress = Math.min(1, elapsed / duration);
  const easedProgress = interpolateEasing(progress, easing);
  return startValue + (endValue - startValue) * easedProgress;
}
