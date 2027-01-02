'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  MousePointer2,
  PenTool,
  Type,
  Eraser,
  Square,
  Frame,
  MessageSquare,
  Search,
  X,
  ChevronDown,
  AlignLeft,
  AlignRight,
  MoreHorizontal,
  Lock,
  Copy,
  Trash2,
  Bell,
  TrendingUp,
  Circle as CircleIcon,
  Home,
  Plus,
  User,
  Settings,
  Star,
} from 'lucide-react';

export function EditorCanvasEnhanced() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current && stageRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight - 30;
        const stageWidth = 643;
        const stageHeight = 412;
        
        const scaleX = containerWidth / stageWidth;
        const scaleY = containerHeight / stageHeight;
        const newScale = Math.min(scaleX, scaleY);
        
        setScale(newScale);
      }
    };

    updateScale();
    
    const resizeObserver = new ResizeObserver(updateScale);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="editor-canvas"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#141a22',
        backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.07) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
        border: '1px solid #252d38',
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '30px',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '10px',
          borderBottom: '1px solid #252d38',
          zIndex: 10,
        }}
      >
        <span style={{ color: 'white', fontSize: '12px', fontWeight: 600 }}>Canvas</span>
      </div>

      {/* Scaled Stage Container */}
      <div
        style={{
          position: 'absolute',
          top: '30px',
          left: '0',
          right: '0',
          bottom: '0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          ref={stageRef}
          style={{
            width: '643px',
            height: '412px',
            position: 'relative',
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Canvas Label */}
          <div
            style={{
              position: 'absolute',
              left: '234px',
              top: '15px',
              fontSize: '10px',
              color: '#9aa4b2',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Canvas - 9:16 Artboard
          </div>

          {/* Left Toolbar */}
          <div
            style={{
              position: 'absolute',
              left: '12px',
              top: '96px',
              width: '30px',
              height: '220px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '6px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '6px 0',
              gap: '4px',
            }}
          >
            {[
              { icon: MousePointer2, active: false },
              { icon: PenTool, active: false },
              { icon: Type, active: true },
              { icon: Eraser, active: false },
              { icon: Square, active: false },
              { icon: Frame, active: false },
              { icon: MessageSquare, active: false },
              { icon: Search, active: false },
            ].map((tool, idx) => {
              const Icon = tool.icon;
              return (
                <button
                  key={idx}
                  style={{
                    width: '24px',
                    height: '24px',
                    background: tool.active ? 'rgba(0, 255, 204, 0.1)' : 'transparent',
                    border: tool.active ? '1px solid #00FFCC' : '1px solid transparent',
                    borderRadius: '4px',
                    color: tool.active ? '#00FFCC' : '#cbd5e1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: tool.active ? '0 0 12px rgba(0, 255, 204, 0.4)' : 'none',
                    position: 'relative',
                    padding: '0',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={14} strokeWidth={2} />
                  {tool.active && (
                    <MousePointer2
                      size={11}
                      style={{
                        position: 'absolute',
                        bottom: '-5px',
                        right: '-5px',
                        color: 'white',
                        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))',
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Phone Artboard */}
          <div
            style={{
              position: 'absolute',
              left: '234px',
              top: '31px',
              width: '175px',
              height: '353px',
              background: '#121a26',
              borderRadius: '22px',
              border: '2px solid #2a3441',
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            }}
          >
            {/* Status Bar */}
            <div style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '9px', color: '#9aa4b2', fontWeight: 500 }}>9:41</span>
              <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                <div style={{ width: '12px', height: '7px', background: '#9aa4b2', borderRadius: '2px', opacity: 0.4 }} />
                <div style={{ width: '12px', height: '7px', background: '#9aa4b2', borderRadius: '2px', opacity: 0.4 }} />
                <div style={{ width: '16px', height: '7px', border: '1px solid #9aa4b2', borderRadius: '2px', opacity: 0.4 }} />
              </div>
            </div>

            {/* App Header */}
            <div style={{ padding: '0 12px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ width: '50px', height: '10px', background: '#2a3441', borderRadius: '5px' }} />
              <Bell size={13} style={{ color: '#9aa4b2' }} />
            </div>

            {/* Stats Card with Selection */}
            <div
              style={{
                margin: '0 13px 8px',
                padding: '8px',
                background: '#1a2332',
                border: '1px solid #3b82f6',
                borderRadius: '8px',
                height: '48px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                position: 'relative',
              }}
            >
              <TrendingUp size={14} style={{ color: '#3b82f6', flexShrink: 0 }} />
              <div style={{ display: 'flex', gap: '3px', flex: 1 }}>
                {[10, 16, 12].map((h, i) => (
                  <div key={i} style={{ width: '18px', height: `${h}px`, background: '#2a3441', borderRadius: '2px' }} />
                ))}
              </div>
              <div style={{ width: '1px', height: '24px', background: '#2a3441', flexShrink: 0 }} />
              <CircleIcon size={14} style={{ color: '#9aa4b2', flexShrink: 0 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                <div style={{ width: '12px', height: '3px', background: '#2a3441', borderRadius: '2px' }} />
              </div>
              
              {/* Selection Handles */}
              {[
                { top: -3, left: -3 },
                { top: -3, right: -3 },
                { bottom: -3, left: -3 },
                { bottom: -3, right: -3 },
              ].map((pos, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: '5px',
                    height: '5px',
                    background: 'white',
                    borderRadius: '1px',
                    ...pos,
                  }}
                />
              ))}
            </div>

            {/* Chart Card with Purple Border */}
            <div
              style={{
                margin: '0 13px 8px',
                padding: '8px',
                background: '#0f1620',
                border: '2px solid #8b5cf6',
                borderRadius: '8px',
                width: '149px',
                height: '113px',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* 8 Selection Handles */}
              {[
                { top: -4, left: -4 },
                { top: -4, left: '50%', transform: 'translateX(-50%)' },
                { top: -4, right: -4 },
                { top: '50%', left: -4, transform: 'translateY(-50%)' },
                { top: '50%', right: -4, transform: 'translateY(-50%)' },
                { bottom: -4, left: -4 },
                { bottom: -4, left: '50%', transform: 'translateX(-50%)' },
                { bottom: -4, right: -4 },
              ].map((pos, i) => (
                <div
                  key={i}
                  style={{
                    position: 'absolute',
                    width: '5px',
                    height: '5px',
                    background: 'white',
                    borderRadius: '1px',
                    zIndex: 2,
                    ...pos,
                  }}
                />
              ))}

              {/* Inner Teal Selection Box - MARKET STRUCTURE / SHIFT */}
              <div
                style={{
                  width: '120px',
                  padding: '4px 6px',
                  border: '1px solid #00FFCC',
                  borderRadius: '4px',
                  background: 'rgba(0, 255, 204, 0.08)',
                  boxShadow: '0 0 12px rgba(0, 255, 204, 0.3)',
                  marginBottom: '4px',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#00FFCC', lineHeight: 1.3, textAlign: 'left' }}>
                  <div style={{ whiteSpace: 'nowrap' }}>MARKET STRUCTURE</div>
                  <div>SHIFT</div>
                </div>
              </div>

              {/* Candlestick Chart SVG */}
              <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
                <svg
                  width="137"
                  height="50"
                  viewBox="0 0 137 50"
                  style={{ display: 'block', flexShrink: 0 }}
                >
                  {/* Dashed horizontal lines */}
                  <line x1="0" y1="12" x2="137" y2="12" stroke="#2a3441" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
                  <line x1="0" y1="25" x2="137" y2="25" stroke="#2a3441" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
                  <line x1="0" y1="38" x2="137" y2="38" stroke="#2a3441" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.5" />
                  
                  {/* 20 Candlesticks - varied heights showing dip then rally */}
                  {[
                    { x: 5, body: 12, top: 18, wickUp: 4, wickDown: 5, color: '#ef4444' },
                    { x: 11.5, body: 14, top: 20, wickUp: 5, wickDown: 4, color: '#00FFCC' },
                    { x: 18, body: 10, top: 22, wickUp: 3, wickDown: 6, color: '#ef4444' },
                    { x: 24.5, body: 16, top: 19, wickUp: 6, wickDown: 4, color: '#00FFCC' },
                    { x: 31, body: 11, top: 24, wickUp: 4, wickDown: 5, color: '#ef4444' },
                    { x: 37.5, body: 18, top: 21, wickUp: 7, wickDown: 3, color: '#00FFCC' },
                    { x: 44, body: 13, top: 26, wickUp: 5, wickDown: 4, color: '#ef4444' },
                    { x: 50.5, body: 20, top: 20, wickUp: 6, wickDown: 5, color: '#00FFCC' },
                    { x: 57, body: 15, top: 23, wickUp: 4, wickDown: 6, color: '#ef4444' },
                    { x: 63.5, body: 22, top: 16, wickUp: 8, wickDown: 4, color: '#00FFCC' },
                    { x: 70, body: 14, top: 20, wickUp: 5, wickDown: 5, color: '#ef4444' },
                    { x: 76.5, body: 18, top: 15, wickUp: 6, wickDown: 3, color: '#00FFCC' },
                    { x: 83, body: 12, top: 18, wickUp: 4, wickDown: 4, color: '#ef4444' },
                    { x: 89.5, body: 20, top: 12, wickUp: 7, wickDown: 5, color: '#00FFCC' },
                    { x: 96, body: 16, top: 14, wickUp: 5, wickDown: 4, color: '#ef4444' },
                    { x: 102.5, body: 24, top: 9, wickUp: 6, wickDown: 3, color: '#00FFCC' },
                    { x: 109, body: 14, top: 13, wickUp: 4, wickDown: 5, color: '#ef4444' },
                    { x: 115.5, body: 20, top: 8, wickUp: 5, wickDown: 4, color: '#00FFCC' },
                    { x: 122, body: 16, top: 11, wickUp: 6, wickDown: 3, color: '#ef4444' },
                    { x: 128.5, body: 22, top: 6, wickUp: 4, wickDown: 4, color: '#00FFCC' },
                  ].map((candle, i) => {
                    return (
                      <g key={i}>
                        {/* Wick */}
                        <line
                          x1={candle.x}
                          y1={candle.top - candle.wickUp}
                          x2={candle.x}
                          y2={candle.top + candle.body + candle.wickDown}
                          stroke={candle.color}
                          strokeWidth="1"
                          opacity="0.6"
                        />
                        {/* Body */}
                        <rect
                          x={candle.x - 2}
                          y={candle.top}
                          width="4"
                          height={candle.body}
                          fill={candle.color}
                          opacity="0.9"
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* LIQUIDITY SWEEP Label */}
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#00FFCC',
                  letterSpacing: '0.3px',
                  marginTop: '2px',
                }}
              >
                LIQUIDITY SWEEP
              </div>
            </div>

            {/* Action Bar */}
            <div
              style={{
                margin: '0 13px 8px',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center',
                  padding: '4px 12px',
                  background: '#1a2332',
                  border: '1px solid #2a3441',
                  borderRadius: '12px',
                }}
              >
                <Lock size={14} style={{ color: '#cbd5e1', flexShrink: 0 }} />
                <Copy size={14} style={{ color: '#cbd5e1', flexShrink: 0 }} />
                <Trash2 size={14} style={{ color: '#cbd5e1', flexShrink: 0 }} />
              </div>
            </div>

            {/* List Rows */}
            <div style={{ margin: '0 13px 6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[true, false].map((hasToggle, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '4px 6px',
                    background: '#1a2332',
                    borderRadius: '6px',
                  }}
                >
                  <div style={{ width: '18px', height: '18px', background: '#2a3441', borderRadius: '4px', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <div style={{ width: '50px', height: '3px', background: '#2a3441', borderRadius: '2px' }} />
                    <div style={{ width: '35px', height: '2px', background: '#2a3441', borderRadius: '2px', opacity: 0.5 }} />
                  </div>
                  {hasToggle ? (
                    <div
                      style={{
                        width: '22px',
                        height: '12px',
                        background: '#3b82f6',
                        borderRadius: '6px',
                        position: 'relative',
                        flexShrink: 0,
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          right: '2px',
                          top: '2px',
                          width: '8px',
                          height: '8px',
                          background: 'white',
                          borderRadius: '50%',
                        }}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: '28px',
                        height: '12px',
                        border: '1px solid #2a3441',
                        borderRadius: '6px',
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Bottom Nav */}
            <div
              style={{
                position: 'absolute',
                bottom: '0',
                left: '0',
                right: '0',
                padding: '6px 0 4px',
                background: '#0f1620',
                borderTop: '1px solid #2a3441',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '3px' }}>
                {[
                  { icon: Home, label: 'Home' },
                  { icon: Search, label: 'Search' },
                  { icon: Plus, label: 'Add' },
                  { icon: User, label: 'Profile' },
                  { icon: Settings, label: 'Settings' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
                      <Icon size={14} style={{ color: i === 0 ? '#3b82f6' : '#9aa4b2' }} />
                      <span style={{ fontSize: '7px', color: i === 0 ? '#3b82f6' : '#9aa4b2' }}>{item.label}</span>
                    </div>
                  );
                })}
              </div>
              <div
                style={{
                  width: '50px',
                  height: '3px',
                  background: 'white',
                  borderRadius: '2px',
                  margin: '0 auto',
                }}
              />
            </div>
          </div>

          {/* Small Round Icon Button (right of phone) */}
          <button
            style={{
              position: 'absolute',
              left: '420px',
              top: '60px',
              width: '16px',
              height: '16px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#cbd5e1',
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
          >
            <Settings size={10} />
          </button>

          {/* Floating Elements (left of phone) */}
          
          {/* Card with + signs */}
          <div
            style={{
              position: 'absolute',
              left: '142px',
              top: '91px',
              width: '62px',
              height: '44px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '6px',
              padding: '6px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', gap: '4px', justifyContent: 'space-around' }}>
              {[1, 2, 3, 4].map((i) => (
                <Plus key={i} size={10} style={{ color: '#9aa4b2' }} />
              ))}
            </div>
            <div style={{ width: '100%', height: '4px', background: '#2a3441', borderRadius: '2px' }} />
            <div style={{ width: '100%', height: '4px', background: '#2a3441', borderRadius: '2px' }} />
            <div style={{ width: '14px', height: '14px', background: '#8b5cf6', borderRadius: '2px', alignSelf: 'center' }} />
          </div>

          {/* Pill with blue circle */}
          <div
            style={{
              position: 'absolute',
              left: '141px',
              top: '161px',
              width: '62px',
              height: '20px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '10px',
              padding: '4px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ width: '36px', height: '4px', background: '#2a3441', borderRadius: '2px' }} />
            <div style={{ width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%' }} />
          </div>

          {/* Pill with grey dot */}
          <div
            style={{
              position: 'absolute',
              left: '109px',
              top: '192px',
              width: '68px',
              height: '18px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '9px',
              padding: '4px 6px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <div style={{ flex: 1, height: '4px', background: '#2a3441', borderRadius: '2px' }} />
            <div style={{ width: '4px', height: '4px', background: '#9aa4b2', borderRadius: '50%' }} />
          </div>

          {/* Selected Component with Star */}
          <div
            style={{
              position: 'absolute',
              left: '131px',
              top: '267px',
              width: '73px',
              height: '63px',
              background: '#1c232d',
              border: '2px solid #8b5cf6',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px',
            }}
          >
            {/* 8 Selection Handles */}
            {[
              { top: -4, left: -4 },
              { top: -4, left: '50%', transform: 'translateX(-50%)' },
              { top: -4, right: -4 },
              { top: '50%', left: -4, transform: 'translateY(-50%)' },
              { top: '50%', right: -4, transform: 'translateY(-50%)' },
              { bottom: -4, left: -4 },
              { bottom: -4, left: '50%', transform: 'translateX(-50%)' },
              { bottom: -4, right: -4 },
            ].map((pos, i) => (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: '5px',
                  height: '5px',
                  background: 'white',
                  borderRadius: '1px',
                  ...pos,
                }}
              />
            ))}
            
            <div style={{ width: '100%', height: '4px', background: '#8b5cf6', borderRadius: '2px' }} />
            <Star size={24} style={{ color: '#9aa4b2' }} />
            <div style={{ width: '50px', height: '8px', background: '#2a3441', borderRadius: '2px' }} />
          </div>

          {/* Text Format Toolbar */}
          <div
            style={{
              position: 'absolute',
              left: '401px',
              top: '187px',
              width: '186px',
              background: '#1c232d',
              border: '1px solid #252d38',
              borderRadius: '6px',
              padding: '6px 8px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            {/* Row 1 */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <select
                style={{
                  flex: 1,
                  background: '#252d38',
                  border: 'none',
                  color: 'white',
                  fontSize: '11px',
                  padding: '4px 6px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <option>Inter</option>
              </select>
              <select
                style={{
                  width: '50px',
                  background: '#252d38',
                  border: 'none',
                  color: 'white',
                  fontSize: '11px',
                  padding: '4px 6px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                }}
              >
                <option>28</option>
              </select>
              <button
                style={{
                  width: '20px',
                  height: '20px',
                  background: 'transparent',
                  border: 'none',
                  color: '#cbd5e1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <X size={14} />
              </button>
            </div>

            {/* Row 2 */}
            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
              {['B', 'I', 'U'].map((letter) => (
                <button
                  key={letter}
                  style={{
                    width: '22px',
                    height: '22px',
                    background: '#252d38',
                    border: 'none',
                    borderRadius: '4px',
                    color: 'white',
                    fontSize: '11px',
                    fontWeight: letter === 'B' ? 'bold' : letter === 'I' ? 'normal' : 'normal',
                    fontStyle: letter === 'I' ? 'italic' : 'normal',
                    textDecoration: letter === 'U' ? 'underline' : 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                    flexShrink: 0,
                  }}
                >
                  {letter}
                </button>
              ))}
              
              {/* Teal Color Swatch */}
              <button
                style={{
                  width: '32px',
                  height: '22px',
                  background: '#00FFCC',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <ChevronDown size={12} style={{ color: '#000' }} />
              </button>

              <button
                style={{
                  width: '22px',
                  height: '22px',
                  background: '#252d38',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <AlignLeft size={12} />
              </button>

              <button
                style={{
                  width: '22px',
                  height: '22px',
                  background: '#252d38',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <AlignRight size={12} />
              </button>

              <button
                style={{
                  width: '22px',
                  height: '22px',
                  background: '#252d38',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                <MoreHorizontal size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
