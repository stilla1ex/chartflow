import { z } from 'zod';

const ConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  DATABASE_URL: z.string().url().default('postgresql://postgres:chartflow_dev@localhost:5432/chartflow'),
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  JWT_SECRET: z.string().min(32).default('your-dev-secret-key-min-32-characters-long!!!'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  
  // OAuth (optional)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  
  // S3-compatible storage (SeaweedFS in dev, Cloudflare R2 in prod)
  S3_ENDPOINT: z.string().default('http://localhost:8333'),
  S3_REGION: z.string().default('us-east-1'),
  S3_BUCKET: z.string().default('chartflow'),
  S3_ACCESS_KEY: z.string().default('minioadmin'),
  S3_SECRET_KEY: z.string().default('minioadmin'),
  
  // Email (optional for phase 1, will be in stdout)
  SMTP_URL: z.string().optional(),
  
  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const env = process.env;
  
  try {
    return ConfigSchema.parse(env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Configuration validation failed:');
      error.errors.forEach((err) => {
        const value = env[err.path.join('') as keyof typeof env];
        if (!value) {
          console.error(`  ${err.path.join('.')}: ${err.message}`);
        }
      });
      console.error('\n⚠️  Using development defaults. For production, set all required env vars.');
    }
    throw error;
  }
}

export const config = loadConfig();
