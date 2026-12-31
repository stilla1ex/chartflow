'use client';

import React, { useState } from 'react';
import {
  LayoutGrid, FileText, Users, Box, Crosshair, ShoppingCart,
  Search, Save, Plus, Pencil, Play, X,
} from 'lucide-react';
import { TC1, TC2, TC3, TC4, TC5, TC6, TC7, TC8 } from './TemplateCharts';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Template {
  id: number;
  title: string;
  meta: string;
  ratio: string;
  tags: string[];
  usage: string;
  Chart: React.FC;
  wide: boolean;
}

// ── Mock data ─────────────────────────────────────────────────────────────────

const TEMPLATES: Template[] = [
  { id: 1, title: 'Liquidity Sweep & MSS Reversal',    meta: '9:16 Vertical • 00:12 • 30 FPS', ratio: '9:16', tags: ['SMC','Liquidity','Reversal'],          usage: '1.4k', Chart: TC1, wide: false },
  { id: 2, title: 'Bullish BOS & Order Block Entry',   meta: '9:16 Vertical • 00:15 • 30 FPS', ratio: '9:16', tags: ['BOS','Order Block','Trend'],           usage: '920',  Chart: TC2, wide: false },
  { id: 3, title: 'Fair Value Gap (FVG) Mitigation',   meta: '9:16 Vertical • 00:10 • 30 FPS', ratio: '9:16', tags: ['FVG','Imbalance','SMC'],               usage: '810',  Chart: TC3, wide: false },
  { id: 4, title: 'Multi-Timeframe MSS Breakdown',     meta: '9:16 Vertical • 00:18 • 60 FPS', ratio: '9:16', tags: ['Multi-TF','MSS','Zoom'],               usage: '690',  Chart: TC4, wide: false },
  { id: 5, title: 'Equal Highs & Sell-Side Sweep',     meta: '9:16 Vertical • 00:14 • 30 FPS', ratio: '9:16', tags: ['SSL Sweep','Reversal','Liquidity'],    usage: '540',  Chart: TC5, wide: false },
  { id: 6, title: 'Breaker Block Retest Setup',        meta: '9:16 Vertical • 00:11 • 30 FPS', ratio: '9:16', tags: ['Breaker Block','Retest','SMC'],        usage: '420',  Chart: TC6, wide: false },
  { id: 7, title: 'Classic Break of Structure (BOS)', meta: '16:9 Widescreen • 00:20 • 30 FPS', ratio: '16:9', tags: ['BOS','Uptrend','Basic'],             usage: '1.1k', Chart: TC7, wide: true  },
  { id: 8, title: 'London Session Sweep & Displace',   meta: '9:16 Vertical • 00:16 • 30 FPS', ratio: '9:16', tags: ['London Session','Sweep','SMC'],        usage: '730',  Chart: TC8, wide: false },
];

const CHIPS = [
  'All Concepts', 'Liquidity Sweep', 'MSS (Market Structure Shift)',
  'BOS (Break of Structure)', 'FVG (Fair Value Gap)', 'Order Block (OB)',
  'Supply & Demand', 'Consolidation', 'Multi-Timeframe',
];

