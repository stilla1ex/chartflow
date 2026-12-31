'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutGrid, House, Users, Archive, Search, ArrowDownUp, ChevronDown,
  Plus, Upload, Play, Pencil, Ellipsis, Loader,
} from 'lucide-react';
import { projectsService } from '@/src/services/projectsService';
import { ProjectThumbnail } from './ProjectThumbnail';

interface ProjectData {
  id: string;
  title: string;
  ratio: string;
  duration: number;
  fps: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  version: number;
  preview?: {
    candles: any[];
    drawings: any[];
  } | null;
}

interface ListResponse {
  success: boolean;
  data: {
    projects: ProjectData[];
    pagination: {
      total: number;
      limit: number;
      offset: number;
    };
  };
}

const WIDE_RATIOS = ['16:9'];

const styles = `
  .db-root {
    display: flex;
    flex: 1;
    overflow: hidden;
    background: #131B24;
  }

  .db-sidebar {
    width: 272px;
    flex-shrink: 0;
    background: #131B24;
    border-right: 1px solid #2A343F;
    display: flex;
    flex-direction: column;
    padding: 16px 16px 20px;
  }

  .db-nav-item {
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
  }

  .db-nav-item.active {
    background: #282F3D;
    color: #E6E8EB;
  }

  .db-nav-item:hover:not(.active) {
    background: #1A222C;
    color: #E6E8EB;
  }

  .db-sidebar-bottom {
    margin-top: auto;
  }

  .db-sidebar-divider {
    height: 1px;
    background: #2A343F;
    margin: 16px 0;
  }

  .db-storage-bar-wrap {
    width: 240px;
    height: 4px;
    background: #2A343F;
    border-radius: 2px;
    margin-bottom: 8px;
  }

  .db-storage-bar-fill {
    width: 42%;
    height: 100%;
    background: #C3CAD3;
    border-radius: 2px;
  }

  .db-storage-label {
    font-size: 12px;
    color: #77818B;
  }

  .db-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: #131B24;
  }

  .db-page-header {
    height: 89px;
    padding: 0 24px;
    border-bottom: 1px solid #2A343F;
    display: flex;
    align-items: center;
    gap: 36px;
    flex-shrink: 0;
  }

  .db-page-header-titles {
    flex-shrink: 0;
  }

  .db-page-title {
    font-size: 20px;
    font-weight: 600;
    color: #E6E8EB;
    line-height: 1.2;
  }

  .db-page-subtitle {
    font-size: 13px;
    color: #77818B;
    margin-top: 2px;
  }

  .db-search-wrap {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 314px;
    height: 36px;
    background: #1F2833;
    border: 1px solid #2A343F;
    border-radius: 6px;
    padding: 0 12px;
    color: #77818B;
    flex-shrink: 0;
  }

  .db-search-wrap input {
    background: transparent;
    border: none;
    color: #E6E8EB;
    font-size: 13px;
    outline: none;
    flex: 1;
  }

  .db-search-wrap input::placeholder { color: #77818B; }

  .db-sort-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 183px;
    height: 36px;
    background: #1F2833;
    border: 1px solid #2A343F;
    border-radius: 6px;
    padding: 0 12px;
    color: #E6E8EB;
    font-size: 13px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .db-sort-btn span { flex: 1; text-align: left; }

  .db-header-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 13px;
  }

  .db-btn-primary {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 130px;
    height: 36px;
    background: #D5D9E0;
    color: #131B24;
    font-size: 13px;
    font-weight: 600;
    border: none;
    border-radius: 6px;
    padding: 0 14px;
    cursor: pointer;
    transition: filter 150ms;
  }

  .db-btn-primary:hover { filter: brightness(1.08); }

  .db-btn-outlined {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 160px;
    height: 36px;
    background: transparent;
    color: #E6E8EB;
    font-size: 13px;
    font-weight: 500;
    border: 1px solid #2A343F;
    border-radius: 6px;
    padding: 0 14px;
    cursor: pointer;
    transition: background 150ms;
  }

  .db-btn-outlined:hover { background: #1A222C; }

  .db-chips-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 24px 0;
    flex-shrink: 0;
  }

  .db-chip {
    height: 31px;
    padding: 0 14px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    border: 1px solid #2A343F;
    background: transparent;
    color: #9FA8B3;
    cursor: pointer;
    transition: all 150ms;
    white-space: nowrap;
  }

  .db-chip:hover:not(.active) { background: #1A222C; color: #E6E8EB; }
  .db-chip.active { background: #282F3D; color: #E6E8EB; border-color: #3A444F; }

  .db-grid-area {
    flex: 1;
    overflow-y: auto;
    padding: 24px;
  }

  .db-grid-area::-webkit-scrollbar { width: 6px; }
  .db-grid-area::-webkit-scrollbar-track { background: transparent; }
  .db-grid-area::-webkit-scrollbar-thumb { background: #2A343F; border-radius: 3px; }

  .db-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    column-gap: 24px;
    row-gap: 26px;
  }

  .db-card {
    background: #192128;
    border: 1px solid #2A343F;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: border-color 200ms;
    display: flex;
    flex-direction: column;
  }

  .db-card:hover { border-color: #3A444F; }

  .db-card-thumb {
    height: 270px;
    background: #1A242C;
    border-bottom: 1px solid #2A343F;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    overflow: hidden;
  }

  .db-card-thumb-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  .db-card-body {
    padding: 16px;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .db-card-title {
    font-size: 17px;
    font-weight: 500;
    color: #E6E8EB;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .db-card-meta {
    font-size: 14px;
    color: #9FA8B3;
  }

  .db-card-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .db-tag {
    height: 24px;
    padding: 0 12px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 500;
    background: #1F2833;
    color: #9FA8B3;
    border: 1px solid #2A343F;
    display: flex;
    align-items: center;
  }

  .db-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 4px;
  }

  .db-card-edited {
    font-size: 12px;
    color: #77818B;
  }

  .db-card-actions {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .db-action-btn {
    background: transparent;
    border: none;
    cursor: pointer;
    color: #77818B;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 150ms;
  }

  .db-action-btn:hover { color: #E6E8EB; }

  .db-loading {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: #77818B;
  }

  .db-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    color: #77818B;
  }

  .db-error {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 24px;
    background: rgba(220, 38, 38, 0.1);
    color: #EF4444;
    border-radius: 8px;
    margin: 24px;
  }
`;

