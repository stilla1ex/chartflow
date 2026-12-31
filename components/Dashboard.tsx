'use client';

import { useState, useEffect } from 'react';
import { Project } from '@/lib/types';

interface DashboardProps {
  projects: Project[];
  onCreateProject: (name: string) => void;
  onLoadProject: (projectId: string) => void;
}

export function Dashboard({
  projects,
  onCreateProject,
  onLoadProject,
}: DashboardProps) {
  const [projectName, setProjectName] = useState('');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleCreateProject = () => {
    if (projectName.trim()) {
      onCreateProject(projectName);
      setProjectName('');
    }
  };

  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: '#000000' }}
    >
      {/* Header */}
      <div
        className="px-8 py-16 border-b"
        style={{
          borderColor: '#333333',
          backgroundColor: '#1a1a1a',
        }}
      >
        <h1
          className="text-5xl font-bold mb-2"
          style={{ color: '#ffffff' }}
        >
          ChartFlow
        </h1>
        <p
          className="text-xl"
          style={{ color: '#cccccc' }}
        >
          Professional Trading Chart Animation Studio
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Create Project Section */}
        <div
          className="rounded p-8 mb-12 border"
          style={{
            backgroundColor: '#1a1a1a',
            borderColor: '#333333',
          }}
        >
          <h2
            className="text-2xl font-bold mb-6"
            style={{ color: '#ffffff' }}
          >
            Create New Project
          </h2>
          <div className="flex gap-4">
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  handleCreateProject();
                }
              }}
              placeholder="Enter project name..."
              className="flex-1 px-4 py-3 border"
              style={{
                backgroundColor: '#000000',
                color: '#ffffff',
                borderColor: '#333333',
              }}
            />
            <button
              onClick={handleCreateProject}
              className="font-bold py-3 px-8 transition"
              style={{
                backgroundColor: '#cc0000',
                color: '#ffffff',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ff0000';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#cc0000';
              }}
            >
              Create Project
            </button>
          </div>
        </div>

        {/* Projects List */}
        {isClient && projects.length > 0 ? (
          <div>
            <h2
              className="text-2xl font-bold mb-6"
              style={{ color: '#ffffff' }}
            >
              Your Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded p-6 border cursor-pointer transition"
                  style={{
                    backgroundColor: '#1a1a1a',
                    borderColor: '#333333',
                  }}
                  onClick={() => onLoadProject(project.id)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#cc0000';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#333333';
                  }}
                >
                  <h3
                    className="text-lg font-bold mb-2"
                    style={{ color: '#ffffff' }}
                  >
                    {project.name}
                  </h3>
                  <p
                    className="text-sm mb-4"
                    style={{ color: '#cccccc' }}
                  >
                    {project.candles.length} candles • {project.drawings.length} drawings
                  </p>
                  <p
                    className="text-xs"
                    style={{ color: '#999999' }}
                  >
                    Updated: {new Date(project.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : isClient ? (
          <div className="text-center py-12">
            <p
              className="text-lg"
              style={{ color: '#cccccc' }}
            >
              No projects yet. Create your first project above!
            </p>
          </div>
        ) : null}

        {/* Quick Start Guide */}
        <div
          className="mt-16 rounded p-8 border"
          style={{
            backgroundColor: '#1a1a1a',
            borderColor: '#333333',
          }}
        >
          <h3
            className="text-xl font-bold mb-4"
            style={{ color: '#ffffff' }}
          >
            Quick Start
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4
                className="font-bold mb-2"
                style={{ color: '#cc0000' }}
              >
                1. Create Project
              </h4>
              <p
                className="text-sm"
                style={{ color: '#cccccc' }}
              >
                Enter a project name and click Create Project to get started.
              </p>
            </div>
            <div>
              <h4
                className="font-bold mb-2"
                style={{ color: '#cc0000' }}
              >
                2. Add Candles
              </h4>
              <p
                className="text-sm"
                style={{ color: '#cccccc' }}
              >
                Use the Properties panel on the right to add and edit OHLC candles.
              </p>
            </div>
            <div>
              <h4
                className="font-bold mb-2"
                style={{ color: '#cc0000' }}
              >
                3. Animate
              </h4>
              <p
                className="text-sm"
                style={{ color: '#cccccc' }}
              >
                Use the Timeline to control animation playback and timing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
