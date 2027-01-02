'use client';

import React from 'react';

export function EditorTimeline() {
  return (
    <div className="editor-timeline">
      <div className="panel-header">
        <div className="panel-title">Timeline</div>
      </div>
      <div className="panel-content" style={{ padding: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            color: 'var(--editor-muted)',
          }}
        >
          Timeline Placeholder
        </div>
      </div>
    </div>
  );
}
