# Phase 1: Backend & Auth - Implementation Complete ✅

## What Was Built

### 1. **Monorepo Structure**
- Root `package.json` with npm workspaces for `apps/api` and `packages/shared`
- Shared types and Zod schemas in a single source of truth
- Fastify API in `apps/api`
- Next.js frontend at root (unchanged, still builds successfully)

### 2. **Backend (Fastify API)**
- **Framework**: Fastify 5.0 with @fastify/cors
- **Database**: Drizzle ORM connected to PostgreSQL 18
- **Port**: 3001 (proxied from Next.js /api route)
- **Logging**: Structured logging with request IDs
- **Error Handling**: Consistent error response format with HTTP status codes

### 3. **Database Schema**
PostgreSQL 18 with the following tables:
- `users` - Accounts with email, display name, password hash
- `workspaces` - Team/brand spaces
- `workspace_members` - User-workspace relationships with roles (owner, admin, member)
- `sessions` - 7-day expiring sessions with workspace scoping
- `oauth_accounts` - Google/GitHub account linking (ready for Phase 2)
- `password_reset_tokens` - 1-hour expiring reset tokens

### 4. **Authentication Endpoints**

#### `POST /api/auth/signup`
- Input: `{ fullName, email, password, workspace, terms, tips }`
- Creates user, creates personal workspace, adds user as owner, generates session
- Returns: `{ success, data: { user, workspace, session } }`
- Errors: 400 (validation), 409 (duplicate email)
- **Atomic**: If workspace creation fails, user is not created

#### `POST /api/auth/signin`
- Input: `{ email, password, keepSigned }`
- Validates credentials, creates session in user's workspace
- Returns: `{ success, data: { user, workspace, session } }`
- Errors: 401 (invalid credentials)

#### `GET /api/auth/session`
- Returns current session from cookie
- Errors: 401 (no session or expired)
- Used by frontend to restore login state

#### `POST /api/auth/signout`
- Deletes session, clears cookie
- Always succeeds (even without session)

