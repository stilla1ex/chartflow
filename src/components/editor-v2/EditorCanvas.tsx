'use client';

import React from 'react';

export function EditorCanvas() {
  return (
    <div className="editor-canvas">
      <div
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          fontSize: '11px',
          color: 'var(--editor-muted)',
          fontWeight: 500,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}
      >
        Canvas - 9:16 Artboard
      </div>
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--editor-muted)',
        }}
      >
        Canvas Placeholder
      </div>
    </div>
  );
}
