'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Home, Upload } from 'lucide-react';
import { ChartFlowLogo } from '../editor/ChartFlowLogo';

interface EditorHeaderProps {
  projectTitle: string;
}

export function EditorHeader({ projectTitle }: EditorHeaderProps) {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [screenWidth, setScreenWidth] = useState(1920);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenu(null);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleMenuClick = (menu: string) => {
    setActiveMenu(activeMenu === menu ? null : menu);
  };

  const handleDashboard = () => {
    window.location.href = '/dashboard';
  };

  const handleExport = () => {
    alert('Export functionality coming soon');
  };

  // Responsive breakpoints
  const isNarrow = screenWidth < 768;
  const isCompact = screenWidth >= 768 && screenWidth < 1024;
  const isMedium = screenWidth >= 1024 && screenWidth < 1280;
  const isStandard = screenWidth >= 1280;

  const menuItems = ['File', 'Edit', 'Layout', 'Tools', 'View', 'Export'];
  const showInlineMenus = screenWidth >= 1280;

  return (
    <header
      style={{
        height: '48px',
        width: '100%',
        background: '#0A0D12',
        borderBottom: '1px solid #1C2027',
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: '13px',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      {/* LEFT SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        {/* Logo */}
        <ChartFlowLogo size={22} />
        {!isNarrow && (
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', whiteSpace: 'nowrap' }}>
            ChartFlow
          </span>
        )}
      </div>

      {!isNarrow && (
        <>
          <div style={{ width: '20px', flexShrink: 0 }} />

          {/* Dashboard Button */}
          <button
            onClick={handleDashboard}
            style={{
              height: '30px',
              padding: isCompact || isMedium ? '0 8px' : '0 12px',
              background: '#1A1F27',
              borderRadius: '6px',
              border: 'none',
              color: '#E8EAED',
              fontWeight: 500,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 120ms ease',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#232933';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#1A1F27';
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #22D3C5';
              e.currentTarget.style.outlineOffset = '0';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
            aria-label="Go to Dashboard"
          >
            <Home size={15} strokeWidth={2} />
            {!isCompact && !isMedium && <span>Dashboard</span>}
          </button>

          <div style={{ width: '12px', flexShrink: 0 }} />
          <div style={{ width: '1px', height: '24px', background: '#2A2E35', flexShrink: 0 }} />
          <div style={{ width: '12px', flexShrink: 0 }} />
        </>
      )}

      {/* Menu Button */}
      <div style={{ position: 'relative', flexShrink: 0 }} ref={menuRef}>
        <button
          onClick={() => handleMenuClick('Menu')}
          style={{
            height: '30px',
            padding: isMedium ? '0 8px' : '0 12px',
            background: activeMenu === 'Menu' ? '#232933' : '#1A1F27',
            borderRadius: '6px',
            border: 'none',
            color: '#E8EAED',
            fontWeight: 500,
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            transition: 'all 120ms ease',
          }}
          onMouseEnter={(e) => {
            if (activeMenu !== 'Menu') e.currentTarget.style.background = '#232933';
          }}
          onMouseLeave={(e) => {
            if (activeMenu !== 'Menu') e.currentTarget.style.background = '#1A1F27';
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = '2px solid #22D3C5';
            e.currentTarget.style.outlineOffset = '0';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}
          aria-label="Menu"
          aria-expanded={activeMenu === 'Menu'}
        >
          <span>Menu</span>
          <ChevronDown size={14} strokeWidth={2} />
        </button>

        {/* Menu Dropdown */}
        {activeMenu === 'Menu' && (
          <>
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 999,
              }}
              onClick={() => setActiveMenu(null)}
              aria-hidden="true"
            />
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                left: 0,
                minWidth: '200px',
                background: '#17191D',
                border: '1px solid #2A2E35',
                borderRadius: '8px',
                padding: '4px',
                boxShadow: '0 12px 32px rgba(0, 0, 0, 0.55)',
                zIndex: 1000,
              }}
              role="menu"
            >
              {(isMedium ? menuItems : ['Back to Dashboard', 'Settings']).map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    if (item === 'Back to Dashboard') handleDashboard();
                    else alert(`${item} coming soon`);
                    setActiveMenu(null);
                  }}
                  style={{
                    width: '100%',
                    height: '30px',
                    padding: '0 12px',
                    background: 'transparent',
                    border: 'none',
                    color: '#E8EAED',
                    fontSize: '13px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderRadius: '4px',
                    transition: 'all 120ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#232933';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                  role="menuitem"
                >
                  {item}
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Inline Menu Items (1280px+) */}
      {showInlineMenus && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
          {menuItems.map((item) => (
            <button
              key={item}
              onClick={() => alert(`${item} coming soon`)}
              style={{
                height: '30px',
                padding: '0 10px',
                background: 'transparent',
                border: 'none',
                color: '#9AA0A8',
                fontSize: '13px',
                fontWeight: 400,
                cursor: 'pointer',
                transition: 'all 120ms ease',
                borderRadius: '4px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#1A1F27';
                e.currentTarget.style.color = '#E8EAED';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = '#9AA0A8';
              }}
              onFocus={(e) => {
                e.currentTarget.style.outline = '2px solid #22D3C5';
                e.currentTarget.style.outlineOffset = '0';
              }}
              onBlur={(e) => {
                e.currentTarget.style.outline = 'none';
              }}
              aria-label={item}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {/* CENTER - Project Title */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          maxWidth: isNarrow ? '40%' : isMedium ? '30%' : '40%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontSize: '13px',
          fontWeight: 400,
          color: '#C9CDD3',
          pointerEvents: 'none',
        }}
      >
        {isNarrow ? `${projectTitle.substring(0, 15)}...` : `${projectTitle} - 9:16 [Saved]`}
      </div>

      {/* Spacer */}
      <div style={{ flex: 1, minWidth: 0 }} />

      {/* RIGHT SECTION */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        {/* Account Button */}
        {!isNarrow && (
          <button
            onClick={() => alert('Account coming soon')}
            style={{
              height: '30px',
              padding: '0 12px 0 8px',
              background: '#1A1F27',
              borderRadius: '6px',
              border: 'none',
              color: '#E8EAED',
              fontWeight: 500,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              transition: 'all 120ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#232933';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#1A1F27';
            }}
            onFocus={(e) => {
              e.currentTarget.style.outline = '2px solid #22D3C5';
              e.currentTarget.style.outlineOffset = '0';
            }}
            onBlur={(e) => {
              e.currentTarget.style.outline = 'none';
            }}
            aria-label="Account"
          >
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: '#22C5C5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 600,
                color: '#041014',
              }}
            >
              A
            </div>
            <span>Account</span>
          </button>
        )}

        {/* Export Button */}
        <button
          onClick={handleExport}
          style={{
            height: '30px',
            padding: isNarrow ? '0 10px' : '0 14px',
            background: '#22C5C5',
            borderRadius: '6px',
            border: 'none',
            color: '#041014',
            fontWeight: 600,
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            transition: 'all 120ms ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.filter = 'brightness(1.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.filter = 'brightness(1)';
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = '2px solid #22D3C5';
            e.currentTarget.style.outlineOffset = '0';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}
          aria-label="Export"
        >
          <Upload size={15} strokeWidth={2.5} />
          {!isNarrow && <span>Export</span>}
        </button>
      </div>
    </header>
  );
}
