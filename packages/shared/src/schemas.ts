import { z } from 'zod';

// ============================================================================
// AUTH SCHEMAS
// ============================================================================

export const SignUpSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').trim(),
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[0-9]/, 'Password must include at least one number')
    .regex(
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
      'Password must include at least one symbol'
    ),
  workspace: z.string().min(1, 'Workspace name is required').trim(),
  terms: z.literal(true, { errorMap: () => ({ message: 'You must agree to the terms' }) }),
  tips: z.boolean().default(false),
});

export type SignUpInput = z.infer<typeof SignUpSchema>;

export const SignInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  keepSigned: z.boolean().default(true),
});

export type SignInInput = z.infer<typeof SignInSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;

export const ResetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[0-9]/, 'Password must include at least one number')
    .regex(
      /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/,
      'Password must include at least one symbol'
    ),
});

export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;

// API Response schemas
export const ErrorResponseSchema = z.object({
  error: z.string(),
  message: z.string(),
  code: z.string().optional(),
  details: z.record(z.string()).optional(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export const SuccessResponseSchema = z.object({
  success: z.literal(true),
  data: z.any().optional(),
});

export const SessionResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.string(),
    userId: z.string(),
    workspaceId: z.string(),
    user: z.object({
      id: z.string(),
      email: z.string(),
      displayName: z.string(),
    }),
    workspace: z.object({
      id: z.string(),
      name: z.string(),
    }),
  }),
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;

// ============================================================================
// SCENE DOCUMENT SCHEMAS
// ============================================================================

// Validation limits for safety
const SCENE_LIMITS = {
  MAX_CANDLES: 10000,
  MAX_DRAWINGS: 1000,
  MAX_ANNOTATIONS: 1000,
  MAX_TIMELINE_TRACKS: 500,
  MAX_TIMELINE_CLIPS: 5000,
  MAX_DOCUMENT_SIZE_MB: 10,
  MAX_TITLE_LENGTH: 255,
  MAX_TAGS: 20,
  MAX_TAG_LENGTH: 50,
  MIN_DURATION_MS: 100,
  MAX_DURATION_MS: 3600000, // 1 hour
  MIN_FPS: 1,
  MAX_FPS: 120,
  MIN_CANVAS_WIDTH: 100,
  MAX_CANVAS_WIDTH: 7680,
  MIN_CANVAS_HEIGHT: 100,
  MAX_CANVAS_HEIGHT: 4320,
};

// OHLC with validation
const OHLCSchema = z.object({
  open: z.number().finite().gt(0),
  high: z.number().finite().gt(0),
  low: z.number().finite().gt(0),
  close: z.number().finite().gt(0),
}).refine((data) => data.high >= data.open && data.high >= data.close, {
  message: 'High must be >= open and close',
  path: ['high'],
}).refine((data) => data.low <= data.open && data.low <= data.close, {
  message: 'Low must be <= open and close',
  path: ['low'],
});

// Candle
const CandleSchema = z.object({
  id: z.string().uuid(),
  open: z.number().finite().gt(0),
  high: z.number().finite().gt(0),
  low: z.number().finite().gt(0),
  close: z.number().finite().gt(0),
  start: z.number().int().nonnegative(), // milliseconds from epoch
  duration: z.number().int().positive(), // milliseconds
  colors: z.object({
    wick: z.string().regex(/^#[0-9A-F]{6}$/i),
    body: z.string().regex(/^#[0-9A-F]{6}$/i),
  }),
  wickThickness: z.number().positive().optional(),
  wickOpacity: z.number().min(0).max(1).optional(),
  animation: z.object({
    enabled: z.boolean(),
    duration: z.number().int().nonnegative().optional(),
    delay: z.number().int().nonnegative().optional(),
  }).optional(),
}).refine((data) => data.high >= data.open && data.high >= data.close, {
  message: 'High must be >= open and close',
  path: ['high'],
}).refine((data) => data.low <= data.open && data.low <= data.close, {
  message: 'Low must be <= open and close',
  path: ['low'],
});

// Drawing object
const DrawingSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['trendline', 'hline', 'vline', 'rectangle', 'arrow', 'circle', 'path', 'text', 'fib', 'wave']),
  
  // Visual properties
  color: z.string().regex(/^#[0-9A-F]{6}$/i),
  borderWidth: z.number().nonnegative(),
  opacity: z.number().min(0).max(1),
  content: z.string().optional(),
  
  // Chart position (permanent location - which candle and price level)
  // Note: startTime/endTime are chart positions, NOT video timing
  price: z.number().finite().optional(),
  startPrice: z.number().finite().optional(),
  endPrice: z.number().finite().optional(),
  highPrice: z.number().finite().optional(),
  lowPrice: z.number().finite().optional(),
  startTime: z.number().int().nonnegative().optional(),
  endTime: z.number().int().nonnegative().optional(),
  
  // Animation timing (independent from chart position)
  animationStartTime: z.number().int().nonnegative().optional(),
  animationDuration: z.number().int().positive().optional(),
  
  // Legacy canvas coordinates (deprecated, kept for backward compatibility only)
  x: z.number().finite().optional(),
  y: z.number().finite().optional(),
  width: z.number().finite().nonnegative().optional(),
  height: z.number().finite().nonnegative().optional(),
  rotation: z.number().finite().optional(),
});

// Annotation (trading annotation)
const AnnotationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['fvg', 'orderblock', 'liquidity', 'bos', 'mss', 'structure']),
  startCandleIndex: z.number().int().nonnegative(),
  endCandleIndex: z.number().int().nonnegative(),
  highPrice: z.number().finite().positive(),
  lowPrice: z.number().finite().positive(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i),
  label: z.string().optional(),
  direction: z.enum(['bullish', 'bearish']).optional(),
}).refine((data) => data.highPrice > data.lowPrice, {
  message: 'High price must be greater than low price',
  path: ['highPrice'],
});

