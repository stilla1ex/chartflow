'use client';

import React from 'react';
import { useChartStore } from '@/src/store/useChartStore';
import { AlertTriangle } from 'lucide-react';

const css = `
  .conflict-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.75);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    animation: fadeIn 150ms ease;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  .conflict-dialog {
    background-color: #1A212B;
    border: 1px solid #2A323D;
    border-radius: 8px;
    padding: 24px;
    max-width: 480px;
    width: 90%;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
  }

  .conflict-header {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 16px;
  }

  .conflict-icon {
    width: 24px;
    height: 24px;
    color: #F59E0B;
    flex-shrink: 0;
  }

  .conflict-title {
    font-size: 16px;
    font-weight: 600;
    color: #E6E8EB;
    margin-bottom: 4px;
  }

  .conflict-message {
    font-size: 14px;
    color: #9AA1AC;
    line-height: 1.5;
  }

  .conflict-details {
    background-color: #11161F;
    border: 1px solid #222833;
    border-radius: 4px;
    padding: 12px;
    margin: 16px 0;
    font-size: 12px;
    color: #7C848F;
    line-height: 1.6;
  }

  .conflict-actions {
    display: flex;
    gap: 12px;
    margin-top: 20px;
  }

  .conflict-btn {
    flex: 1;
    height: 36px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 150ms ease;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .conflict-btn-secondary {
    background-color: #1F2630;
    border: 1px solid #2A323D;
    color: #E6E8EB;
  }

  .conflict-btn-secondary:hover {
    background-color: #2A313C;
  }

  .conflict-btn-primary {
    background-color: #3B82F6;
    color: #FFFFFF;
  }

  .conflict-btn-primary:hover {
    background-color: #2563EB;
  }
`;

export function ConflictDialog() {
  const saveStatus = useChartStore((s) => s.saveStatus);
  const conflictData = useChartStore((s) => s.conflictData);
  const resolveConflict = useChartStore((s) => s.resolveConflict);
  const clearSaveStatus = useChartStore((s) => s.clearSaveStatus);

  if (saveStatus !== 'conflict' || !conflictData) {
    return null;
  }

  const handleReload = async () => {
    try {
      await resolveConflict('reload');
    } catch (error) {
      console.error('Failed to reload:', error);
    }
  };

  const handleSaveAsCopy = async () => {
    try {
      await resolveConflict('save-as-copy');
    } catch (error) {
      console.error('Failed to save as copy:', error);
    }
  };

  return (
    <>
      <style>{css}</style>
      <div className="conflict-overlay">
        <div className="conflict-dialog">
          <div className="conflict-header">
            <AlertTriangle className="conflict-icon" />
            <div>
              <div className="conflict-title">Version Conflict</div>
              <div className="conflict-message">
                This project has been modified by another client or browser tab.
              </div>
            </div>
          </div>

          <div className="conflict-details">
            <div>• Your local version: v{conflictData.clientVersion}</div>
            <div>• Current server version: v{conflictData.currentVersion}</div>
            <div style={{ marginTop: 8 }}>
              You can reload to get the latest version, or save your changes as a copy to keep both versions.
            </div>
          </div>

          <div className="conflict-actions">
            <button
              className="conflict-btn conflict-btn-secondary"
              onClick={handleReload}
            >
              Reload from Server
            </button>
            <button
              className="conflict-btn conflict-btn-primary"
              onClick={handleSaveAsCopy}
            >
              Save as Copy
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
