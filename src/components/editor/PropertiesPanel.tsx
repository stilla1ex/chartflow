'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown, Palette, Sparkles, List } from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

const styles = `
  * {
    box-sizing: border-box;
  }

  .properties-panel {
    display: flex;
    flex-direction: column;
    width: 334px;
    height: 100%;
    background-color: #151922;
    border-left: 1px solid #222833;
    overflow: hidden;
    flex-shrink: 0;
  }

  .panel-header {
    display: flex;
    align-items: center;
    height: 48px;
    padding: 0 18px;
    border-bottom: 1px solid #262D38;
    font-size: 14px;
    font-weight: 600;
    color: #E6E8EB;
    flex-shrink: 0;
  }

  .panel-body {
    flex: 1;
    overflow-y: auto;
    padding-left: 18px;
    overflow-x: hidden;
  }

  .panel-body::-webkit-scrollbar {
    width: 6px;
  }

  .panel-body::-webkit-scrollbar-track {
    background: transparent;
    margin-right: 2px;
  }

  .panel-body::-webkit-scrollbar-thumb {
    background: #3A414D;
    border-radius: 3px;
    margin-right: 2px;
  }

  .section {
    padding: 18px 0 16px 0;
    border-bottom: 1px solid #262D38;
    width: 289px;
  }

  .section.appearance,
  .section.animation {
    padding-top: 16px;
  }

  .section-title {
    display: flex;
    align-items: center;
    height: 20px;
    margin-bottom: 9px;
    font-size: 13px;
    font-weight: 600;
    color: #E6E8EB;
  }

  .section-icon {
    width: 14px;
    height: 14px;
    color: #7C848F;
    margin-right: 8px;
    flex-shrink: 0;
    stroke-width: 1.5;
  }

  .row {
    display: flex;
    align-items: center;
    height: 26px;
    margin-bottom: 8px;
  }

  .row.grid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 8px;
  }

  .row.grid-2 .input-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .row.full-width {
    display: flex;
    width: 100%;
  }

  .label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    white-space: nowrap;
  }

  .label-top {
    display: block;
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    margin-bottom: 4px;
  }

  .input {
    height: 26px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 6px;
    padding: 0 10px;
    color: #E6E8EB;
    font-size: 11px;
    font-weight: 500;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    transition: border-color 150ms ease;
  }

  .input:focus {
    outline: none;
    border-color: #4B5563;
  }

  .select {
    height: 26px;
    background-color: #1F2630;
    border: none;
    border-radius: 6px;
    padding: 0 10px 0 10px;
    color: #E6E8EB;
    font-size: 11px;
    font-weight: 500;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none' stroke='%237C848F' stroke-width='1.5'%3E%3Cpolyline points='3 5 6 8 9 5'%3E%3C/polyline%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    padding-right: 28px;
    transition: border-color 150ms ease;
  }

  .select:focus {
    outline: none;
  }

  .color-input {
    display: flex;
    align-items: center;
    height: 26px;
    background-color: #131821;
    border: 1px solid #262D38;
    border-radius: 6px;
    padding: 0 6px;
    gap: 8px;
    transition: border-color 150ms ease;
  }

  .color-input:focus-within {
    border-color: #4B5563;
  }

  .color-swatch {
    width: 17px;
    height: 17px;
    border-radius: 3px;
    flex-shrink: 0;
  }

  .color-hex {
    background-color: transparent;
    border: none;
    color: #E6E8EB;
    font-size: 11px;
    font-weight: 500;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    flex: 1;
  }

  .color-hex:focus {
    outline: none;
  }

  .slider-row {
    display: flex;
    align-items: center;
    height: 26px;
    margin-bottom: 8px;
    gap: 8px;
  }

  .slider-label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    width: 109px;
    white-space: nowrap;
  }

  .slider-track {
    flex: 1;
    height: 2px;
    background-color: #3A414D;
    border-radius: 1px;
    appearance: none;
    -webkit-appearance: none;
    outline: none;
    cursor: pointer;
  }

  .slider-track::-webkit-slider-thumb {
    appearance: none;
    -webkit-appearance: none;
    width: 14px;
    height: 14px;
    background-color: #B8BEC9;
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }

  .slider-track::-moz-range-thumb {
    width: 14px;
    height: 14px;
    background-color: #B8BEC9;
    border-radius: 50%;
    cursor: pointer;
    border: none;
  }

  .slider-value {
    font-size: 11px;
    font-weight: 500;
    color: #E6E8EB;
    font-family: 'JetBrains Mono', monospace;
    font-variant-numeric: tabular-nums;
    min-width: 50px;
    text-align: right;
  }

  .timing-row {
    display: grid;
    grid-template-columns: 82px 12px 1fr 57px 12px 82px;
    gap: 0;
    align-items: center;
    margin-bottom: 8px;
  }

  .timing-input {
    height: 26px;
  }

  .timing-label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    text-align: center;
  }

  .reveal-style-row {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: 8px;
  }

  .ohlc-grid {
    display: grid;
    grid-template-columns: 56px 82px 12px 57px 82px;
    gap: 0;
    align-items: center;
    margin-bottom: 8px;
  }

  .ohlc-label {
    font-size: 11px;
    font-weight: 400;
    color: #7C848F;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }

  .ohlc-input {
    height: 26px;
  }

  .ohlc-gap {
    width: 12px;
  }

  .body-row {
    display: grid;
    grid-template-columns: 56px 82px 12px 1fr;
    gap: 0;
    align-items: center;
    margin-bottom: 8px;
  }

  .body-input {
    height: 26px;
  }

  .body-select {
    height: 26px;
  }
`;

