'use client';

import { Project, Candle, DrawingObject, OHLC } from '@/lib/types';
import { generateId } from '@/lib/utils/id';

interface PropertiesPanelProps {
  project: Project | null;
  selectedObjectId: string | null;
  onUpdateCandle?: (candleId: string, updates: Partial<Candle>) => void;
  onAddCandle?: (ohlc: OHLC) => void;
}

export function PropertiesPanel({
  project,
  selectedObjectId,
  onUpdateCandle,
  onAddCandle,
}: PropertiesPanelProps) {
  if (!project) {
    return (
      <div
        className="w-80 border-l p-6 overflow-y-auto"
        style={{
          backgroundColor: '#1a1a1a',
          borderColor: '#333333',
        }}
      >
        <p style={{ color: '#cccccc' }} className="text-sm">
          No project loaded
        </p>
      </div>
    );
  }

  const selectedObject = project.candles.find((c) => c.id === selectedObjectId) ||
    project.drawings.find((d) => d.id === selectedObjectId);

  const selectedCandle = selectedObject as Candle | undefined;

  return (
    <div
      className="w-80 border-l p-6 overflow-y-auto"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      <h3
        className="text-lg font-bold mb-6"
        style={{ color: '#ffffff' }}
      >
        Properties
      </h3>

      {selectedCandle && selectedCandle.ohlc ? (
        <div className="space-y-4">
          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: '#cccccc' }}
            >
              Open
            </label>
            <input
              type="number"
              step="0.0001"
              value={selectedCandle.ohlc.open}
              onChange={(e) => {
                onUpdateCandle?.(selectedCandle.id, {
                  ohlc: {
                    ...selectedCandle.ohlc,
                    open: parseFloat(e.target.value),
                  },
                });
              }}
              className="w-full px-3 py-2 border text-sm"
              style={{
                backgroundColor: '#000000',
                borderColor: '#333333',
                color: '#ffffff',
              }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: '#cccccc' }}
            >
              High
            </label>
            <input
              type="number"
              step="0.0001"
              value={selectedCandle.ohlc.high}
              onChange={(e) => {
                onUpdateCandle?.(selectedCandle.id, {
                  ohlc: {
                    ...selectedCandle.ohlc,
                    high: parseFloat(e.target.value),
                  },
                });
              }}
              className="w-full px-3 py-2 border text-sm"
              style={{
                backgroundColor: '#000000',
                borderColor: '#333333',
                color: '#ffffff',
              }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: '#cccccc' }}
            >
              Low
            </label>
            <input
              type="number"
              step="0.0001"
              value={selectedCandle.ohlc.low}
              onChange={(e) => {
                onUpdateCandle?.(selectedCandle.id, {
                  ohlc: {
                    ...selectedCandle.ohlc,
                    low: parseFloat(e.target.value),
                  },
                });
              }}
              className="w-full px-3 py-2 border text-sm"
              style={{
                backgroundColor: '#000000',
                borderColor: '#333333',
                color: '#ffffff',
              }}
            />
          </div>

          <div>
            <label
              className="block text-sm font-medium mb-2"
              style={{ color: '#cccccc' }}
            >
              Close
            </label>
            <input
              type="number"
              step="0.0001"
              value={selectedCandle.ohlc.close}
              onChange={(e) => {
                onUpdateCandle?.(selectedCandle.id, {
                  ohlc: {
                    ...selectedCandle.ohlc,
                    close: parseFloat(e.target.value),
                  },
                });
              }}
              className="w-full px-3 py-2 border text-sm"
              style={{
                backgroundColor: '#000000',
                borderColor: '#333333',
                color: '#ffffff',
              }}
            />
          </div>

          <div
            className="pt-4 mt-6 border-t"
            style={{ borderColor: '#333333' }}
          >
            <p
              className="text-xs mb-2"
              style={{ color: '#999999' }}
            >
              Color: {selectedCandle.color === 'bullish' ? 'Bullish (White)' : 'Bearish (Red)'}
            </p>
          </div>
        </div>
      ) : (
        <div style={{ color: '#cccccc' }} className="text-sm">
          <p>Select a candle to edit its properties</p>
        </div>
      )}

      <div
        className="mt-8 pt-6 border-t"
        style={{ borderColor: '#333333' }}
      >
        <h4
          className="text-sm font-bold mb-4"
          style={{ color: '#ffffff' }}
        >
          Quick Add Candle
        </h4>
        <button
          onClick={() => {
            onAddCandle?.({
              open: 1.0800,
              high: 1.0810,
              low: 1.0795,
              close: 1.0805,
            });
          }}
          className="w-full font-medium py-2 px-4 transition"
          style={{
            backgroundColor: '#cc0000',
            color: '#ffffff',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#ff0000';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#cc0000';
          }}
        >
          Add Candle
        </button>
      </div>
    </div>
  );
}
