'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

interface CandleSelectionPopupProps {
  candleId: string;
  trackId: string;
  position: { x: number; y: number };
  onClose: () => void;
}

/**
 * Draggable popup for editing selected candle properties
 * - Positioned beside the selected candle
 * - Shows duplicate/delete buttons
 * - Shows body/wick colors, thickness, opacity
 * - Shows OHLC values for precision editing
 * - Debounces updates to create one undo step per interaction
 */
export function CandleSelectionPopup({ candleId, trackId, position, onClose }: CandleSelectionPopupProps) {
  const updateCandle = useChartStore((s) => s.updateCandle);
  const deleteCandle = useChartStore((s) => s.deleteCandle);
  const addCandles = useChartStore((s) => s.addCandles);
  const currentProject = useChartStore((s) => s.currentProject);

  // Find the candle
  const candle = currentProject?.tracks
    .find(t => t.id === trackId)
    ?.candles?.find(c => c.id === candleId);

  // Local state for immediate UI updates
  const [wickColor, setWickColor] = useState('#E0E0E0');
  const [bodyColor, setBodyColor] = useState('#26A69A');
  const [wickThickness, setWickThickness] = useState(1.2);
  const [wickOpacity, setWickOpacity] = useState(1);
  const [open, setOpen] = useState('');
  const [high, setHigh] = useState('');
  const [low, setLow] = useState('');
  const [close, setClose] = useState('');

  // Dragging state
  const [isDragging, setIsDragging] = useState(false);
  const [popupPosition, setPopupPosition] = useState(position);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const popupRef = useRef<HTMLDivElement>(null);

  // Refs for debouncing
  const updateTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingUpdatesRef = useRef<any>({});

  // Sync local state when candle changes
  useEffect(() => {
    if (candle) {
      const savedCandle = candle as typeof candle & { colors?: { body: string; wick: string }; wickThickness?: number; wickOpacity?: number };
      const bullish = candle.close >= candle.open;
      setWickColor(savedCandle.colors?.wick || (bullish ? '#26A69A' : '#EF4444'));
      setBodyColor(savedCandle.colors?.body || (bullish ? '#26A69A' : '#EF4444'));
      setWickThickness(savedCandle.wickThickness ?? 1.2);
      setWickOpacity(savedCandle.wickOpacity ?? 1);
      setOpen(candle.open.toFixed(5));
      setHigh(candle.high.toFixed(5));
      setLow(candle.low.toFixed(5));
      setClose(candle.close.toFixed(5));
    }
  }, [candle]);

  // Update popup position when prop changes
  useEffect(() => {
    setPopupPosition(position);
  }, [position]);

  // Debounced update function - commits changes to store after 300ms of inactivity
  const scheduleUpdate = useCallback(() => {
    if (updateTimerRef.current) {
      clearTimeout(updateTimerRef.current);
    }

    updateTimerRef.current = setTimeout(() => {
      if (Object.keys(pendingUpdatesRef.current).length > 0) {
        updateCandle(trackId, candleId, pendingUpdatesRef.current);
        pendingUpdatesRef.current = {};
      }
    }, 300);
  }, [trackId, candleId, updateCandle]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (updateTimerRef.current) {
        clearTimeout(updateTimerRef.current);
        // Flush any pending updates
        if (Object.keys(pendingUpdatesRef.current).length > 0) {
          updateCandle(trackId, candleId, pendingUpdatesRef.current);
        }
      }
    };
  }, [trackId, candleId, updateCandle]);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.popup-header')) {
      setIsDragging(true);
      setDragOffset({
        x: e.clientX - popupPosition.x,
        y: e.clientY - popupPosition.y,
      });
      e.preventDefault();
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPopupPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const handleWickColorChange = (color: string) => {
    setWickColor(color);
    pendingUpdatesRef.current = {
      ...pendingUpdatesRef.current,
      colors: {
        wick: color,
        body: pendingUpdatesRef.current.colors?.body || bodyColor,
      },
    };
    scheduleUpdate();
  };

  const handleBodyColorChange = (color: string) => {
    setBodyColor(color);
    pendingUpdatesRef.current = {
      ...pendingUpdatesRef.current,
      colors: {
        wick: pendingUpdatesRef.current.colors?.wick || wickColor,
        body: color,
      },
    };
    scheduleUpdate();
  };

  const handleWickThicknessChange = (value: number) => {
    setWickThickness(value);
    pendingUpdatesRef.current = {
      ...pendingUpdatesRef.current,
      wickThickness: value,
    };
    scheduleUpdate();
  };

  const handleWickOpacityChange = (value: number) => {
    setWickOpacity(value);
    pendingUpdatesRef.current = {
      ...pendingUpdatesRef.current,
      wickOpacity: value,
    };
    scheduleUpdate();
  };

  const handleOHLCChange = (field: 'open' | 'high' | 'low' | 'close', value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      updateCandle(trackId, candleId, { [field]: numValue });
    }
  };

  const handleDuplicate = () => {
    if (candle) {
      const duplicate = { ...candle, id: `candle-${Date.now()}` };
      addCandles(trackId, [duplicate]);
    }
  };

  const handleDelete = () => {
    deleteCandle(trackId, candleId);
    onClose();
  };

  if (!candle) return null;

  return (
    <>
      <style>{css}</style>
      <div 
        ref={popupRef}
        className="selection-popup"
        style={{
          left: `${popupPosition.x}px`,
          top: `${popupPosition.y}px`,
          cursor: isDragging ? 'grabbing' : 'default',
        }}
        onMouseDown={handleMouseDown}
      >
        <div className="popup-header" style={{ cursor: 'grab' }}>
          Candle Properties
        </div>

        <div className="popup-content">
          {/* Actions */}
          <div className="popup-actions">
            <button className="popup-action-btn" onClick={handleDuplicate} title="Duplicate">
              <Copy size={14} />
              Duplicate
            </button>
            <button className="popup-action-btn popup-action-btn-danger" onClick={handleDelete} title="Delete">
              <Trash2 size={14} />
              Delete
            </button>
          </div>

          {/* Body Color */}
          <div className="popup-field">
            <label className="popup-label">Body Color</label>
            <div className="popup-color-row">
              <input
                type="color"
                value={bodyColor}
                onChange={(e) => handleBodyColorChange(e.target.value)}
                className="popup-color-picker"
              />
              <input
                type="text"
                value={bodyColor}
                onChange={(e) => handleBodyColorChange(e.target.value)}
                className="popup-color-text"
                maxLength={7}
              />
            </div>
          </div>

          {/* Wick Color */}
          <div className="popup-field">
            <label className="popup-label">Wick Color</label>
            <div className="popup-color-row">
              <input
                type="color"
                value={wickColor}
                onChange={(e) => handleWickColorChange(e.target.value)}
                className="popup-color-picker"
              />
              <input
                type="text"
                value={wickColor}
                onChange={(e) => handleWickColorChange(e.target.value)}
                className="popup-color-text"
                maxLength={7}
              />
            </div>
          </div>

          {/* Wick Thickness */}
          <div className="popup-field">
            <label className="popup-label">Wick Thickness</label>
            <div className="popup-slider-row">
              <input
                type="range"
                min="0.5"
                max="4"
                step="0.1"
                value={wickThickness}
                onChange={(e) => handleWickThicknessChange(parseFloat(e.target.value))}
                className="popup-slider"
              />
              <span className="popup-value">{wickThickness.toFixed(1)}px</span>
            </div>
          </div>

          {/* Opacity */}
          <div className="popup-field">
            <label className="popup-label">Opacity</label>
            <div className="popup-slider-row">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={wickOpacity}
                onChange={(e) => handleWickOpacityChange(parseFloat(e.target.value))}
                className="popup-slider"
              />
              <span className="popup-value">{Math.round(wickOpacity * 100)}%</span>
            </div>
          </div>

          {/* OHLC Values */}
          <div className="popup-divider" />
          
          <div className="popup-ohlc-grid">
            <div className="popup-ohlc-field">
              <label className="popup-ohlc-label">Open</label>
              <input
                type="text"
                value={open}
                onChange={(e) => setOpen(e.target.value)}
                onBlur={(e) => handleOHLCChange('open', e.target.value)}
                className="popup-ohlc-input"
              />
            </div>
            <div className="popup-ohlc-field">
              <label className="popup-ohlc-label">High</label>
              <input
                type="text"
                value={high}
                onChange={(e) => setHigh(e.target.value)}
                onBlur={(e) => handleOHLCChange('high', e.target.value)}
                className="popup-ohlc-input"
              />
            </div>
            <div className="popup-ohlc-field">
              <label className="popup-ohlc-label">Low</label>
              <input
                type="text"
                value={low}
                onChange={(e) => setLow(e.target.value)}
                onBlur={(e) => handleOHLCChange('low', e.target.value)}
                className="popup-ohlc-input"
              />
            </div>
            <div className="popup-ohlc-field">
              <label className="popup-ohlc-label">Close</label>
              <input
                type="text"
                value={close}
                onChange={(e) => setClose(e.target.value)}
                onBlur={(e) => handleOHLCChange('close', e.target.value)}
                className="popup-ohlc-input"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

const css = `
  .selection-popup {
    position: fixed;
    width: 260px;
    background: #1A212B;
    border: 1px solid #2A343F;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.6);
    z-index: 10000;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    pointer-events: auto;
    user-select: none;
  }

  .popup-header {
    padding: 10px 12px;
    font-size: 11px;
    font-weight: 600;
    color: #E6E8EB;
    border-bottom: 1px solid #2A343F;
    cursor: grab;
  }

  .popup-content {
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .popup-actions {
    display: flex;
    gap: 6px;
  }

  .popup-action-btn {
    flex: 1;
    height: 28px;
    padding: 0 8px;
    background: #11161F;
    border: 1px solid #2A343F;
    border-radius: 4px;
    color: #C3CAD3;
    font-size: 11px;
    font-weight: 500;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .popup-action-btn:hover {
    background: #1A212B;
    border-color: #3A414D;
    color: #E6E8EB;
  }

  .popup-action-btn-danger:hover {
    background: #3A1A1B;
    border-color: #5A2A2B;
    color: #FF6B6B;
  }

  .popup-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .popup-label {
    font-size: 10px;
    font-weight: 600;
    color: #7C848F;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .popup-color-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .popup-color-picker {
    width: 36px;
    height: 28px;
    border: 1px solid #2A343F;
    border-radius: 4px;
    cursor: pointer;
    background: transparent;
  }

  .popup-color-picker::-webkit-color-swatch-wrapper {
    padding: 3px;
  }

  .popup-color-picker::-webkit-color-swatch {
    border: none;
    border-radius: 2px;
  }

  .popup-color-text {
    flex: 1;
    height: 28px;
    padding: 0 10px;
    background: #11161F;
    border: 1px solid #2A343F;
    border-radius: 4px;
    color: #E6E8EB;
    font-size: 11px;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
    text-transform: uppercase;
  }

  .popup-color-text:focus {
    outline: none;
    border-color: #4A9EFF;
  }

  .popup-slider-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .popup-slider {
    flex: 1;
    height: 4px;
    background: #2A343F;
    border-radius: 2px;
    outline: none;
    -webkit-appearance: none;
  }

  .popup-slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 14px;
    height: 14px;
    background: #4A9EFF;
    border-radius: 50%;
    cursor: pointer;
    transition: background 150ms ease;
  }

  .popup-slider::-webkit-slider-thumb:hover {
    background: #5FAEFF;
  }

  .popup-slider::-moz-range-thumb {
    width: 14px;
    height: 14px;
    background: #4A9EFF;
    border-radius: 50%;
    cursor: pointer;
    border: none;
    transition: background 150ms ease;
  }

  .popup-slider::-moz-range-thumb:hover {
    background: #5FAEFF;
  }

  .popup-value {
    font-size: 11px;
    color: #9AA1AC;
    min-width: 42px;
    text-align: right;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
  }

  .popup-divider {
    height: 1px;
    background: #2A343F;
    margin: 4px 0;
  }

  .popup-ohlc-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .popup-ohlc-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .popup-ohlc-label {
    font-size: 10px;
    font-weight: 500;
    color: #7C848F;
  }

  .popup-ohlc-input {
    height: 26px;
    padding: 0 8px;
    background: #11161F;
    border: 1px solid #2A343F;
    border-radius: 4px;
    color: #E6E8EB;
    font-size: 11px;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', monospace;
  }

  .popup-ohlc-input:focus {
    outline: none;
    border-color: #4A9EFF;
  }
`;