export function PropertiesPanel() {
  const currentProject = useChartStore((s) => s.currentProject);
  const selectedCandleId = useChartStore((s) => s.selectedCandleId);
  const updateCandle = useChartStore((s) => s.updateCandle);

  // Find selected candle
  const selectedCandle = React.useMemo(() => {
    if (!selectedCandleId || !currentProject) return null;
    for (const track of currentProject.tracks) {
      if (track.type === 'candles' && track.candles) {
        const candle = track.candles.find(c => c.id === selectedCandleId);
        if (candle) return { candle, trackId: track.id };
      }
    }
    return null;
  }, [selectedCandleId, currentProject]);

  const candle = selectedCandle?.candle;
  const trackId = selectedCandle?.trackId;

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

  // Find candle index for display
  const candleIndex = React.useMemo(() => {
    if (!selectedCandleId || !currentProject) return -1;
    for (const track of currentProject.tracks) {
      if (track.type === 'candles' && track.candles) {
        const index = track.candles.findIndex(c => c.id === selectedCandleId);
        if (index !== -1) return index;
      }
    }
    return -1;
  }, [selectedCandleId, currentProject]);

  // Sync local state when selection changes
  useEffect(() => {
    if (candle) {
      setOpen(candle.open.toFixed(5));
      setHigh(candle.high.toFixed(5));
      setLow(candle.low.toFixed(5));
      setClose(candle.close.toFixed(5));
      
      const savedCandle = candle as typeof candle & { colors?: { body: string; wick: string }; wickThickness?: number; wickOpacity?: number };
      const bullish = candle.close >= candle.open;
      setBodyColor(savedCandle.colors?.body || (bullish ? '#26A69A' : '#EF4444'));
      setWickColor(savedCandle.colors?.wick || (bullish ? '#26A69A' : '#EF4444'));
      setWickThickness(savedCandle.wickThickness ?? 1.2);
      setOpacity(Math.round((savedCandle.wickOpacity ?? 1) * 100));
      setValidationError('');
    }
  }, [candle]);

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
      setValidationError('High must be >= open and close');
      return;
    }
    if (currentLow > currentOpen || currentLow > currentClose) {
      setValidationError('Low must be <= open and close');
      return;
    }

    // Clear error and update
    setValidationError('');
    if (trackId && candle) {
      updateCandle(trackId, candle.id, { [field]: numValue });
    }
  };

  const handleDirectionChange = (newDirection: 'bullish' | 'bearish') => {
    if (!trackId || !candle) return;
    const currentOpen = parseFloat(open);
    const currentClose = parseFloat(close);
    const shouldSwap = (newDirection === 'bullish' && currentClose < currentOpen) || 
                       (newDirection === 'bearish' && currentClose >= currentOpen);
    
    if (shouldSwap) {
      setOpen(currentClose.toFixed(5));
      setClose(currentOpen.toFixed(5));
      updateCandle(trackId, candle.id, { open: currentClose, close: currentOpen });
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

  if (!candle) {
    return (
      <>
        <style>{styles}</style>
        <div className="properties-panel">
          <div className="panel-header">Properties</div>
          <div className="panel-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C848F', fontSize: '12px' }}>
            No candle selected
          </div>
        </div>
      </>
    );
  }

  const bullish = candle.close >= candle.open;
  const bodySize = Math.abs(candle.close - candle.open) * 10000; // Convert to pips

  return (
    <>
      <style>{styles}</style>
      <div className="properties-panel">
        {/* Header */}
        <div className="panel-header">
          Properties — Candle #{candleIndex + 1} ({bullish ? 'Bullish' : 'Bearish'})
        </div>

        {/* Body */}
        <div className="panel-body">
          {/* OHLC Values Section */}
          <div className="section">
            <div className="section-title">
              <svg className="section-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
                <line x1="8" y1="2" x2="8" y2="14" />
                <rect x="5" y="6" width="6" height="6" />
              </svg>
              OHLC Values
            </div>

            {validationError && (
              <div style={{ color: '#EF4444', fontSize: '11px', marginBottom: '8px' }}>
                {validationError}
              </div>
            )}

            {/* Row 1: Open, High */}
            <div className="ohlc-grid">
              <div className="ohlc-label">Open</div>
              <input 
                type="text" 
                className="input ohlc-input" 
                value={open}
                onChange={(e) => setOpen(e.target.value)}
                onBlur={(e) => handleOHLCChange('open', e.target.value)}
              />
              <div className="ohlc-gap" />
              <div className="ohlc-label">High</div>
              <input 
                type="text" 
                className="input ohlc-input" 
                value={high}
                onChange={(e) => setHigh(e.target.value)}
                onBlur={(e) => handleOHLCChange('high', e.target.value)}
              />
            </div>

            {/* Row 2: Low, Close */}
            <div className="ohlc-grid">
              <div className="ohlc-label">Low</div>
              <input 
                type="text" 
                className="input ohlc-input" 
                value={low}
                onChange={(e) => setLow(e.target.value)}
                onBlur={(e) => handleOHLCChange('low', e.target.value)}
              />
              <div className="ohlc-gap" />
              <div className="ohlc-label">Close</div>
              <input 
                type="text" 
                className="input ohlc-input" 
                value={close}
                onChange={(e) => setClose(e.target.value)}
                onBlur={(e) => handleOHLCChange('close', e.target.value)}
              />
            </div>

            {/* Row 3: Body, Direction */}
            <div className="body-row">
              <div className="ohlc-label">Body</div>
              <input type="text" className="input body-input" value={`${bodySize.toFixed(1)} pips`} readOnly />
              <div className="ohlc-gap" />
              <select 
                className="select body-select"
                value={bullish ? 'bullish' : 'bearish'}
                onChange={(e) => handleDirectionChange(e.target.value as 'bullish' | 'bearish')}
              >
                <option value="bearish">Bearish</option>
                <option value="bullish">Bullish</option>
              </select>
            </div>
          </div>

          {/* Appearance Section */}
          <div className="section appearance">
            <div className="section-title">
              <Palette className="section-icon" size={14} />
              Appearance
            </div>

            {/* Body Color */}
            <div className="row">
              <div className="label" style={{ width: '109px' }}>Body</div>
              <div className="color-input" style={{ width: '180px' }}>
                <div className="color-swatch" style={{ backgroundColor: bodyColor }} />
                <input 
                  type="text" 
                  className="color-hex" 
                  value={bodyColor.toUpperCase()}
                  onChange={(e) => handleColorChange('body', e.target.value)}
                />
              </div>
            </div>

            {/* Wick Color */}
            <div className="row">
              <div className="label" style={{ width: '109px' }}>Wick</div>
              <div className="color-input" style={{ width: '180px' }}>
                <div className="color-swatch" style={{ backgroundColor: wickColor }} />
                <input 
                  type="text" 
                  className="color-hex" 
                  value={wickColor.toUpperCase()}
                  onChange={(e) => handleColorChange('wick', e.target.value)}
                />
              </div>
            </div>

            {/* Wick Thickness Slider */}
            <div className="slider-row">
              <div className="slider-label">Wick thickness</div>
              <input
                type="range"
                className="slider-track"
                min="0.5"
                max="4"
                step="0.1"
                value={wickThickness}
                onChange={(e) => handleWickThicknessChange(parseFloat(e.target.value))}
                style={{ width: '134px' }}
              />
              <div className="slider-value">{wickThickness.toFixed(1)}px</div>
            </div>

            {/* Opacity Slider */}
            <div className="slider-row">
              <div className="slider-label">Opacity</div>
              <input
                type="range"
                className="slider-track"
                min="0"
                max="100"
                step="1"
                value={opacity}
                onChange={(e) => handleOpacityChange(parseInt(e.target.value))}
                style={{ width: '134px' }}
              />
              <div className="slider-value">{opacity}%</div>
            </div>
          </div>

          {/* Animation Section */}
          <div className="section animation">
            <div className="section-title">
              <Sparkles className="section-icon" size={14} />
              Animation
            </div>

            {/* Mode Select */}
            <div className="row full-width">
              <div className="label" style={{ width: '56px' }}>Mode</div>
              <select className="select" style={{ width: '233px' }}>
                <option>Sequential Reveal / Live Formation</option>
              </select>
            </div>

            {/* Easing Select */}
            <div className="row full-width">
              <div className="label" style={{ width: '56px' }}>Easing</div>
              <select className="select" style={{ width: '233px' }}>
                <option>Ease In-Out</option>
              </select>
            </div>

            {/* Start and Duration */}
            <div className="timing-row">
              <div className="label">Start</div>
              <input type="text" className="input timing-input" value="00:03.20s" readOnly />
              <div className="timing-label">Duration</div>
              <input type="text" className="input timing-input" value="0.85s" readOnly />
            </div>

            {/* Reveal Style */}
            <div className="reveal-style-row">
              <div className="label-top">Reveal Style</div>
              <select className="select" style={{ width: '289px' }}>
                <option>Wick & Body Growth</option>
              </select>
            </div>
          </div>

          {/* Structure Annotation Section */}
          <div className="section">
            <div className="section-title">
              <List className="section-icon" size={14} />
              Structure Annotation
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
