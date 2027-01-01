'use client';

import React from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { AlertCircle, Check, Loader2 } from 'lucide-react';

const css = `
  .save-status {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 500;
    padding: 4px 10px;
    border-radius: 4px;
    transition: all 150ms ease;
  }

  .save-status-idle {
    color: #F59E0B;
    background-color: rgba(245, 158, 11, 0.1);
  }

  .save-status-saving {
    color: #3B82F6;
    background-color: rgba(59, 130, 246, 0.1);
  }

  .save-status-saved {
    color: #10B981;
    background-color: rgba(16, 185, 129, 0.1);
  }

  .save-status-error {
    color: #EF4444;
    background-color: rgba(239, 68, 68, 0.1);
    cursor: pointer;
  }

  .save-status-error:hover {
    background-color: rgba(239, 68, 68, 0.15);
  }

  .save-status-conflict {
    color: #F59E0B;
    background-color: rgba(245, 158, 11, 0.15);
  }

  .save-status-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .save-status-spinner {
    animation: spin 1s linear infinite;
  }
`;

export function SaveStatus() {
  const saveStatus = useChartStore((s) => s.saveStatus);
  const saveError = useChartStore((s) => s.saveError);
  const pendingChanges = useChartStore((s) => s.pendingChanges);
  const saveToServer = useChartStore((s) => s.saveToServer);

  const handleRetry = async () => {
    if (saveStatus === 'error') {
      try {
        await saveToServer();
      } catch (error) {
        // Error handled in store
      }
    }
  };

  // Show pending changes when idle
  const status = saveStatus === 'idle' && pendingChanges ? 'unsaved' : saveStatus;

  const statusConfig = {
    unsaved: {
      className: 'save-status-idle',
      icon: <AlertCircle className="save-status-icon" />,
      text: 'Unsaved changes',
    },
    saving: {
      className: 'save-status-saving',
      icon: <Loader2 className="save-status-icon save-status-spinner" />,
      text: 'Saving...',
    },
    saved: {
      className: 'save-status-saved',
      icon: <Check className="save-status-icon" />,
      text: 'Saved',
    },
    error: {
      className: 'save-status-error',
      icon: <AlertCircle className="save-status-icon" />,
      text: 'Save failed - Retry',
    },
    conflict: {
      className: 'save-status-conflict',
      icon: <AlertCircle className="save-status-icon" />,
      text: 'Version conflict',
    },
    idle: {
      className: 'save-status-saved',
      icon: null,
      text: '',
    },
  };

  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.idle;

  if (!config.text) {
    return null;
  }

  return (
    <>
      <style>{css}</style>
      <div 
        className={`save-status ${config.className}`}
        onClick={saveStatus === 'error' ? handleRetry : undefined}
        title={saveError || undefined}
      >
        {config.icon}
        <span>{config.text}</span>
      </div>
    </>
  );
}
