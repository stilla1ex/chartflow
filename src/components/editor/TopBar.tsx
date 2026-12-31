'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutGrid, Play, PanelsTopLeft, Download, Undo2, Redo2, ChartCandlestick, ArrowUp, SkipBack, Eye, Settings, Users, Pause, Mic, Plus } from 'lucide-react';
import { useChartStore } from '@/src/store/useChartStore';

const styles = `
  .topbar-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    box-sizing: border-box;
  }

  .topnav {
    height: 64px;
    background-color: #0D1018;
    border-bottom: 1px solid #222833;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    letter-spacing: 0;
    -webkit-font-smoothing: antialiased;
  }

  .topnav-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .topnav-logo-tile {
    width: 36px;
    height: 36px;
    background-color: #12302F;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .topnav-logo-tile svg {
    width: 22px;
    height: 22px;
    color: #2DD4BF;
    stroke-width: 1.5;
  }

  .topnav-brand-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .topnav-brand-title {
    font-size: 17px;
    line-height: 20px;
    font-weight: 600;
    color: #E6E8EB;
  }

  .topnav-brand-subtitle {
    font-size: 11px;
    line-height: 14px;
    font-weight: 400;
    color: #7C848F;
  }

  .topnav-center {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .topnav-tabs {
    height: 40px;
    padding: 4px;
    gap: 4px;
    background-color: #1A212B;
    border: 1px solid #222833;
    border-radius: 8px;
    display: flex;
    align-items: center;
  }

  .topnav-tab {
    height: 30px;
    padding: 0 14px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    background-color: transparent;
    color: #9AA1AC;
    transition: all 150ms ease;
  }

  .topnav-tab:hover {
    background-color: #2A313C;
  }

  .topnav-tab.active {
    background-color: #2A313C;
    color: #E6E8EB;
  }

  .topnav-tab svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.5;
    color: currentColor;
  }

  .topnav-right {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .topnav-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
  }

  .projectbar {
    height: 44px;
    background-color: #11161F;
    border-bottom: 1px solid #222833;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: flex-start;
    box-sizing: border-box;
    letter-spacing: 0;
    -webkit-font-smoothing: antialiased;
    position: relative;
  }

  .projectbar-left {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .projectbar-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .projectbar-title {
    font-size: 13px;
    line-height: 16px;
    font-weight: 600;
    color: #E6E8EB;
    white-space: nowrap;
  }

  .projectbar-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .projectbar-badge {
    height: 18px;
    padding: 0 6px;
    font-size: 10px;
    line-height: 18px;
    color: #9AA1AC;
    background-color: #1A212B;
    border: 1px solid #222833;
    border-radius: 3px;
    white-space: nowrap;
  }

  .projectbar-status {
    font-size: 10px;
    color: #7C848F;
  }

  .projectbar-divider {
    width: 1px;
    height: 24px;
    background-color: #222833;
    margin: 0 10px;
  }

  .projectbar-undo-redo {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .projectbar-icon-btn {
    background-color: transparent;
    border: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    color: #9AA1AC;
    transition: color 150ms ease;
  }

  .projectbar-icon-btn:hover {
    color: #E6E8EB;
  }

  .projectbar-icon-btn.disabled {
    color: rgba(230, 232, 235, 0.25);
    cursor: not-allowed;
  }

  .projectbar-icon-btn svg {
    width: 15px;
    height: 15px;
    stroke-width: 1.5;
    color: currentColor;
  }

  .projectbar-center {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .projectbar-center-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    color: #9AA1AC;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    transition: color 150ms ease;
  }

  .projectbar-center-icon:hover {
    color: #E6E8EB;
  }

  .projectbar-timecode {
    height: 28px;
    padding: 0 12px;
    background-color: transparent;
    border: none;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 500;
    color: #E6E8EB;
    gap: 3px;
  }

  .projectbar-timecode-current {
    color: #E6E8EB;
  }

  .projectbar-timecode-sep {
    color: #7C848F;
    margin: 0 2px;
  }

  .projectbar-timecode-total {
    color: #7C848F;
  }

  .projectbar-fps {
    font-size: 11px;
    color: #7C848F;
    margin-left: 4px;
  }

  .projectbar-right {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
  }

  .projectbar-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    border: none;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: all 150ms ease;
    white-space: nowrap;
  }

  .projectbar-btn-preview {
    height: 28px;
    padding: 0 12px;
    background-color: #1A212B;
    border: 1px solid #222833;
    color: #E6E8EB;
  }

  .projectbar-btn-preview:hover {
    background-color: #2A313C;
  }

  .projectbar-btn-export {
    height: 28px;
    padding: 0 12px;
    background-color: #C3CAD3;
    color: #11161F;
    font-weight: 600;
  }

  .projectbar-btn-export:hover {
    filter: brightness(1.05);
  }

  .projectbar-right-icons {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-left: 4px;
  }

  .projectbar-right-icons svg {
    width: 16px;
    height: 16px;
    stroke-width: 1.5;
    color: #9AA1AC;
    cursor: pointer;
    transition: color 150ms ease;
  }

  .projectbar-right-icons svg:hover {
    color: #E6E8EB;
  }
`;