function ProjectCard({ project, onOpen }: { project: ProjectData; onOpen: (projectId?: string) => void }) {
  const isWide = WIDE_RATIOS.includes(project.ratio);
  const edited = new Date(project.updatedAt);
  const now = new Date();
  const diff = now.getTime() - edited.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  let editedText = 'just now';
  if (mins > 0 && hours === 0) editedText = `${mins} min${mins > 1 ? 's' : ''} ago`;
  else if (hours > 0 && days === 0) editedText = `${hours} hour${hours > 1 ? 's' : ''} ago`;
  else if (days > 0) editedText = `${days} day${days > 1 ? 's' : ''} ago`;

  const meta = `${project.ratio} • ${(project.duration / 1000).toFixed(0)}s • ${project.fps} FPS`;

  // Calculate thumbnail dimensions
  const thumbWidth = isWide ? 459 : 154;
  const thumbHeight = isWide ? 226 : 236;

  return (
    <div className="db-card" onClick={() => onOpen(project.id)}>
      <div className="db-card-thumb">
        <div className="db-card-thumb-inner" style={isWide
          ? { width: '100%', maxWidth: 459, height: 226 }
          : { width: 154, height: 236 }
        }>
          <ProjectThumbnail
            preview={project.preview}
            width={thumbWidth}
            height={thumbHeight}
          />
        </div>
      </div>
      <div className="db-card-body">
        <div className="db-card-title">{project.title}</div>
        <div className="db-card-meta">{meta}</div>
        <div className="db-card-tags">
          {project.tags?.slice(0, 3).map((t) => <div key={t} className="db-tag">{t}</div>)}
        </div>
        <div className="db-card-footer">
          <div className="db-card-edited">{`Edited ${editedText}`}</div>
          <div className="db-card-actions" onClick={(e) => e.stopPropagation()}>
            <button className="db-action-btn" title="Preview"><Play size={16} strokeWidth={1.5} /></button>
            <button className="db-action-btn" title="Edit" onClick={(e) => {
              e.stopPropagation();
              onOpen(project.id);
            }}><Pencil size={16} strokeWidth={1.5} /></button>
            <button className="db-action-btn" title="More"><Ellipsis size={16} strokeWidth={1.5} /></button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DashboardViewProps {
  onOpenEditor: (projectId: string) => void;
}

export function DashboardView({ onOpenEditor }: DashboardViewProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const handleOpenProject = (projectId?: string) => {
    // Store the project ID and navigate to editor
    if (!projectId) return;
    localStorage.setItem('lastProjectId', projectId);
    router.push(`/editor/${projectId}`);
  };
  
  const handleNewProject = async () => {
    if (creating) return;
    
    try {
      setCreating(true);
      setError(null);
      
      // Create new project with defaults
      const newProject = await projectsService.createProject({
        title: 'Untitled Project',
        ratio: '16:9',
        duration: 10000,
        fps: 60,
        tags: [],
      });
      
      // Navigate to the new project
      onOpenEditor(newProject.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create project';
      setError(message);
    } finally {
      setCreating(false);
    }
  };
  
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeChip, setActiveChip] = useState('All Ratios');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        
        const response = await projectsService.listProjects({
          limit: 20,
          offset: 0,
          search: search || undefined,
          ratio: activeChip !== 'All Ratios' 
            ? (() => {
                const ratioMap: Record<string, string> = {
                  '9:16 Vertical': '9:16',
                  '16:9 Widescreen': '16:9',
                  '1:1 Square': '1:1',
                  '4:5 Portrait': '4:5',
                };
                return ratioMap[activeChip];
              })()
            : undefined,
        });

        setProjects(response.projects);
        setTotal(response.pagination.total);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchProjects, 300);
    return () => clearTimeout(timer);
  }, [search, activeChip]);

  const chips = ['All Ratios', '9:16 Vertical', '16:9 Widescreen', '1:1 Square', '4:5 Portrait'];

  return (
    <>
      <style>{styles}</style>
      <div className="db-root">
        <div className="db-sidebar">
          <button className="db-nav-item active">
            <LayoutGrid size={16} strokeWidth={1.5} />
            Dashboard
          </button>

          <div className="db-sidebar-bottom">
            <div className="db-sidebar-divider" />
            {[
              { Icon: House, label: 'My Workspace' },
              { Icon: Users, label: 'Team Library' },
              { Icon: Archive, label: 'Archived' },
            ].map(({ Icon, label }, i) => (
              <button key={label} className="db-nav-item" style={{ marginTop: i > 0 ? 4 : 0 }}>
                <Icon size={16} strokeWidth={1.5} />
                {label}
              </button>
            ))}
            <div className="db-sidebar-divider" />
            <div className="db-storage-bar-wrap">
              <div className="db-storage-bar-fill" />
            </div>
            <div className="db-storage-label">Storage: 42% of 5GB used</div>
          </div>
        </div>

        <div className="db-main">
          <div className="db-page-header">
            <div className="db-page-header-titles">
              <div className="db-page-title">Projects</div>
              <div className="db-page-subtitle">{total} Project{total !== 1 ? 's' : ''}</div>
            </div>

            <div className="db-search-wrap">
              <Search size={16} strokeWidth={1.5} />
              <input
                placeholder="Search projects, pairs, patterns..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button className="db-sort-btn">
              <ArrowDownUp size={16} strokeWidth={1.5} />
              <span>Sort: Last Edited</span>
              <ChevronDown size={14} strokeWidth={1.5} style={{ color: '#77818B' }} />
            </button>

            <div className="db-header-actions">
              <button 
                className="db-btn-primary" 
                onClick={handleNewProject}
                disabled={creating}
                style={creating ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
              >
                {creating ? (
                  <>
                    <Loader size={16} strokeWidth={1.5} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus size={16} strokeWidth={1.5} />
                    New Project
                  </>
                )}
              </button>
              <button className="db-btn-outlined">
                <Upload size={16} strokeWidth={1.5} />
                Import Template
              </button>
            </div>
          </div>

          <div className="db-chips-row">
            {chips.map((chip) => (
              <button
                key={chip}
                className={`db-chip${activeChip === chip ? ' active' : ''}`}
                onClick={() => setActiveChip(chip)}
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="db-grid-area">
            {loading && (
              <div className="db-loading">
                <Loader size={20} className="animate-spin" />
                <span>Loading projects...</span>
              </div>
            )}

            {error && (
              <div className="db-error">
                <div>Error: {error}</div>
              </div>
            )}

            {!loading && !error && projects.length === 0 && (
              <div className="db-empty">
                <div>No projects found</div>
                <button 
                  className="db-btn-primary" 
                  onClick={handleNewProject}
                  disabled={creating}
                  style={creating ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                >
                  {creating ? (
                    <>
                      <Loader size={16} strokeWidth={1.5} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={16} strokeWidth={1.5} />
                      Create First Project
                    </>
                  )}
                </button>
              </div>
            )}

            {!loading && !error && projects.length > 0 && (
              <div className="db-grid">
                {projects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    onOpen={handleOpenProject}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