// Camera keyframe
const CameraKeyframeSchema = z.object({
  time: z.number().int().nonnegative(),
  zoom: z.number().positive(),
  x: z.number().finite(),
  y: z.number().finite(),
  easing: z.enum(['linear', 'easeIn', 'easeOut', 'easeInOut']).default('linear'),
});

// Timeline clip
const TimelineClipSchema = z.object({
  id: z.string().uuid(),
  trackId: z.string().uuid(),
  objectId: z.string().uuid(),
  startTime: z.number().int().nonnegative(),
  duration: z.number().int().positive(),
  property: z.enum(['opacity', 'scale', 'x', 'y', 'rotation', 'height', 'width', 'scaleX', 'scaleY']),
});

// Timeline track
const TimelineTrackSchema = z.object({
  id: z.string().uuid(),
  objectId: z.string().uuid(),
  objectName: z.string(),
  clips: z.array(TimelineClipSchema),
  locked: z.boolean().default(false),
  visible: z.boolean().default(true),
});

// Export settings
const ExportSettingsSchema = z.object({
  format: z.enum(['mp4', 'gif', 'png', 'png-sequence']),
  quality: z.enum(['low', 'medium', 'high', '4k']),
  fps: z.enum(['24', '30', '50', '60']).transform(v => parseInt(v)),
  bitrate: z.number().int().positive().optional(),
  aspectRatio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']),
});

// Scene Document - the core schema
export const SceneDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  
  // Canvas and timing
  canvas: z.object({
    width: z.number().int().min(SCENE_LIMITS.MIN_CANVAS_WIDTH).max(SCENE_LIMITS.MAX_CANVAS_WIDTH),
    height: z.number().int().min(SCENE_LIMITS.MIN_CANVAS_HEIGHT).max(SCENE_LIMITS.MAX_CANVAS_HEIGHT),
    aspectRatio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']),
  }),
  fps: z.number().int().min(SCENE_LIMITS.MIN_FPS).max(SCENE_LIMITS.MAX_FPS),
  duration: z.number().int().min(SCENE_LIMITS.MIN_DURATION_MS).max(SCENE_LIMITS.MAX_DURATION_MS),
  
  // Content
  candles: z.array(CandleSchema).max(SCENE_LIMITS.MAX_CANDLES),
  drawings: z.array(DrawingSchema).max(SCENE_LIMITS.MAX_DRAWINGS),
  annotations: z.array(AnnotationSchema).max(SCENE_LIMITS.MAX_ANNOTATIONS),
  
  // Timeline
  cameraKeyframes: z.array(CameraKeyframeSchema),
  timelineTracks: z.array(TimelineTrackSchema).max(SCENE_LIMITS.MAX_TIMELINE_TRACKS),
  
  // Export
  exportSettings: ExportSettingsSchema,
  
  // Metadata
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
}).refine((data) => {
  // Validate that all timeline clips fit within duration
  for (const track of data.timelineTracks) {
    for (const clip of track.clips) {
      if (clip.startTime + clip.duration > data.duration) {
        return false;
      }
    }
  }
  return true;
}, {
  message: 'Timeline clips must fit within document duration',
  path: ['timelineTracks'],
}).refine((data) => {
  // Validate unique IDs
  const ids = new Set<string>();
  const addId = (id: string) => !ids.has(id) && ids.add(id);
  
  data.candles.forEach(c => !addId(c.id) && (() => { throw new Error('Duplicate candle ID'); })());
  data.drawings.forEach(d => !addId(d.id) && (() => { throw new Error('Duplicate drawing ID'); })());
  data.annotations.forEach(a => !addId(a.id) && (() => { throw new Error('Duplicate annotation ID'); })());
  data.cameraKeyframes.forEach((_, i) => !addId(`cam_${i}`) && (() => { throw new Error('Duplicate camera keyframe'); })());
  data.timelineTracks.forEach(t => !addId(t.id) && (() => { throw new Error('Duplicate track ID'); })());
  
  return true;
}, {
  message: 'Duplicate IDs found in scene document',
  path: ['root'],
});

