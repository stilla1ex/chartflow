import {
  pgTable,
  pgEnum,
  text,
  varchar,
  timestamp,
  uuid,
  uniqueIndex,
  primaryKey,
  jsonb,
  integer,
  index,
  boolean,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// Enums
export const memberRoleEnum = pgEnum('member_role', ['owner', 'admin', 'member']);
export const oauthProviderEnum = pgEnum('oauth_provider', ['google', 'github']);
export const patternCategoryEnum = pgEnum('pattern_category', [
  'Market Structure',
  'Liquidity Concepts',
  'Imbalances & Zones',
  'Advanced Setups',
]);

// Tables
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull(),
    displayName: varchar('display_name', { length: 255 }).notNull(),
    passwordHash: varchar('password_hash', { length: 255 }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    emailIdx: uniqueIndex('users_email_idx').on(table.email),
  })
);

export const workspaces = pgTable(
  'workspaces',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  }
);

export const workspaceMembers = pgTable(
  'workspace_members',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: memberRoleEnum('role').notNull().default('member'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.workspaceId, table.userId] }),
  })
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  }
);

export const oauthAccounts = pgTable(
  'oauth_accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    provider: oauthProviderEnum('provider').notNull(),
    providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    providerAccountIdx: uniqueIndex('oauth_accounts_provider_account_idx').on(
      table.provider,
      table.providerAccountId
    ),
  })
);

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: varchar('token', { length: 255 }).notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => ({
    tokenIdx: uniqueIndex('password_reset_tokens_token_idx').on(table.token),
  })
);

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    ratio: varchar('ratio', { length: 20 }).notNull().default('16:9'),
    duration: integer('duration').notNull(),
    fps: integer('fps').notNull().default(30),
    tags: text('tags').array().default(sql`ARRAY[]::TEXT[]`),
    scene: jsonb('scene').notNull(),
    version: integer('version').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    workspaceIdDeletedIdx: index('projects_workspace_id_deleted_idx')
      .on(table.workspaceId, table.deletedAt),
    workspaceIdUpdatedIdx: index('projects_workspace_id_updated_idx')
      .on(table.workspaceId, table.updatedAt),
    workspaceIdCreatedIdx: index('projects_workspace_id_created_idx')
      .on(table.workspaceId, table.createdAt),
  })
);

export const templates = pgTable(
  'templates',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').references(() => workspaces.id, {
      onDelete: 'cascade',
    }),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    ratio: varchar('ratio', { length: 20 }).notNull().default('16:9'),
    duration: integer('duration').notNull(),
    fps: integer('fps').notNull().default(30),
    tags: text('tags').array().default(sql`ARRAY[]::TEXT[]`),
    scene: jsonb('scene').notNull(),
    createdByUserId: uuid('created_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    isBuiltIn: boolean('is_built_in').notNull().default(false),
    version: integer('version').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    workspaceIdDeletedIdx: index('templates_workspace_id_deleted_idx')
      .on(table.workspaceId, table.deletedAt),
    workspaceIdUpdatedIdx: index('templates_workspace_id_updated_idx')
      .on(table.workspaceId, table.updatedAt),
    isBuiltInIdx: index('templates_is_built_in_idx').on(table.isBuiltIn),
  })
);

export const patterns = pgTable(
  'patterns',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    workspaceId: uuid('workspace_id').references(() => workspaces.id, {
      onDelete: 'cascade',
    }),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    category: patternCategoryEnum('category').notNull().default('Market Structure'),
    content: jsonb('content').notNull(),
    previewUrl: varchar('preview_url', { length: 512 }),
    tags: text('tags').array().default(sql`ARRAY[]::TEXT[]`),
    createdByUserId: uuid('created_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    isBuiltIn: boolean('is_built_in').notNull().default(false),
    version: integer('version').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    deletedAt: timestamp('deleted_at'),
  },
  (table) => ({
    workspaceIdDeletedIdx: index('patterns_workspace_id_deleted_idx')
      .on(table.workspaceId, table.deletedAt),
    workspaceIdCategoryIdx: index('patterns_workspace_id_category_idx')
      .on(table.workspaceId, table.category, table.deletedAt),
    isBuiltInIdx: index('patterns_is_built_in_idx').on(table.isBuiltIn),
  })
);

