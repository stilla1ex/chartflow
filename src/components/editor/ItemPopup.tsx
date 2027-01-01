'use client';

import React, { useState, useRef, useEffect } from 'react';
import { X, Copy, Trash2 } from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

const styles = `
  .item-popup {
    position: fixed;
    background-color: #1A1F2E;
    border: 1px solid #3A414D;
    border-radius: 8px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    z-index: 1000;
    user-select: none;
    min-width: 240px;
    max-width: 270px;
    background-clip: padding-box;
  }

  .item-popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
    padding: 0 12px;
    border-bottom: 1px solid #262D38;
    border-radius: 8px 8px 0 0;
  }

  .item-popup-title {
    font-size: 12px;
    font-weight: 600;
    color: #E6E8EB;
    flex: 1;
  }

  .item-popup-close {
    background: none;
    border: none;
    cursor: pointer;
    color: #7C848F;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 150ms ease;
  }

  .item-popup-close:hover {
    color: #E6E8EB;
  }

  .item-popup-close svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.5;
  }

  .item-popup-body {
    padding: 12px;
    max-height: 400px;
    overflow-y: auto;
  }

  .item-popup-body::-webkit-scrollbar {
    width: 4px;
  }

  .item-popup-body::-webkit-scrollbar-track {
    background: transparent;
  }

  .item-popup-body::-webkit-scrollbar-thumb {
    background: #3A414D;
    border-radius: 2px;
  }

  .popup-section {
    margin-bottom: 12px;
  }

  .popup-section:last-child {
    margin-bottom: 0;
  }

  .popup-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 24px;
    margin-bottom: 8px;
    font-size: 11px;
  }

  .popup-row:last-child {
    margin-bottom: 0;
  }

  .popup-label {
    color: #7C848F;
    font-weight: 400;
  }

  .popup-value {
    color: #E6E8EB;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
  }

  .popup-button-group {
    display: flex;
    gap: 6px;
  }

  .popup-btn {
    flex: 1;
    height: 24px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 4px;
    color: #E6E8EB;
    font-size: 10px;
    font-weight: 500;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    transition: all 150ms ease;
  }

  .popup-btn:hover {
    background-color: #1F2630;
    border-color: #3A414D;
  }

  .popup-btn svg {
    width: 12px;
    height: 12px;
    stroke-width: 1.5;
  }

  .popup-btn.delete {
    color: #EF4444;
  }

  .popup-btn.delete:hover {
    background-color: rgba(239, 68, 68, 0.1);
    border-color: #EF4444;
  }

  .color-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }

  .color-label {
    color: #7C848F;
    font-size: 11px;
    font-weight: 400;
    min-width: 60px;
  }

  .color-input {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 1;
    height: 20px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 3px;
    padding: 0 6px;
  }

  .color-swatch {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    flex-shrink: 0;
  }

  .color-hex-input {
    background: transparent;
    border: none;
    color: #E6E8EB;
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    flex: 1;
    outline: none;
  }

  .slider-row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .slider-label {
    color: #7C848F;
    font-size: 10px;
    font-weight: 400;
    min-width: 50px;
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
    color: #E6E8EB;
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    min-width: 30px;
    text-align: right;
  }

  .input-field {
    width: 100%;
    height: 20px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 3px;
    color: #E6E8EB;
    font-size: 10px;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    padding: 0 6px;
    box-sizing: border-box;
  }

  .input-field:focus {
    outline: none;
    border-color: #4B5563;
  }

  .input-row {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-bottom: 8px;
  }

  .input-row-label {
    color: #7C848F;
    font-size: 10px;
    font-weight: 400;
    min-width: 30px;
  }

  .input-row-field {
    flex: 1;
  }
`;

interface ItemPopupProps {
  candleId?: string | null;
  drawingId?: string | null;
  position: { x: number; y: number };
  onClose: () => void;
}

