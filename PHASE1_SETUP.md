# ChartFlow Phase 1: Backend & Auth Setup Guide

## Prerequisites

- Node.js LTS (20+)
- Docker & Docker Compose
- PostgreSQL client (psql) - optional, for manual testing
- npm v10+

## Project Structure

```
chartflow/
├── apps/api/                    # Fastify API backend
├── packages/shared/             # Shared types and Zod schemas
├── app/                         # Next.js frontend (existing)
├── src/                         # Frontend components (existing)
└── docker-compose.yml           # Local services: Postgres, Redis, SeaweedFS
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

This installs the monorepo with:
- Root Next.js app dependencies
- `apps/api` Fastify API dependencies
- `packages/shared` Zod schema dependencies

### 2. Start Local Services

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL 18**: `postgresql://chartflow:chartflow_dev@localhost:5432/chartflow`
- **Redis 8**: `redis://localhost:6379`
- **SeaweedFS**: S3-compatible storage at `http://localhost:8333`

Verify services are running:
```bash
docker-compose ps
```

### 3. Initialize Database

Run migrations to create all tables:

```bash
npm run dev:api
```

The API will execute migrations on startup. Check the logs for:
```
✅ Database connected: ...
```

Stop the API (Ctrl+C) after initialization, or keep it running.

### 4. Run the Application

#### Terminal 1: Next.js Frontend

```bash
npm run dev:web
```

Frontend runs on `http://localhost:3000`

#### Terminal 2: Fastify API

```bash
npm run dev:api
```

API runs on `http://localhost:3001`

**Browser**: Navigate to `http://localhost:3000` and try signing up or signing in.

### 5. Run Tests

The test suite runs against a real PostgreSQL test database. First, create the test database:

```bash
# Create test database (one-time)
createdb -U chartflow -h localhost -W chartflow_test
```

Then run tests:

```bash
npm run test
```

Or with watch mode:

```bash
npm run test:watch --workspace=api
```

#### Test Coverage

Tests verify:
- ✅ Signup with valid data
- ✅ Reject duplicate emails
- ✅ Reject weak passwords
- ✅ Signin with correct credentials
- ✅ Reject wrong password
- ✅ Session retrieval and validation
- ✅ Session expiration
- ✅ Workspace isolation (users cannot access other workspaces)
- ✅ Password reset flow
- ✅ Health check endpoint

## API Endpoints (Phase 1)

### Authentication

- `POST /api/auth/signup` - Create new user and workspace
- `POST /api/auth/signin` - Login user
- `POST /api/auth/signout` - Logout and clear session
- `GET /api/auth/session` - Get current session (requires cookie)
- `POST /api/auth/forgot-password` - Request password reset link
- `POST /api/auth/reset-password` - Reset password with token

### Health

- `GET /api/health` - API health check

### Response Format

All endpoints return JSON:

```json
{
  "success": true,
  "data": { ... }
}
```

Errors:

```json
{
  "error": "ERROR_CODE",
  "message": "Human-readable message",
  "details": { "field": "error details" }
}
```

## Session Management

Sessions are stored in:
- **Storage**: PostgreSQL `sessions` table
- **Cookie**: `chartflow_session` (httpOnly, secure in production, lax sameSite)
- **Expiration**: 7 days
- **Verification**: Every protected request verifies the session and workspace membership

## Frontend Pages

- `/signin` - Sign in form → calls `POST /api/auth/signin`
- `/signup` - Sign up form → calls `POST /api/auth/signup`
- `/forgot-password` - Request password reset → calls `POST /api/auth/forgot-password`
- `/reset-password?token=xyz` - Reset password → calls `POST /api/auth/reset-password`
- `/dashboard` - Protected (redirects to `/signin` if not authenticated)

## Configuration

Environment variables are defined in:
- `.env.example` - Documented template
- `.env.local` - Local overrides (not committed)

Required for Phase 1:
- `DATABASE_URL` - PostgreSQL connection
- `JWT_SECRET` - Session signing key (min 32 chars)

Optional (Phase 2+):
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` - Google OAuth
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` - GitHub OAuth

If OAuth keys are missing, the OAuth buttons show "not configured" message.

## Troubleshooting

### "Cannot find module '@chartflow/shared'"

The shared package hasn't been built. Run:
```bash
npm run build --workspace=shared
```

Or install again:
```bash
npm install
```

### Database connection refused

Check PostgreSQL is running:
```bash
docker-compose ps
```

If not running:
```bash
docker-compose up -d postgres
```

### Port already in use

- API (3001): `lsof -i :3001` and `kill -9 <PID>`
- Frontend (3000): `lsof -i :3000` and `kill -9 <PID>`
- PostgreSQL (5432): `lsof -i :5432` and `kill -9 <PID>`

### Session cookie not working

Ensure:
1. `credentials: 'include'` in fetch calls on frontend
2. API CORS includes frontend origin in `config.CORS_ORIGIN`
3. Browser cookies are enabled

## Next Steps (Phase 2)

- Projects CRUD with scene documents
- Autosave with version tracking
- Dashboard with project listing
- Media library with signed uploads
- Export system with render jobs

## Support

For issues:
1. Check `.env.local` has required variables
2. Verify Docker services: `docker-compose ps`
3. Check API logs: `npm run dev:api` output
4. Run tests: `npm run test` to validate setup