const CHIP_TAG: Record<string, string> = {
  'Liquidity Sweep': 'Liquidity',
  'MSS (Market Structure Shift)': 'MSS',
  'BOS (Break of Structure)': 'BOS',
  'FVG (Fair Value Gap)': 'FVG',
  'Order Block (OB)': 'Order Block',
  'Supply & Demand': 'Supply & Demand',
  'Consolidation': 'Consolidation',
  'Multi-Timeframe': 'Multi-TF',
};

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = `
  .tpl-root {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #131B24;
  }

  /* ── Sidebar ── */
  .tpl-sidebar {
    width: 272px;
    flex-shrink: 0;
    background: #131B24;
    border-right: 1px solid #2A343F;
    display: flex;
    flex-direction: column;
    padding: 16px 16px 20px;
  }

  .tpl-nav-item {
    width: 240px;
    height: 36px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 12px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    color: #9FA8B3;
    cursor: pointer;
    background: transparent;
    border: none;
    transition: background 150ms, color 150ms;
    position: relative;
    margin-bottom: 4px;
  }

  .tpl-nav-item.active { background: #282F3D; color: #E6E8EB; }
  .tpl-nav-item:hover:not(.active) { background: #1A222C; color: #E6E8EB; }

  .tpl-badge {
    margin-left: auto;
    min-width: 20px;
    height: 18px;
    padding: 0 6px;
    background: #282F3D;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 600;
    color: #9FA8B3;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .tpl-sidebar-bottom { margin-top: auto; }
  .tpl-sidebar-divider { height: 1px; background: #2A343F; margin: 16px 0; }

  .tpl-storage-wrap {
    width: 240px; height: 4px;
    background: #2A343F; border-radius: 2px; margin-bottom: 8px;
  }
  .tpl-storage-fill { width: 42%; height: 100%; background: #C3CAD3; border-radius: 2px; }
  .tpl-storage-label { font-size: 12px; color: #77818B; }

  /* ── Main ── */
  .tpl-main {
    flex: 1; display: flex; flex-direction: column; overflow: hidden; background: #131B24;
  }

  /* ── Page header ── */
  .tpl-page-header {
    height: 89px; padding: 0 24px;
    border-bottom: 1px solid #2A343F;
    display: flex; align-items: center; gap: 24px; flex-shrink: 0;
  }

  .tpl-page-title   { font-size: 20px; font-weight: 600; color: #E6E8EB; line-height: 1.2; }
  .tpl-page-sub     { font-size: 13px; color: #77818B; margin-top: 2px; }

  .tpl-search-wrap {
    width: 360px; height: 36px;
    background: #1F2833; border: 1px solid #2A343F; border-radius: 6px;
    display: flex; align-items: center; gap: 8px; padding: 0 12px;
    color: #77818B; flex-shrink: 0;
  }
  .tpl-search-wrap input {
    background: transparent; border: none; color: #E6E8EB;
    font-size: 13px; outline: none; flex: 1;
  }
  .tpl-search-wrap input::placeholder { color: #77818B; }

  .tpl-header-actions { margin-left: auto; display: flex; align-items: center; gap: 13px; }

  .tpl-btn-outlined {
    display: flex; align-items: center; gap: 8px;
    width: 219px; height: 36px;
    background: transparent; color: #E6E8EB;
    font-size: 13px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 6px; padding: 0 14px;
    cursor: pointer; transition: background 150ms; white-space: nowrap;
  }
  .tpl-btn-outlined:hover { background: #1A222C; }

  .tpl-btn-primary {
    display: flex; align-items: center; gap: 8px;
    width: 213px; height: 36px;
    background: #D5D9E0; color: #131B24;
    font-size: 13px; font-weight: 600;
    border: none; border-radius: 6px; padding: 0 14px;
    cursor: pointer; transition: filter 150ms; white-space: nowrap;
  }
  .tpl-btn-primary:hover { filter: brightness(1.08); }

  /* ── Chips ── */
  .tpl-chips-row {
    display: flex; align-items: center; gap: 10px;
    padding: 14px 24px 0; flex-shrink: 0; flex-wrap: nowrap; overflow-x: auto;
  }
  .tpl-chips-row::-webkit-scrollbar { display: none; }

  .tpl-chip {
    height: 31px; padding: 0 14px; border-radius: 6px;
    font-size: 13px; font-weight: 500;
    border: 1px solid #2A343F; background: transparent; color: #9FA8B3;
    cursor: pointer; transition: all 150ms; white-space: nowrap; flex-shrink: 0;
  }
  .tpl-chip:hover:not(.active) { background: #1A222C; color: #E6E8EB; }
  .tpl-chip.active { background: #282F3D; color: #E6E8EB; border-color: #3A444F; }

  /* ── Grid ── */
  .tpl-grid-area {
    flex: 1; overflow-y: auto; padding: 24px;
  }
  .tpl-grid-area::-webkit-scrollbar { width: 6px; }
  .tpl-grid-area::-webkit-scrollbar-track { background: transparent; }
  .tpl-grid-area::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 3px; }

  .tpl-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    column-gap: 24px; row-gap: 24px;
  }

  /* ── Card ── */
  .tpl-card {
    background: #192128; border: 1px solid #2A343F; border-radius: 8px;
    overflow: hidden; display: flex; flex-direction: column;
    transition: border-color 200ms;
  }
  .tpl-card:hover { border-color: #3A444F; }

  .tpl-card-thumb {
    height: 270px; background: #1A242C;
    border-bottom: 1px solid #2A343F;
    display: flex; align-items: center; justify-content: center;
    padding: 20px; overflow: hidden;
  }

  .tpl-card-body {
    padding: 16px; flex: 1;
    display: flex; flex-direction: column; gap: 8px;
  }

  .tpl-card-title {
    font-size: 17px; font-weight: 500; color: #E6E8EB;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .tpl-card-meta { font-size: 14px; color: #9FA8B3; }

  .tpl-card-tags { display: flex; flex-wrap: wrap; gap: 8px; }

  .tpl-tag {
    height: 24px; padding: 0 12px; border-radius: 12px;
    font-size: 12px; font-weight: 500;
    background: #1F2833; color: #9FA8B3; border: 1px solid #2A343F;
    display: flex; align-items: center;
  }

  .tpl-card-footer {
    display: flex; align-items: center; justify-content: space-between;
    padding-top: 4px;
  }

  .tpl-usage { font-size: 12px; color: #77818B; }

  .tpl-footer-actions { display: flex; align-items: center; gap: 10px; }

  .tpl-btn-use {
    display: flex; align-items: center; gap: 6px;
    height: 27px; padding: 0 10px;
    background: #282F3D; color: #E6E8EB;
    font-size: 12px; font-weight: 500;
    border: 1px solid #3A444F; border-radius: 6px;
    cursor: pointer; transition: background 150ms; white-space: nowrap;
  }
  .tpl-btn-use:hover { background: #323A4A; }

  .tpl-btn-preview {
    display: flex; align-items: center; justify-content: center;
    height: 27px; padding: 0 10px;
    background: transparent; color: #9FA8B3;
    font-size: 12px; font-weight: 500;
    border: 1px solid #2A343F; border-radius: 6px;
    cursor: pointer; transition: all 150ms; white-space: nowrap;
  }
  .tpl-btn-preview:hover { background: #1A222C; color: #E6E8EB; }

  /* ── Modal ── */
  .tpl-modal-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.7);
    display: flex; align-items: center; justify-content: center; z-index: 100;
  }
  .tpl-modal {
    background: #192128; border: 1px solid #2A343F; border-radius: 10px;
    padding: 24px; min-width: 400px; max-width: 600px;
    display: flex; flex-direction: column; gap: 16px;
  }
  .tpl-modal-header {
    display: flex; align-items: center; justify-content: space-between;
  }
  .tpl-modal-title { font-size: 16px; font-weight: 600; color: #E6E8EB; }
  .tpl-modal-close {
    background: transparent; border: none; cursor: pointer;
    color: #77818B; display: flex; align-items: center; justify-content: center;
  }
  .tpl-modal-close:hover { color: #E6E8EB; }
  .tpl-modal-chart {
    display: flex; align-items: center; justify-content: center;
    background: #141C25; border-radius: 6px; padding: 24px;
  }
`;