export function ItemPopup({ candleId, drawingId, position, onClose }: ItemPopupProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [popupPos, setPopupPos] = useState(position);
  const popupRef = useRef<HTMLDivElement>(null);

  const currentProject = useChartStore((s) => s.currentProject);
  const updateCandle = useChartStore((s) => s.updateCandle);
  const duplicateCandle = useChartStore((s) => s.duplicateCandle);
  const deleteCandle = useChartStore((s) => s.deleteCandle);
  const deleteDrawing = useChartStore((s) => s.deleteDrawing);

  // Find selected item
  const selectedCandle = React.useMemo(() => {
    if (!candleId || !currentProject) return null;
    for (const track of currentProject.tracks) {
      if (track.type === 'candles' && track.candles) {
        const candle = track.candles.find((c) => c.id === candleId);
        if (candle) return { candle, trackId: track.id };
      }
    }
    return null;
  }, [candleId, currentProject]);

  const selectedDrawing = React.useMemo(() => {
    if (!drawingId || !currentProject) return null;
    for (const track of currentProject.tracks) {
      if (track.drawings) {
        const drawing = track.drawings.find((d) => (d.source?.id || d.id) === drawingId);
        if (drawing) return { drawing: drawing.source || drawing, trackId: track.id };
      }
    }
    return null;
  }, [drawingId, currentProject]);

  const candle = selectedCandle?.candle;
  const drawing = selectedDrawing?.drawing;

  // Keep popup on screen
  useEffect(() => {
    if (!popupRef.current) return;
    const rect = popupRef.current.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;
    const newX = Math.max(0, Math.min(popupPos.x, maxX));
    const newY = Math.max(0, Math.min(popupPos.y, maxY));
    if (newX !== popupPos.x || newY !== popupPos.y) {
      setPopupPos({ x: newX, y: newY });
    }
  }, [popupPos]);

  // Handle keyboard close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.item-popup-close') || (e.target as HTMLElement).closest('.popup-btn')) {
      return;
    }
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - popupPos.x,
      y: e.clientY - popupPos.y,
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

  if (!candle && !drawing) {
    return null;
  }

  const handleDelete = () => {
    if (candle && selectedCandle?.trackId) {
      deleteCandle(selectedCandle.trackId, candle.id);
    } else if (drawing && selectedDrawing?.trackId) {
      deleteDrawing(selectedDrawing.trackId, drawing.id);
    }
    onClose();
  };

  const handleDuplicate = () => {
    if (candle && selectedCandle?.trackId) {
      duplicateCandle(selectedCandle.trackId, candle.id);
    }
    onClose();
  };

  const handleColorChange = (type: 'body' | 'wick', color: string) => {
    if (!candle || !selectedCandle?.trackId) return;
    const savedCandle = candle as typeof candle & { colors?: { body: string; wick: string } };
    const currentColors = savedCandle.colors || { body: '#26A69A', wick: '#26A69A' };
    const newColors = { ...currentColors, [type]: color };
    updateCandle(selectedCandle.trackId, candle.id, { colors: newColors } as any);
  };

  const handleOHLCChange = (field: 'open' | 'high' | 'low' | 'close', value: string) => {
    if (!candle || !selectedCandle?.trackId) return;
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      updateCandle(selectedCandle.trackId, candle.id, { [field]: numValue });
    }
  };

  const handleWickThicknessChange = (value: number) => {
    if (!candle || !selectedCandle?.trackId) return;
    updateCandle(selectedCandle.trackId, candle.id, { wickThickness: value } as any);
  };

  const handleOpacityChange = (value: number) => {
    if (!candle || !selectedCandle?.trackId) return;
    updateCandle(selectedCandle.trackId, candle.id, { wickOpacity: value / 100 } as any);
  };

  const bullish = candle && candle.close >= candle.open;
  const savedCandle = candle as typeof candle & { colors?: { body: string; wick: string }; wickThickness?: number; wickOpacity?: number };
  const bodyColor = savedCandle?.colors?.body || (bullish ? '#26A69A' : '#EF4444');
  const wickColor = savedCandle?.colors?.wick || (bullish ? '#26A69A' : '#EF4444');
  const wickThickness = savedCandle?.wickThickness ?? 1.2;
  const opacity = Math.round((savedCandle?.wickOpacity ?? 1) * 100);

  return (
    <>
      <style>{styles}</style>
      <div
        ref={popupRef}
        className="item-popup"
        style={{
          left: `${popupPos.x}px`,
          top: `${popupPos.y}px`,
          cursor: isDragging ? 'grabbing' : 'grab',
        }}
        onMouseDown={handleMouseDown}
      >
        {/* Header */}
        <div className="item-popup-header">
          <div className="item-popup-title">
            {candle ? `Candle ${bullish ? '📈' : '📉'}` : 'Drawing'}
          </div>
          <button className="item-popup-close" onClick={onClose} onMouseDown={(e) => e.stopPropagation()}>
            <X />
          </button>
        </div>

        {/* Body */}
        <div className="item-popup-body">
          {candle && (
            <>
              {/* OHLC Section */}
              <div className="popup-section">
                <div className="popup-row">
                  <span className="popup-label">Open</span>
                  <input
                    type="text"
                    className="input-field"
                    style={{ width: '80px' }}
                    value={candle.open.toFixed(5)}
                    onChange={(e) => handleOHLCChange('open', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="popup-row">
                  <span className="popup-label">High</span>
                  <input
                    type="text"
                    className="input-field"
                    style={{ width: '80px' }}
                    value={candle.high.toFixed(5)}
                    onChange={(e) => handleOHLCChange('high', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="popup-row">
                  <span className="popup-label">Low</span>
                  <input
                    type="text"
                    className="input-field"
                    style={{ width: '80px' }}
                    value={candle.low.toFixed(5)}
                    onChange={(e) => handleOHLCChange('low', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                </div>
                <div className="popup-row">
                  <span className="popup-label">Close</span>
                  <input
                    type="text"
                    className="input-field"
                    style={{ width: '80px' }}
                    value={candle.close.toFixed(5)}
                    onChange={(e) => handleOHLCChange('close', e.target.value)}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                </div>
              </div>

              {/* Colors Section */}
              <div className="popup-section">
                <div className="color-row">
                  <span className="color-label">Body</span>
                  <div className="color-input">
                    <div className="color-swatch" style={{ backgroundColor: bodyColor }} />
                    <input
                      type="text"
                      className="color-hex-input"
                      value={bodyColor.toUpperCase()}
                      onChange={(e) => handleColorChange('body', e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                <div className="color-row">
                  <span className="color-label">Wick</span>
                  <div className="color-input">
                    <div className="color-swatch" style={{ backgroundColor: wickColor }} />
                    <input
                      type="text"
                      className="color-hex-input"
                      value={wickColor.toUpperCase()}
                      onChange={(e) => handleColorChange('wick', e.target.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              </div>

              {/* Sliders Section */}
              <div className="popup-section">
                <div className="slider-row">
                  <span className="slider-label">Wick</span>
                  <input
                    type="range"
                    className="slider-input"
                    min="0.5"
                    max="4"
                    step="0.1"
                    value={wickThickness}
                    onChange={(e) => handleWickThicknessChange(parseFloat(e.target.value))}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                  <span className="slider-value">{wickThickness.toFixed(1)}</span>
                </div>
                <div className="slider-row">
                  <span className="slider-label">Opacity</span>
                  <input
                    type="range"
                    className="slider-input"
                    min="0"
                    max="100"
                    step="1"
                    value={opacity}
                    onChange={(e) => handleOpacityChange(parseInt(e.target.value))}
                    onMouseDown={(e) => e.stopPropagation()}
                  />
                  <span className="slider-value">{opacity}%</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="popup-section">
                <div className="popup-button-group">
                  <button className="popup-btn" onClick={handleDuplicate} onMouseDown={(e) => e.stopPropagation()}>
                    <Copy /> Dup
                  </button>
                  <button className="popup-btn delete" onClick={handleDelete} onMouseDown={(e) => e.stopPropagation()}>
                    <Trash2 /> Del
                  </button>
                </div>
              </div>
            </>
          )}

          {drawing && (
            <>
              {/* Drawing properties */}
              <div className="popup-section">
                <div className="popup-row">
                  <span className="popup-label">Type</span>
                  <span className="popup-value">{drawing.type}</span>
                </div>
                <div className="popup-row">
                  <span className="popup-label">Colour</span>
                  <div className="color-input">
                    <div className="color-swatch" style={{ backgroundColor: drawing.color || '#FFFFFF' }} />
                    <input
                      type="text"
                      className="color-hex-input"
                      value={(drawing.color || '#FFFFFF').toUpperCase()}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                <div className="popup-row">
                  <span className="popup-label">Thickness</span>
                  <span className="popup-value">{drawing.borderWidth || 1}px</span>
                </div>
                <div className="popup-row">
                  <span className="popup-label">Opacity</span>
                  <span className="popup-value">{Math.round((drawing.opacity || 1) * 100)}%</span>
                </div>
                {drawing.content && (
                  <div className="popup-row">
                    <span className="popup-label">Text</span>
                    <span className="popup-value">{drawing.content}</span>
                  </div>
                )}
              </div>

              {/* Buttons */}
              <div className="popup-section">
                <div className="popup-button-group">
                  <button className="popup-btn" onMouseDown={(e) => e.stopPropagation()}>
                    <Copy /> Dup
                  </button>
                  <button className="popup-btn delete" onClick={handleDelete} onMouseDown={(e) => e.stopPropagation()}>
                    <Trash2 /> Del
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
