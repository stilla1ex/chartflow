-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  display_name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email);

-- Workspaces table
CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Workspace members table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'member_role') THEN
    CREATE TYPE member_role AS ENUM ('owner', 'admin', 'member');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS workspace_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role member_role NOT NULL DEFAULT 'member',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (workspace_id, user_id)
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- OAuth accounts table
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'oauth_provider') THEN
    CREATE TYPE oauth_provider AS ENUM ('google', 'github');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS oauth_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider oauth_provider NOT NULL,
  provider_account_id VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS oauth_accounts_provider_account_idx 
  ON oauth_accounts(provider, provider_account_id);

-- Password reset tokens table
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS password_reset_tokens_token_idx 
  ON password_reset_tokens(token);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  ratio VARCHAR(20) NOT NULL DEFAULT '16:9',
  duration INTEGER NOT NULL,
  fps INTEGER NOT NULL DEFAULT 30,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  scene JSONB NOT NULL,
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP
);

-- Indexes for dashboard queries
CREATE INDEX IF NOT EXISTS projects_workspace_id_deleted_idx 
  ON projects(workspace_id, deleted_at) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS projects_workspace_id_updated_idx 
  ON projects(workspace_id, updated_at DESC) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS projects_workspace_id_created_idx 
  ON projects(workspace_id, created_at DESC) 
  WHERE deleted_at IS NULL;

-- GIN index for tag searches
CREATE INDEX IF NOT EXISTS projects_tags_idx 
  ON projects USING GIN(tags);

-- JSONB index for scene data
CREATE INDEX IF NOT EXISTS projects_scene_idx 
  ON projects USING GIN(scene);

-- Templates table (built-in and workspace-specific)
CREATE TABLE IF NOT EXISTS templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  ratio VARCHAR(20) NOT NULL DEFAULT '16:9',
  duration INTEGER NOT NULL,
  fps INTEGER NOT NULL DEFAULT 30,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  scene JSONB NOT NULL,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_built_in BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  UNIQUE (workspace_id, name)
);

-- Indexes for template queries
CREATE INDEX IF NOT EXISTS templates_workspace_id_deleted_idx 
  ON templates(workspace_id, deleted_at) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS templates_workspace_id_updated_idx 
  ON templates(workspace_id, updated_at DESC) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS templates_is_built_in_idx 
  ON templates(is_built_in) 
  WHERE deleted_at IS NULL AND is_built_in = TRUE;

-- Patterns table (built-in and workspace-specific)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'pattern_category') THEN
    CREATE TYPE pattern_category AS ENUM ('Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category pattern_category NOT NULL DEFAULT 'Market Structure',
  content JSONB NOT NULL,
  preview_url VARCHAR(512),
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_built_in BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  UNIQUE (workspace_id, name, category)
);

-- Indexes for pattern queries
CREATE INDEX IF NOT EXISTS patterns_workspace_id_deleted_idx 
  ON patterns(workspace_id, deleted_at) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS patterns_workspace_id_category_idx 
  ON patterns(workspace_id, category, deleted_at) 
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS patterns_is_built_in_idx 
  ON patterns(is_built_in) 
  WHERE deleted_at IS NULL AND is_built_in = TRUE;

-- Settings table (one per user+workspace)
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  theme VARCHAR(50) NOT NULL DEFAULT 'dark',
  default_ratio VARCHAR(20) NOT NULL DEFAULT '16:9',
  default_fps INTEGER NOT NULL DEFAULT 30,
  default_duration INTEGER NOT NULL DEFAULT 10000,
  auto_save_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  auto_save_interval_ms INTEGER NOT NULL DEFAULT 5000,
  export_format VARCHAR(50) NOT NULL DEFAULT 'mp4',
  export_quality VARCHAR(50) NOT NULL DEFAULT 'high',
  grid_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  grid_size INTEGER NOT NULL DEFAULT 20,
  snap_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  snap_distance INTEGER NOT NULL DEFAULT 10,
  preferences JSONB DEFAULT '{}'::JSONB,
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, workspace_id)
);

-- Indexes for settings queries
CREATE INDEX IF NOT EXISTS settings_user_workspace_idx 
  ON settings(user_id, workspace_id);