export type SceneDocumentType = z.infer<typeof SceneDocumentSchema>;

// Scene document creation input (for receiving scene data from client)
export const CreateSceneDocumentInputSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  canvas: z.object({
    width: z.number().int().min(SCENE_LIMITS.MIN_CANVAS_WIDTH).max(SCENE_LIMITS.MAX_CANVAS_WIDTH),
    height: z.number().int().min(SCENE_LIMITS.MIN_CANVAS_HEIGHT).max(SCENE_LIMITS.MAX_CANVAS_HEIGHT),
    aspectRatio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']),
  }),
  fps: z.number().int().min(SCENE_LIMITS.MIN_FPS).max(SCENE_LIMITS.MAX_FPS),
  duration: z.number().int().min(SCENE_LIMITS.MIN_DURATION_MS).max(SCENE_LIMITS.MAX_DURATION_MS),
  candles: z.array(CandleSchema).max(SCENE_LIMITS.MAX_CANDLES),
  drawings: z.array(DrawingSchema).max(SCENE_LIMITS.MAX_DRAWINGS),
  annotations: z.array(AnnotationSchema).max(SCENE_LIMITS.MAX_ANNOTATIONS),
  cameraKeyframes: z.array(CameraKeyframeSchema),
  timelineTracks: z.array(TimelineTrackSchema).max(SCENE_LIMITS.MAX_TIMELINE_TRACKS),
  exportSettings: ExportSettingsSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type CreateSceneDocumentInput = z.infer<typeof CreateSceneDocumentInputSchema>;

// ============================================================================
// PROJECT SCHEMAS
// ============================================================================

export const CreateProjectSchema = z.object({
  title: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH),
  ratio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']),
  duration: z.number().int().min(SCENE_LIMITS.MIN_DURATION_MS).max(SCENE_LIMITS.MAX_DURATION_MS),
  fps: z.number().int().min(SCENE_LIMITS.MIN_FPS).max(SCENE_LIMITS.MAX_FPS),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).default([]),
});

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;

export const UpdateProjectSchema = z.object({
  title: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH).optional(),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).optional(),
});

export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;

export const ListProjectsSchema = z.object({
  search: z.string().optional(),
  ratio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']).optional(),
  sort: z.enum(['name', 'created', 'updated']).default('updated'),
  order: z.enum(['asc', 'desc']).default('desc'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
});

export type ListProjectsInput = z.infer<typeof ListProjectsSchema>;

export const SaveSceneSchema = z.object({
  scene: SceneDocumentSchema,
  version: z.number().int().nonnegative(), // Client's current version
});

export type SaveSceneInput = z.infer<typeof SaveSceneSchema>;

// ============================================================================
// TEMPLATE SCHEMAS
// ============================================================================

export const CreateTemplateSchema = z.object({
  name: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH),
  description: z.string().max(1000).optional(),
  ratio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']),
  duration: z.number().int().min(SCENE_LIMITS.MIN_DURATION_MS).max(SCENE_LIMITS.MAX_DURATION_MS),
  fps: z.number().int().min(SCENE_LIMITS.MIN_FPS).max(SCENE_LIMITS.MAX_FPS),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).default([]),
  scene: z.any(), // JSONB scene data
});

export type CreateTemplateInput = z.infer<typeof CreateTemplateSchema>;

export const UpdateTemplateSchema = z.object({
  name: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH).optional(),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).optional(),
  scene: z.any().optional(), // JSONB scene data
});

export type UpdateTemplateInput = z.infer<typeof UpdateTemplateSchema>;

export const ListTemplatesSchema = z.object({
  search: z.string().optional(),
  ratio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']).optional(),
  sort: z.enum(['name', 'created', 'updated']).default('updated'),
  order: z.enum(['asc', 'desc']).default('desc'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
  includeBuiltIn: z.coerce.boolean().default(true),
});

export type ListTemplatesInput = z.infer<typeof ListTemplatesSchema>;

export const SaveProjectAsTemplateSchema = z.object({
  projectId: z.string().uuid(),
  templateName: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).default([]),
  makePublic: z.boolean().default(false),
});

