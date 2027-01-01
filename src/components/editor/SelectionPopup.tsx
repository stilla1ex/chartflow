'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, Copy, Trash2 } from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

const styles = `
  .selection-popup {
    position: fixed;
    background: rgba(21, 27, 36, 0.96);
    backdrop-filter: blur(8px);
    border: 1px solid #2E394D;
    border-radius: 8px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    z-index: 1000;
    min-width: 240px;
    max-width: 270px;
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
  }

  .popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
    padding: 0 12px;
    border-bottom: 1px solid #262D38;
    flex-shrink: 0;
    cursor: grab;
    user-select: none;
  }

  .popup-header:active {
    cursor: grabbing;
  }

  .popup-header-title {
    font-size: 12px;
    font-weight: 600;
    color: #E6E8EB;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .popup-header-icons {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .popup-btn-icon {
    background: none;
    border: none;
    cursor: pointer;
    color: #7C848F;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 150ms ease;
    border-radius: 3px;
  }

  .popup-btn-icon:hover {
    color: #E6E8EB;
    background-color: rgba(255, 255, 255, 0.1);
  }

  .popup-btn-icon.delete:hover {
    color: #EF4444;
  }

  .popup-btn-icon:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .popup-btn-icon:disabled:hover {
    background-color: transparent;
    color: #7C848F;
  }

  .popup-btn-icon svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.5;
  }

  .popup-body {
    flex: 1;
    overflow-y: auto;
    padding: 12px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .popup-body::-webkit-scrollbar {
    width: 4px;
  }

  .popup-body::-webkit-scrollbar-track {
    background: transparent;
  }

  .popup-body::-webkit-scrollbar-thumb {
    background: #3A414D;
    border-radius: 2px;
  }

  .popup-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .popup-section-title {
    font-size: 11px;
    font-weight: 600;
    color: #7C848F;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .field-row {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 24px;
  }

  .field-label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    min-width: 50px;
    flex-shrink: 0;
  }

  .field-value {
    flex: 1;
    font-size: 11px;
    font-weight: 500;
    color: #E6E8EB;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .field-input {
    flex: 1;
    height: 20px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 3px;
    color: #E6E8EB;
    font-size: 11px;
    font-weight: 500;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    padding: 0 6px;
    box-sizing: border-box;
  }

  .field-input:focus {
    outline: none;
    border-color: #4B5563;
  }

  .color-input {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 4px;
    height: 20px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 3px;
    padding: 0 4px;
    box-sizing: border-box;
  }

  .color-swatch {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    flex-shrink: 0;
    cursor: pointer;
    border: 1px solid #262D38;
  }

  .color-hex-input {
    flex: 1;
    background: transparent;
    border: none;
    color: #E6E8EB;
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    outline: none;
  }

  .slider-row {
    display: flex;
    align-items: center;
    gap: 4px;
    height: 20px;
  }

  .slider-label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    min-width: 50px;
    flex-shrink: 0;
  }

  .slider-input {
    flex: 1;
    height: 2px;
    cursor: pointer;
    -webkit-appearance: none;
    appearance: none;
    background: #3A414D;
    border-radius: 1px;
    outline: none;
  }

  .slider-input::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 10px;
    height: 10px;
    background: #B8BEC9;
    border-radius: 50%;
    cursor: pointer;
  }

  .slider-input::-moz-range-thumb {
    width: 10px;
    height: 10px;
    background: #B8BEC9;
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }

  .slider-value {
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    color: #E6E8EB;
    min-width: 35px;
    text-align: right;
    flex-shrink: 0;
  }

  .error-message {
    font-size: 11px;
    color: #EF4444;
    background-color: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 3px;
    padding: 6px 8px;
  }

  .placeholder-text {
    font-size: 11px;
    color: #7C848F;
    padding: 8px;
    text-align: center;
  }

  @media (max-width: 1024px) {
    .selection-popup {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      top: auto;
      width: 100%;
      max-width: 100%;
      min-width: unset;
      border-radius: 12px 12px 0 0;
      border-bottom: none;
      max-height: 60vh;
    }

    .popup-header {
      border-bottom: 1px solid #262D38;
    }
  }
`;

interface SelectionPopupProps {
  candleId?: string | null;
  position: { x: number; y: number } | null;
  onClose: () => void;
}