export const settings = pgTable(
  'settings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id, { onDelete: 'cascade' }),
    theme: varchar('theme', { length: 50 }).notNull().default('dark'),
    defaultRatio: varchar('default_ratio', { length: 20 }).notNull().default('16:9'),
    defaultFps: integer('default_fps').notNull().default(30),
    defaultDuration: integer('default_duration').notNull().default(10000),
    autoSaveEnabled: boolean('auto_save_enabled').notNull().default(true),
    autoSaveIntervalMs: integer('auto_save_interval_ms').notNull().default(5000),
    exportFormat: varchar('export_format', { length: 50 }).notNull().default('mp4'),
    exportQuality: varchar('export_quality', { length: 50 }).notNull().default('high'),
    gridEnabled: boolean('grid_enabled').notNull().default(true),
    gridSize: integer('grid_size').notNull().default(20),
    snapEnabled: boolean('snap_enabled').notNull().default(true),
    snapDistance: integer('snap_distance').notNull().default(10),
    bullishColor: varchar('bullish_color', { length: 7 }).notNull().default('#10B981'),
    bearishColor: varchar('bearish_color', { length: 7 }).notNull().default('#EF4444'),
    wickBullish: varchar('wick_bullish', { length: 7 }).notNull().default('#34D399'),
    wickBearish: varchar('wick_bearish', { length: 7 }).notNull().default('#F87171'),
    candleWidth: integer('candle_width').notNull().default(45),
    animDuration: varchar('anim_duration', { length: 50 }).notNull().default('0.85'),
    easingStyle: varchar('easing_style', { length: 255 }).notNull().default('Ease In-Out (Bezier)'),
    priceAxisPrecision: varchar('price_axis_precision', { length: 255 }).notNull().default('5 Decimals (e.g. 1.08200)'),
    timezone: varchar('timezone', { length: 255 }).notNull().default('UTC / London & NY Highlight'),
    ohlcValidation: boolean('ohlc_validation').notNull().default(true),
    gridOpacity: integer('grid_opacity').notNull().default(18),
    showGrid: boolean('show_grid').notNull().default(false),
    timelineSnapToGrid: boolean('timeline_snap_to_grid').notNull().default(true),
    preferences: jsonb('preferences').default(sql`'{}'::JSONB`),
    version: integer('version').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => ({
    userWorkspaceIdx: index('settings_user_workspace_idx').on(table.userId, table.workspaceId),
  })
);

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workspaceMembers: many(workspaceMembers),
  sessions: many(sessions),
  oauthAccounts: many(oauthAccounts),
  passwordResetTokens: many(passwordResetTokens),
}));

export const workspacesRelations = relations(workspaces, ({ many }) => ({
  members: many(workspaceMembers),
  sessions: many(sessions),
  projects: many(projects),
}));


export const workspaceMembersRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id],
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
  workspace: one(workspaces, {
    fields: [sessions.workspaceId],
    references: [workspaces.id],
  }),
}));

export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
  user: one(users, {
    fields: [oauthAccounts.userId],
    references: [users.id],
  }),
}));

export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, {
    fields: [passwordResetTokens.userId],
    references: [users.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [projects.workspaceId],
    references: [workspaces.id],
  }),
}));

export const templatesRelations = relations(templates, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [templates.workspaceId],
    references: [workspaces.id],
  }),
  createdByUser: one(users, {
    fields: [templates.createdByUserId],
    references: [users.id],
  }),
}));

export const patternsRelations = relations(patterns, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [patterns.workspaceId],
    references: [workspaces.id],
  }),
  createdByUser: one(users, {
    fields: [patterns.createdByUserId],
    references: [users.id],
  }),
}));

export const settingsRelations = relations(settings, ({ one }) => ({
  user: one(users, {
    fields: [settings.userId],
    references: [users.id],
  }),
  workspace: one(workspaces, {
    fields: [settings.workspaceId],
    references: [workspaces.id],
  }),
}));
