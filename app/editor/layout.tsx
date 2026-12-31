import React from 'react';

export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100vh',
        background: '#0D1018',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
}