// ── Card ─────────────────────────────────────────────────────────────────────

function TemplateCard({ tpl, onUse, onPreview }: { tpl: Template; onUse: () => void; onPreview: () => void }) {
  const { Chart, wide } = tpl;
  return (
    <div className="tpl-card">
      <div className="tpl-card-thumb">
        <div style={wide
          ? { width: '100%', maxWidth: 347, height: 202 }
          : { width: 144, height: 236 }
        }>
          <Chart />
        </div>
      </div>
      <div className="tpl-card-body">
        <div className="tpl-card-title">{tpl.title}</div>
        <div className="tpl-card-meta">{tpl.meta}</div>
        <div className="tpl-card-tags">
          {tpl.tags.map((t) => <div key={t} className="tpl-tag">{t}</div>)}
        </div>
        <div className="tpl-card-footer">
          <div className="tpl-usage">Used {tpl.usage} times</div>
          <div className="tpl-footer-actions">
            <button className="tpl-btn-use" onClick={(e) => { e.stopPropagation(); onUse(); }}>
              <Pencil size={12} strokeWidth={1.5} />
              Use Template
            </button>
            <button className="tpl-btn-preview" onClick={(e) => { e.stopPropagation(); onPreview(); }}>
              Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────────────────

interface TemplatesViewProps {
  onOpenEditor: () => void;
}

export function TemplatesView({ onOpenEditor }: TemplatesViewProps) {
  const [search, setSearch] = useState('');
  const [activeChip, setActiveChip] = useState('All Concepts');
  const [previewTpl, setPreviewTpl] = useState<Template | null>(null);

  const filtered = TEMPLATES.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch = !q || t.title.toLowerCase().includes(q) || t.tags.some((tag) => tag.toLowerCase().includes(q));
    const matchChip = activeChip === 'All Concepts' || t.tags.some((tag) => tag === CHIP_TAG[activeChip]);
    return matchSearch && matchChip;
  });

  return (
    <>
      <style>{styles}</style>
      <div className="tpl-root">
        {/* Sidebar */}
        <div className="tpl-sidebar">
          {[
            { Icon: LayoutGrid,   label: 'Browse Library',       active: true,  badge: null },
            { Icon: FileText,     label: 'My Templates',         active: false, badge: '8' },
            { Icon: Users,        label: 'Community / Public',   active: false, badge: null },
            { Icon: Box,          label: 'SMC Core Set',         active: false, badge: null },
            { Icon: Crosshair,    label: 'ICT Concepts',         active: false, badge: null },
            { Icon: ShoppingCart, label: 'Retail Patterns',      active: false, badge: null },
          ].map(({ Icon, label, active, badge }) => (
            <button key={label} className={`tpl-nav-item${active ? ' active' : ''}`}>
              <Icon size={16} strokeWidth={1.5} />
              {label}
              {badge && <span className="tpl-badge">{badge}</span>}
            </button>
          ))}

          <div className="tpl-sidebar-bottom">
            <div className="tpl-sidebar-divider" />
            <div className="tpl-storage-wrap">
              <div className="tpl-storage-fill" />
            </div>
            <div className="tpl-storage-label">Storage: 42% of 5GB used</div>
          </div>
        </div>

        {/* Main */}
        <div className="tpl-main">
          {/* Header */}
          <div className="tpl-page-header">
            <div>
              <div className="tpl-page-title">Templates</div>
              <div className="tpl-page-sub">42 Ready-to-use animation patterns</div>
            </div>

            <div className="tpl-search-wrap">
              <Search size={16} strokeWidth={1.5} />
              <input
                placeholder="Search templates, setups, SMC concepts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="tpl-header-actions">
              <button className="tpl-btn-outlined">
                <Save size={16} strokeWidth={1.5} />
                Save Current as Template
              </button>
              <button className="tpl-btn-primary" onClick={onOpenEditor}>
                <Plus size={16} strokeWidth={1.5} />
                Create Custom Template
              </button>
            </div>
          </div>

          {/* Chips */}
          <div className="tpl-chips-row">
            {CHIPS.map((chip) => (
              <button
                key={chip}
                className={`tpl-chip${activeChip === chip ? ' active' : ''}`}
                onClick={() => setActiveChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="tpl-grid-area">
            <div className="tpl-grid">
              {filtered.map((t) => (
                <TemplateCard
                  key={t.id}
                  tpl={t}
                  onUse={onOpenEditor}
                  onPreview={() => setPreviewTpl(t)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Preview modal */}
      {previewTpl && (
        <div className="tpl-modal-backdrop" onClick={() => setPreviewTpl(null)}>
          <div className="tpl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="tpl-modal-header">
              <div className="tpl-modal-title">{previewTpl.title}</div>
              <button className="tpl-modal-close" onClick={() => setPreviewTpl(null)}>
                <X size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="tpl-modal-chart" style={previewTpl.wide ? { height: 280 } : { height: 360, width: 240 }}>
              <previewTpl.Chart />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="tpl-btn-preview" onClick={() => setPreviewTpl(null)}>Cancel</button>
              <button className="tpl-btn-use" onClick={() => { setPreviewTpl(null); onOpenEditor(); }}>
                <Pencil size={12} strokeWidth={1.5} />
                Use Template
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
