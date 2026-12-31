'use client';

import React from 'react';
import {
  LayoutGrid, Spline, PanelsTopLeft, Upload,
  Images, Component, WandSparkles, Bell, Settings,
} from 'lucide-react';
import { ChartFlowLogo } from './ChartFlowLogo';

interface TopNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSettingsClick?: () => void;
}

const TABS = [
  { id: 'Dashboard',        label: 'Dashboard',        Icon: LayoutGrid },
  { id: 'Animation Editor', label: 'Animation Editor', Icon: Spline },
  { id: 'Templates',        label: 'Templates',        Icon: PanelsTopLeft },
  { id: 'Export Studio',    label: 'Export Studio',    Icon: Upload },
  { id: 'Media Library',    label: 'Media Library',    Icon: Images },
  { id: 'Pattern Builder',  label: 'Pattern Builder',  Icon: Component },
  { id: 'AI Studio',        label: 'AI Studio',        Icon: WandSparkles },
];

const HIDE_SEARCH = new Set(['Export Studio','Media Library','Pattern Builder','AI Studio']);

const styles = `
  .topnav {
    height: 64px;
    background-color: #141C25;
    border-bottom: 1px solid #2A343F;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    -webkit-font-smoothing: antialiased;
    flex-shrink: 0;
    gap: 12px;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .topnav-brand {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
    min-width: 0;
  }

  .topnav-brand-title {
    font-size: 15px;
    font-weight: 600;
    color: #E6E8EB;
    white-space: nowrap;
  }

  .topnav-logo-tile {
    width: 30px;
    height: 30px;
    border-radius: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    overflow: hidden;
  }

  .topnav-tabs-wrap {
    flex: 1;
    display: flex;
    justify-content: center;
    min-width: 0;
  }

  .topnav-tabs {
    height: 36px;
    padding: 3px;
    gap: 1px;
    background-color: #1A212B;
    border: 1px solid #2A343F;
    border-radius: 8px;
    display: flex;
    align-items: center;
  }

  .topnav-tab {
    height: 28px;
    padding: 0 9px;
    border-radius: 5px;
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 500;
    border: none;
    cursor: pointer;
    background-color: transparent;
    color: #9FA8B3;
    transition: all 150ms ease;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .topnav-tab:hover {
    background-color: #282F3D;
    color: #E6E8EB;
  }

  .topnav-tab.active {
    background-color: #282F3D;
    color: #E6E8EB;
  }

  .topnav-tab svg {
    flex-shrink: 0;
  }

  .topnav-right {
    display: flex;
    align-items: center;
    flex-shrink: 0;
    gap: 6px;
  }

  .topnav-icon-btn {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    color: #9FA8B3;
    transition: all 150ms ease;
    border-radius: 7px;
    position: relative;
  }

  .topnav-icon-btn:hover {
    color: #E6E8EB;
    background: #1A212B;
    border-color: #2A343F;
  }

  .topnav-icon-btn.has-notification::after {
    content: '';
    position: absolute;
    top: 8px;
    right: 8px;
    width: 6px;
    height: 6px;
    background: #EF4444;
    border-radius: 50%;
    border: 1.5px solid #141C25;
  }

  .topnav-avatar-btn {
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: transparent;
    border: 1px solid transparent;
    cursor: pointer;
    transition: all 150ms ease;
    border-radius: 50%;
    padding: 0;
    position: relative;
  }

  .topnav-avatar-btn:hover {
    border-color: #2A343F;
    box-shadow: 0 0 0 3px rgba(42, 52, 63, 0.3);
  }

  .topnav-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
    display: block;
  }
`;

export function TopNav({ activeTab, onTabChange, onSettingsClick }: TopNavProps) {
  return (
    <>
      <style>{styles}</style>
      <div className="topnav">
        {/* Brand */}
        <div className="topnav-brand">
          <div className="topnav-logo-tile">
            <ChartFlowLogo size={26} />
          </div>
          <span className="topnav-brand-title">ChartFlow</span>
        </div>

        {/* Tabs — centered, flexible */}
        <div className="topnav-tabs-wrap">
          <div className="topnav-tabs">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                className={`topnav-tab${activeTab === id ? ' active' : ''}`}
                onClick={() => onTabChange(id)}
              >
                <Icon size={13} strokeWidth={1.5} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right */}
        <div className="topnav-right">
          <button className="topnav-icon-btn has-notification" title="Notifications">
            <Bell size={19} strokeWidth={1.5} />
          </button>
          <button className="topnav-avatar-btn" title="Profile">
            <img src="https://i.pravatar.cc/32?img=1" alt="User" className="topnav-avatar" />
          </button>
          <button className="topnav-icon-btn" onClick={onSettingsClick} title="Settings">
            <Settings size={19} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </>
  );
}