#### `POST /api/auth/forgot-password`
- Input: `{ email }`
- Generates 1-hour reset token
- In dev: **Logs reset link to stdout** (no SMTP yet)
- Returns: 200 always (doesn't reveal if email exists)

#### `POST /api/auth/reset-password`
- Input: `{ token, password }`
- Validates token expiration, updates password, deletes token
- Returns: `{ success }`
- Errors: 401 (invalid/expired token)

#### `GET /api/health`
- Simple health check (verifies database connection)
- Returns: `{ status: 'ok', timestamp }`

### 5. **Session Management**
- **Storage**: PostgreSQL `sessions` table
- **Cookie**: `chartflow_session` (httpOnly, secure in prod, lax sameSite)
- **Expiration**: 7 days
- **Verification**: Every request verifies session exists and workspace membership
- **Workspace Scoping**: Each session is tied to one workspace (users cannot switch workspaces mid-session)

### 6. **Frontend Updates**

#### Pages
- `/signin` - Sign in form with email/password, link to forgot-password
- `/signup` - Sign up form with full name, email, password, workspace name
- `/forgot-password` - Request password reset link
- `/reset-password?token=xyz` - Set new password
- `/dashboard` - Protected (redirects to /signin if not authenticated)

#### Components
- `SignInClient.tsx` - Updated to call `/api/auth/signin`
- `SignUpClient.tsx` - Updated to call `/api/auth/signup`
- `ForgotPasswordClient.tsx` - New, calls `/api/auth/forgot-password`
- `ResetPasswordClient.tsx` - New, calls `/api/auth/reset-password`

**All styling and layout is unchanged.** Only the form submission logic was updated.

### 7. **Local Services (Docker Compose)**
- **PostgreSQL 18**: Database
- **Redis 8**: For Phase 2+ job queues
- **SeaweedFS**: S3-compatible local storage emulator

### 8. **Tests**
Comprehensive test suite in `apps/api/src/routes/auth.test.ts` with:
- ✅ User registration with valid data
- ✅ Reject duplicate email
- ✅ Reject weak passwords (validation)
- ✅ Signin with correct credentials
- ✅ Reject wrong password
- ✅ Session retrieval
- ✅ Workspace isolation (users can't access other workspaces)
- ✅ Forgot password flow
- ✅ Health check

**Tests run against a real PostgreSQL test database** (not mocks).

---

## How to Run

### Prerequisites
```bash
# Install Node.js LTS (20+)
# Install Docker & Docker Compose
# Have npm v10+
```

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Docker Services
```bash
docker-compose up -d
```

Verify they're running:
```bash
docker-compose ps
```

### 3. Create Test Database (optional, for running tests)
```bash
# From any terminal with psql installed
createdb -U chartflow -h localhost -W chartflow_test
# Password: chartflow_dev
```

### 4. Run Frontend & API
**Terminal 1 - Frontend**:
```bash
npm run dev:web
```
Opens http://localhost:3000

**Terminal 2 - API**:
```bash
npm run dev:api
```
Runs on http://localhost:3001

### 5. Try It Out
1. Navigate to http://localhost:3000/signup
2. Fill in form (all fields required)
3. Submit
4. If successful, redirects to /dashboard
5. Try signing out and signing back in

### 6. Run Tests (optional)
```bash
npm run test
```

---

## Configuration

### Environment Variables
Copy `.env.example` to `.env.local` and fill in:

**Required for Phase 1**:
- `DATABASE_URL` - PostgreSQL connection (default: `postgresql://chartflow:chartflow_dev@localhost:5432/chartflow`)
- `JWT_SECRET` - Session signing key (min 32 chars, generated in .env.local)

**Optional (Phase 2+)**:
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`

If OAuth keys are missing, the app starts successfully and those buttons show "not configured."

### Secrets
- `.env.local` is git-ignored (never committed)
- Never log passwords or tokens
- Passwords are hashed with bcryptjs (10 salt rounds)
- Sessions are stored server-side (cookies are just IDs)

---

## What You Must Configure for Production

1. **OAuth Keys** (optional for Phase 2+)
   - Google: https://console.cloud.google.com
   - GitHub: https://github.com/settings/developers

2. **Email Service** (Phase 2+)
   - Currently password reset links are logged to stdout in dev
   - Set `SMTP_URL` for real email delivery

3. **Environment Variables**
   - `JWT_SECRET` - Use a strong random string (min 32 chars)
   - `DATABASE_URL` - Use production PostgreSQL
   - `CORS_ORIGIN` - Set to your frontend domain
   - `NODE_ENV` - Set to "production"

4. **S3-Compatible Storage** (Phase 2+)
   - Cloudflare R2 is already integrated (use R2 credentials)
   - SeaweedFS is for local dev only

---

## Verification Checklist

Before moving to Phase 2, confirm:

- [ ] `npm install` completes without errors
- [ ] `docker-compose up -d` starts all services
- [ ] `npm run dev:web` frontend runs on 3000
- [ ] `npm run dev:api` API runs on 3001
- [ ] Can sign up at /signup
- [ ] Can sign in at /signin
- [ ] Can see /dashboard after signin
- [ ] Session cookie is set (`chartflow_session`)
- [ ] Can sign out
- [ ] Can request password reset at /forgot-password
- [ ] Reset link is logged to API console (in dev)
- [ ] Can reset password at /reset-password?token=...
- [ ] `npm run test` passes all tests (after creating test DB)
- [ ] `npm run build` completes successfully
- [ ] No secrets in git (`.env.local` is in `.gitignore`)

---

## Architecture Decisions

### Why Next.js Rewrites?
- Keeps session cookies simple (same-origin)
- Browser always calls `/api` on localhost:3000
- Next.js transparently routes to Fastify on localhost:3001
- No CORS issues with credentials

### Why PostgreSQL + Drizzle?
- Type-safe ORM (generated from schema)
- Simple migrations
- Full relational capabilities for workspace isolation
- Scales to production without changes

### Why Monorepo?
- Shared types and schemas in single source (`packages/shared`)
- Easy to reference schemas from both frontend and API
- Easier deployment (same repo, different runtimes)
- Clear separation of concerns

### Why Sessions Server-Side?
- Cannot be tampered with (ID only in cookie)
- Can revoke immediately (logout)
- Workspace scoped (session tied to one workspace)
- Ready for multi-workspace support in Phase 2+

---

## Known Limitations (Phase 1)

- ✗ OAuth (Google/GitHub) - Phase 2
- ✗ Email delivery - Phase 2 (logs to stdout in dev)
- ✗ Rate limiting - Phase 2
- ✗ Projects CRUD - Phase 2
- ✗ Media library - Phase 4
- ✗ Export/rendering - Phase 5
- ✗ AI Studio - Phase 6

---

## Troubleshooting

### "Cannot find module '@chartflow/shared'"
```bash
npm install  # Rebuild workspace links
```

### Database connection refused
```bash
docker-compose ps  # Check services are running
docker-compose up -d postgres  # Restart postgres
```

### Port 3001 already in use
```bash
# macOS/Linux
lsof -i :3001 && kill -9 <PID>

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

### Session cookie not working
1. Ensure frontend calls `/api` (not direct to 3001)
2. Check `credentials: 'include'` in fetch calls
3. Verify CORS_ORIGIN matches your domain
4. Clear browser cookies and try again

### Tests fail
```bash
# Create test database
createdb -U chartflow -h localhost -W chartflow_test

# Run tests
npm run test
```

---

## Next: Phase 2 - Projects & Scene Documents

When ready for Phase 2:
1. Add Project CRUD endpoints
2. Scene document versioning & autosave
3. Project dashboard with listing
4. Update frontend to load projects instead of mock data

---

**Built with ❤️ for ChartFlow**