export function SelectionPopup({ candleId, position, onClose }: SelectionPopupProps) {
  const currentProject = useChartStore((s) => s.currentProject);
  const updateCandle = useChartStore((s) => s.updateCandle);
  const deleteCandle = useChartStore((s) => s.deleteCandle);
  const clearSelection = useChartStore((s) => s.clearSelection);

  const [popupPos, setPopupPos] = useState<{ x: number; y: number } | null>(position);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const popupRef = useRef<HTMLDivElement>(null);

  // Find selected candle
  const selectedCandle = React.useMemo(() => {
    if (!candleId || !currentProject) return null;
    for (const track of currentProject.tracks) {
      if (track.type === 'candles' && track.candles) {
        const candle = track.candles.find((c) => c.id === candleId);
        if (candle) return { candle, trackId: track.id, index: track.candles.findIndex((c) => c.id === candleId) };
      }
    }
    return null;
  }, [candleId, currentProject]);

  const candle = selectedCandle?.candle;
  const trackId = selectedCandle?.trackId;
  const candleIndex = selectedCandle?.index ?? -1;

  // Local state for editing
  const [open, setOpen] = useState(candle?.open.toFixed(5) || '');
  const [high, setHigh] = useState(candle?.high.toFixed(5) || '');
  const [low, setLow] = useState(candle?.low.toFixed(5) || '');
  const [close, setClose] = useState(candle?.close.toFixed(5) || '');
  const [bodyColor, setBodyColor] = useState('');
  const [wickColor, setWickColor] = useState('');
  const [wickThickness, setWickThickness] = useState(1.5);
  const [opacity, setOpacity] = useState(100);
  const [validationError, setValidationError] = useState('');

  // Sync local state when candle changes
  useEffect(() => {
    if (candle) {
      setOpen(candle.open.toFixed(5));
      setHigh(candle.high.toFixed(5));
      setLow(candle.low.toFixed(5));
      setClose(candle.close.toFixed(5));

      const savedCandle = candle as typeof candle & {
        colors?: { body: string; wick: string };
        wickThickness?: number;
        wickOpacity?: number;
      };
      const bullish = candle.close >= candle.open;
      setBodyColor(savedCandle.colors?.body || (bullish ? '#26A69A' : '#EF4444'));
      setWickColor(savedCandle.colors?.wick || (bullish ? '#26A69A' : '#EF4444'));
      setWickThickness(savedCandle.wickThickness ?? 1.2);
      setOpacity(Math.round((savedCandle.wickOpacity ?? 1) * 100));
      setValidationError('');
    }
  }, [candle]);

  // Update position when prop changes
  useEffect(() => {
    if (position) {
      setPopupPos(position);
    }
  }, [position]);

  // Keep popup on screen
  useEffect(() => {
    if (!popupRef.current || !popupPos) return;

    const rect = popupRef.current.getBoundingClientRect();
    let newX = popupPos.x;
    let newY = popupPos.y;

    // Check if off right edge
    if (newX + rect.width > window.innerWidth) {
      newX = Math.max(16, window.innerWidth - rect.width - 16);
    }

    // Check if off left edge
    if (newX < 0) {
      newX = 16;
    }

    // Check if off bottom edge
    if (newY + rect.height > window.innerHeight) {
      newY = Math.max(16, window.innerHeight - rect.height - 16);
    }

    // Check if off top edge
    if (newY < 0) {
      newY = 16;
    }

    if (newX !== popupPos.x || newY !== popupPos.y) {
      setPopupPos({ x: newX, y: newY });
    }
  }, [popupPos]);

  // Handle drag
  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.popup-btn-icon')) {
      return;
    }
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - (popupPos?.x || 0),
      y: e.clientY - (popupPos?.y || 0),
    });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      let newX = e.clientX - dragOffset.x;
      let newY = e.clientY - dragOffset.y;

      // Clamp to screen
      if (popupRef.current) {
        const rect = popupRef.current.getBoundingClientRect();
        newX = Math.max(0, Math.min(newX, window.innerWidth - rect.width));
        newY = Math.max(0, Math.min(newY, window.innerHeight - rect.height));
      }

      setPopupPos({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  // Handle keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'Delete' && document.activeElement?.tagName !== 'INPUT') {
        if (candle && trackId) {
          deleteCandle(trackId, candle.id);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [candle, trackId, deleteCandle, onClose]);

  const handleOHLCChange = (field: 'open' | 'high' | 'low' | 'close', value: string) => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) {
      setValidationError('Price must be a positive number');
      return;
    }

    // Get current values
    const currentOpen = field === 'open' ? numValue : parseFloat(open);
    const currentHigh = field === 'high' ? numValue : parseFloat(high);
    const currentLow = field === 'low' ? numValue : parseFloat(low);
    const currentClose = field === 'close' ? numValue : parseFloat(close);

    // Validate constraints
    if (currentHigh < currentOpen || currentHigh < currentClose) {
      setValidationError('High must be ≥ open and close');
      return;
    }
    if (currentLow > currentOpen || currentLow > currentClose) {
      setValidationError('Low must be ≤ open and close');
      return;
    }

    // Clear error and update
    setValidationError('');
    if (trackId && candle) {
      updateCandle(trackId, candle.id, { [field]: numValue });
    }
  };

  const handleColorChange = (type: 'body' | 'wick', color: string) => {
    if (!trackId || !candle) return;
    const savedCandle = candle as typeof candle & { colors?: { body: string; wick: string } };
    const currentColors = savedCandle.colors || { body: bodyColor, wick: wickColor };
    const newColors = { ...currentColors, [type]: color };
    updateCandle(trackId, candle.id, { colors: newColors } as any);
    if (type === 'body') setBodyColor(color);
    else setWickColor(color);
  };

  const handleWickThicknessChange = (value: number) => {
    setWickThickness(value);
    if (trackId && candle) {
      updateCandle(trackId, candle.id, { wickThickness: value } as any);
    }
  };

  const handleOpacityChange = (value: number) => {
    setOpacity(value);
    if (trackId && candle) {
      updateCandle(trackId, candle.id, { wickOpacity: value / 100 } as any);
    }
  };

  const handleDelete = () => {
    if (candle && trackId) {
      deleteCandle(trackId, candle.id);
    }
    onClose();
  };

  const handleDuplicate = () => {
    // TODO: Implement duplicate when store method is available
    console.log('Duplicate not yet implemented');
  };

  if (!candle || !popupPos) {
    return null;
  }

  const bullish = candle.close >= candle.open;

  return (
    <>
      <style>{styles}</style>
      <div
        ref={popupRef}
        className="selection-popup"
        style={{
          left: `${popupPos.x}px`,
          top: `${popupPos.y}px`,
        }}
      >
        {/* Header */}
        <div className="popup-header" onMouseDown={handleHeaderMouseDown}>
          <div className="popup-header-title">
            Candle #{candleIndex + 1} {bullish ? '📈' : '📉'}
          </div>
          <div className="popup-header-icons">
            <button className="popup-btn-icon" onClick={handleDuplicate} title="Duplicate" disabled>
              <Copy />
            </button>
            <button className="popup-btn-icon delete" onClick={handleDelete} title="Delete">
              <Trash2 />
            </button>
            <button className="popup-btn-icon" onClick={onClose} title="Close">
              <X />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="popup-body">
          {/* OHLC Section */}
          <div className="popup-section">
            <div className="popup-section-title">OHLC</div>

            {validationError && <div className="error-message">{validationError}</div>}

            <div className="field-row">
              <div className="field-label">Open</div>
              <input
                type="text"
                className="field-input"
                value={open}
                onChange={(e) => setOpen(e.target.value)}
                onBlur={(e) => handleOHLCChange('open', e.target.value)}
              />
            </div>

            <div className="field-row">
              <div className="field-label">High</div>
              <input
                type="text"
                className="field-input"
                value={high}
                onChange={(e) => setHigh(e.target.value)}
                onBlur={(e) => handleOHLCChange('high', e.target.value)}
              />
            </div>

            <div className="field-row">
              <div className="field-label">Low</div>
              <input
                type="text"
                className="field-input"
                value={low}
                onChange={(e) => setLow(e.target.value)}
                onBlur={(e) => handleOHLCChange('low', e.target.value)}
              />
            </div>

            <div className="field-row">
              <div className="field-label">Close</div>
              <input
                type="text"
                className="field-input"
                value={close}
                onChange={(e) => setClose(e.target.value)}
                onBlur={(e) => handleOHLCChange('close', e.target.value)}
              />
            </div>
          </div>

          {/* Colors Section */}
          <div className="popup-section">
            <div className="popup-section-title">Colours</div>

            <div className="field-row">
              <div className="field-label">Body</div>
              <div className="color-input">
                <div className="color-swatch" style={{ backgroundColor: bodyColor }} />
                <input
                  type="text"
                  className="color-hex-input"
                  value={bodyColor.toUpperCase()}
                  onChange={(e) => handleColorChange('body', e.target.value)}
                />
              </div>
            </div>

            <div className="field-row">
              <div className="field-label">Wick</div>
              <div className="color-input">
                <div className="color-swatch" style={{ backgroundColor: wickColor }} />
                <input
                  type="text"
                  className="color-hex-input"
                  value={wickColor.toUpperCase()}
                  onChange={(e) => handleColorChange('wick', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Style Section */}
          <div className="popup-section">
            <div className="popup-section-title">Style</div>

            <div className="slider-row">
              <div className="slider-label">Wick</div>
              <input
                type="range"
                className="slider-input"
                min="0.5"
                max="4"
                step="0.1"
                value={wickThickness}
                onChange={(e) => handleWickThicknessChange(parseFloat(e.target.value))}
              />
              <div className="slider-value">{wickThickness.toFixed(1)}</div>
            </div>

            <div className="slider-row">
              <div className="slider-label">Opacity</div>
              <input
                type="range"
                className="slider-input"
                min="0"
                max="100"
                step="1"
                value={opacity}
                onChange={(e) => handleOpacityChange(parseInt(e.target.value))}
              />
              <div className="slider-value">{opacity}%</div>
            </div>
          </div>

          {/* Animation Section (placeholder) */}
          <div className="popup-section">
            <div className="popup-section-title">Animation</div>
            <div className="placeholder-text">Coming soon</div>
          </div>
        </div>
      </div>
    </>
  );
}
