'use client';

interface AnnotationToolbarProps {
  onSelectAnnotation?: (type: string) => void;
}

const annotationTools = [
  { id: 'fvg', name: 'FVG', label: 'F' },
  { id: 'ob', name: 'Order Block', label: 'O' },
  { id: 'liq', name: 'Liquidity', label: 'L' },
  { id: 'bos', name: 'BOS', label: 'B' },
  { id: 'mss', name: 'MSS', label: 'M' },
];

export function AnnotationToolbar({ onSelectAnnotation }: AnnotationToolbarProps) {
  return (
    <div
      className="flex gap-1 p-2 border-b flex-wrap"
      style={{
        backgroundColor: '#1a1a1a',
        borderColor: '#333333',
      }}
    >
      <span
        className="text-xs px-2 py-1"
        style={{ color: '#999999' }}
      >
        Annotations:
      </span>
      {annotationTools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onSelectAnnotation?.(tool.id)}
          title={tool.name}
          className="px-2 py-1 font-bold text-xs transition border"
          style={{
            backgroundColor: '#2a2a2a',
            color: '#ffffff',
            borderColor: '#333333',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#cc0000';
            e.currentTarget.style.borderColor = '#cc0000';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2a2a2a';
            e.currentTarget.style.borderColor = '#333333';
          }}
        >
          {tool.label}
        </button>
      ))}
    </div>
  );
}
