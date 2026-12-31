/**
 * Drawing Tools Implementation
 * Handles logic for all drawing operations
 */

import { DrawingObject } from '../types';
import { generateId } from '../utils/id';

export interface DrawingToolState {
  isDrawing: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

export class DrawingToolManager {
  private state: DrawingToolState = {
    isDrawing: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
  };

  startDrawing(x: number, y: number): void {
    this.state.isDrawing = true;
    this.state.startX = x;
    this.state.startY = y;
    this.state.currentX = x;
    this.state.currentY = y;
  }

  updateDrawing(x: number, y: number): void {
    if (this.state.isDrawing) {
      this.state.currentX = x;
      this.state.currentY = y;
    }
  }

  endDrawing(): DrawingToolState | null {
    if (!this.state.isDrawing) return null;

    const result = { ...this.state };
    this.state.isDrawing = false;
    return result;
  }

  getState(): DrawingToolState {
    return this.state;
  }

  isCurrentlyDrawing(): boolean {
    return this.state.isDrawing;
  }
}

/**
 * Create a trendline drawing object
 */
export function createTrendline(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  color: string = '#cc0000'
): DrawingObject {
  return {
    id: generateId(),
    type: 'trendline',
    position: { x: startX, y: startY },
    dimensions: {
      width: endX - startX,
      height: endY - startY,
    },
    color,
    borderWidth: 2,
    opacity: 1,
    rotation: 0,
    animations: [],
  };
}

/**
 * Create a horizontal line drawing object
 */
export function createHorizontalLine(
  x: number,
  y: number,
  length: number,
  color: string = '#cc0000'
): DrawingObject {
  return {
    id: generateId(),
    type: 'hline',
    position: { x, y },
    dimensions: { width: length, height: 0 },
    color,
    borderWidth: 1,
    opacity: 1,
    rotation: 0,
    animations: [],
  };
}

/**
 * Create a vertical line drawing object
 */
export function createVerticalLine(
  x: number,
  y: number,
  length: number,
  color: string = '#cc0000'
): DrawingObject {
  return {
    id: generateId(),
    type: 'vline',
    position: { x, y },
    dimensions: { width: 0, height: length },
    color,
    borderWidth: 1,
    opacity: 1,
    rotation: 0,
    animations: [],
  };
}

/**
 * Create a rectangle/zone drawing object
 */
export function createRectangle(
  x: number,
  y: number,
  width: number,
  height: number,
  color: string = 'rgba(204, 0, 0, 0.1)'
): DrawingObject {
  return {
    id: generateId(),
    type: 'rectangle',
    position: { x, y },
    dimensions: { width, height },
    color,
    borderWidth: 1,
    opacity: 0.3,
    rotation: 0,
    animations: [],
  };
}

/**
 * Create a text annotation
 */
export function createText(
  x: number,
  y: number,
  content: string,
  color: string = '#ffffff'
): DrawingObject {
  return {
    id: generateId(),
    type: 'text',
    position: { x, y },
    dimensions: { width: 100, height: 20 },
    color,
    borderWidth: 0,
    opacity: 1,
    rotation: 0,
    animations: [],
    content,
  };
}

/**
 * Create an arrow drawing object
 */
export function createArrow(
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  color: string = '#cc0000'
): DrawingObject {
  return {
    id: generateId(),
    type: 'arrow',
    position: { x: startX, y: startY },
    dimensions: {
      width: endX - startX,
      height: endY - startY,
    },
    color,
    borderWidth: 2,
    opacity: 1,
    rotation: 0,
    animations: [],
  };
}

/**
 * Create a circle drawing object
 */
export function createCircle(
  centerX: number,
  centerY: number,
  radius: number,
  color: string = '#cc0000'
): DrawingObject {
  return {
    id: generateId(),
    type: 'circle',
    position: { x: centerX - radius, y: centerY - radius },
    dimensions: { width: radius * 2, height: radius * 2 },
    color,
    borderWidth: 2,
    opacity: 1,
    rotation: 0,
    animations: [],
  };
}