export function TopBar({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState('Animation Editor');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const router = useRouter();

  // Store subscriptions
  const currentProject = useChartStore((state) => state.currentProject);
  const isPlaying = useChartStore((state) => state.isPlaying);
  const currentTime = useChartStore((state) => state.currentTime);
  const historyIndex = useChartStore((state) => state.historyIndex);
  const history = useChartStore((state) => state.history);

  // Store actions
  const updateProjectName = useChartStore((state) => state.updateProjectName);
  const play = useChartStore((state) => state.play);
  const pause = useChartStore((state) => state.pause);
  const seek = useChartStore((state) => state.seek);
  const undo = useChartStore((state) => state.undo);
  const redo = useChartStore((state) => state.redo);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    switch (tab) {
      case 'Dashboard':
        router.push('/dashboard');
        break;
      case 'Animation Editor':
        router.push('/editor');
        break;
      case 'Templates':
        router.push('/templates');
        break;
      case 'Export Studio':
        router.push('/export');
        break;
      case 'Media Library':
        router.push('/media');
        break;
      case 'Pattern Builder':
        router.push('/patterns');
        break;
      case 'AI Studio':
        router.push('/ai-studio');
        break;
    }
  };

  // Playback simulation
  useEffect(() => {
    if (!isPlaying || !currentProject) return;

    const interval = setInterval(() => {
      const nextTime = currentTime + 1 / (currentProject.settings.fps || 30);
      if (nextTime >= currentProject.settings.duration) {
        pause();
        seek(0);
      } else {
        seek(nextTime);
      }
    }, 1000 / (currentProject.settings.fps || 30));

    return () => clearInterval(interval);
  }, [isPlaying, currentTime, currentProject, pause, seek]);

  const handleTitleClick = () => {
    if (currentProject) {
      setEditTitle(currentProject.name);
      setIsEditingTitle(true);
    }
  };

  const handleTitleChange = (newTitle: string) => {
    if (newTitle.trim()) {
      updateProjectName(newTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const formatTimecode = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toFixed(2).padStart(5, '0')}`;
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  const tabs = [
    { id: 'Dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'Animation Editor', label: 'Animation Editor', icon: Play },
    { id: 'Templates', label: 'Templates', icon: PanelsTopLeft },
    { id: 'Export Studio', label: 'Export Studio', icon: Download },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="topbar-container">
        {/* Row 1: TopNav */}
        <div className="topnav">
          {/* Left: Brand */}
          <div className="topnav-brand">
            <div className="topnav-logo-tile">
              <img src="/logo.png" alt="ChartFlow" width={22} height={22} style={{ objectFit: 'contain' }} />
            </div>
            <div className="topnav-brand-text">
              <div className="topnav-brand-title">ChartFlow</div>
              <div className="topnav-brand-subtitle">Bring market movements to life</div>
            </div>
          </div>

          {/* Center: Segmented Control */}
          <div className="topnav-center">
            <div className="topnav-tabs">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    className={`topnav-tab ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => handleTabChange(tab.id)}
                  >
                    <IconComponent size={16} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Avatar */}
          <div className="topnav-right">
            <img
              src="https://i.pravatar.cc/32?img=1"
              alt="User"
              className="topnav-avatar"
            />
          </div>
        </div>

        {/* Row 2: ProjectBar */}
        <div className="projectbar">
          {/* Left: title, badge, draft, divider, undo/redo */}
          <div className="projectbar-left">
            <div className="projectbar-info">
              <div className="projectbar-title" onClick={handleTitleClick} style={{ cursor: 'pointer' }}>
                {currentProject?.name || 'Untitled Project'}
              </div>
              <div className="projectbar-meta">
                <div className="projectbar-badge">
                  {currentProject?.settings.width}x{currentProject?.settings.height} • {currentProject?.settings.aspectRatio}
                </div>
                <div className="projectbar-status">Draft saved</div>
              </div>
            </div>

            <div className="projectbar-divider" />

            <div className="projectbar-undo-redo">
              <button className={`projectbar-icon-btn${!canUndo ? ' disabled' : ''}`} onClick={undo} disabled={!canUndo} title="Undo">
                <Undo2 size={15} />
              </button>
              <button className={`projectbar-icon-btn${!canRedo ? ' disabled' : ''}`} onClick={redo} disabled={!canRedo} title="Redo">
                <Redo2 size={15} />
              </button>
            </div>
          </div>

          {/* Center: play + skip + timecode + fps */}
          <div className="projectbar-center">
            <button className="projectbar-center-icon" onClick={() => (isPlaying ? pause() : play())} title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button className="projectbar-center-icon" onClick={() => seek(0)} title="Skip to start">
              <SkipBack size={15} />
            </button>
            <div className="projectbar-timecode">
              <span className="projectbar-timecode-current">{formatTimecode(currentTime)}</span>
              <span className="projectbar-timecode-sep">/</span>
              <span className="projectbar-timecode-total">{formatTimecode(currentProject?.settings.duration || 0)}</span>
            </div>
            <span className="projectbar-fps">FPS: {currentProject?.settings.fps || 30}</span>
          </div>

          {/* Right: Preview + Export Video + icons */}
          <div className="projectbar-right">
            {rightSlot ? rightSlot : (
              <>
                <button className="projectbar-btn projectbar-btn-preview">
                  <Play size={13} />
                  Preview
                </button>
                <button className="projectbar-btn projectbar-btn-export">
                  <ArrowUp size={13} />
                  Export Video
                </button>
              </>
            )}
            <div className="projectbar-right-icons">
              <Users size={16} />
              <Settings size={16} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