export type SaveProjectAsTemplateInput = z.infer<typeof SaveProjectAsTemplateSchema>;

// ============================================================================
// PATTERN SCHEMAS
// ============================================================================

export const PatternCategoryEnum = z.enum(['Market Structure', 'Liquidity Concepts', 'Imbalances & Zones', 'Advanced Setups']);

export const CreatePatternSchema = z.object({
  name: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH),
  description: z.string().max(1000).optional(),
  category: PatternCategoryEnum,
  content: z.any(), // JSONB pattern content
  previewUrl: z.string().url().optional(),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).default([]),
});

export type CreatePatternInput = z.infer<typeof CreatePatternSchema>;

export const UpdatePatternSchema = z.object({
  name: z.string().min(1).max(SCENE_LIMITS.MAX_TITLE_LENGTH).optional(),
  description: z.string().max(1000).optional(),
  content: z.any().optional(), // JSONB pattern content
  previewUrl: z.string().url().optional(),
  tags: z.array(z.string().max(SCENE_LIMITS.MAX_TAG_LENGTH)).max(SCENE_LIMITS.MAX_TAGS).optional(),
});

export type UpdatePatternInput = z.infer<typeof UpdatePatternSchema>;

export const ListPatternsSchema = z.object({
  category: PatternCategoryEnum.optional(),
  search: z.string().optional(),
  sort: z.enum(['name', 'created', 'updated']).default('created'),
  order: z.enum(['asc', 'desc']).default('desc'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().nonnegative().default(0),
  includeBuiltIn: z.coerce.boolean().default(true),
});

export type ListPatternsInput = z.infer<typeof ListPatternsSchema>;

export const InsertPatternIntoProjectSchema = z.object({
  projectId: z.string().uuid(),
  patternId: z.string().uuid(),
  position: z.object({
    x: z.number().finite(),
    y: z.number().finite(),
  }).optional(),
});

export type InsertPatternIntoProjectInput = z.infer<typeof InsertPatternIntoProjectSchema>;

// ============================================================================
// SETTINGS SCHEMAS
// ============================================================================

export const SettingsSchema = z.object({
  theme: z.enum(['light', 'dark']).default('dark'),
  defaultRatio: z.enum(['16:9', '9:16', '1:1', '4:5', 'custom']).default('16:9'),
  defaultFps: z.number().int().min(SCENE_LIMITS.MIN_FPS).max(SCENE_LIMITS.MAX_FPS).default(30),
  defaultDuration: z.number().int().min(SCENE_LIMITS.MIN_DURATION_MS).max(SCENE_LIMITS.MAX_DURATION_MS).default(10000),
  autoSaveEnabled: z.boolean().default(true),
  autoSaveIntervalMs: z.number().int().min(1000).max(60000).default(5000),
  exportFormat: z.enum(['mp4', 'gif', 'png', 'png-sequence']).default('mp4'),
  exportQuality: z.enum(['low', 'medium', 'high', '4k']).default('high'),
  gridEnabled: z.boolean().default(true),
  gridSize: z.number().int().min(5).max(100).default(20),
  snapEnabled: z.boolean().default(true),
  snapDistance: z.number().int().min(1).max(50).default(10),
  bullishColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#10B981'),
  bearishColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#EF4444'),
  wickBullish: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#34D399'),
  wickBearish: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#F87171'),
  candleWidth: z.number().int().min(0).max(100).default(45),
  animDuration: z.string().default('0.85'),
  easingStyle: z.enum(['Linear', 'Ease In (Quad)', 'Ease Out (Quad)', 'Ease In-Out (Bezier)']).default('Ease In-Out (Bezier)'),
  priceAxisPrecision: z.enum(['2 Decimals (e.g. 1.08)', '4 Decimals (e.g. 1.0820)', '5 Decimals (e.g. 1.08200)']).default('5 Decimals (e.g. 1.08200)'),
  timezone: z.enum(['UTC / No Shading', 'UTC / London & NY Highlight', 'UTC / Asia & London', 'UTC / All Sessions']).default('UTC / London & NY Highlight'),
  ohlcValidation: z.boolean().default(true),
  gridOpacity: z.number().int().min(0).max(100).default(18),
  showGrid: z.boolean().default(false),
  timelineSnapToGrid: z.boolean().default(true),
  preferences: z.record(z.any()).default({}),
});

export type Settings = z.infer<typeof SettingsSchema>;

export const UpdateSettingsSchema = SettingsSchema.partial();

export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;
