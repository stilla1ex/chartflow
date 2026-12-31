import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import { 
  SignUpSchema, 
  SignInSchema, 
  ForgotPasswordSchema, 
  ResetPasswordSchema 
} from '@chartflow/shared';
import { getDbFromRequest, schema } from '../db/client';
import { 
  hashPassword, 
  verifyPassword, 
  generateResetToken, 
  getSessionExpiration,
  getPasswordResetExpiration,
} from '../utils/auth';
import { 
  ValidationError, 
  ConflictError, 
  AuthenticationError,
} from '../utils/errors';
import { logger } from '../utils/logger';
import { generateRequestId } from '../utils/logger';

const SESSION_COOKIE_NAME = 'chartflow_session';
const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function setupAuthRoutes(app: FastifyInstance) {
  // Sign up
  app.post('/api/auth/signup', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const input = SignUpSchema.parse(request.body);
      logger.info('Signup attempt', { requestId, email: input.email });
      
      const db = getDbFromRequest(request);
      
      // Check if user exists
      const existingUser = await db.query.users.findFirst({
        where: eq(schema.users.email, input.email),
      }) as typeof schema.users.$inferSelect | undefined;
      
      if (existingUser) {
        logger.warn('Duplicate email', { requestId, email: input.email });
        throw new ConflictError('Email already registered', { email: 'This email is already in use' });
      }
      
      // Hash password
      const passwordHash = await hashPassword(input.password);
      
      // Create user
      const [user] = await db
        .insert(schema.users)
        .values({
          email: input.email,
          displayName: input.fullName,
          passwordHash,
        })
        .returning();
      
      // Create workspace
      const [workspace] = await db
        .insert(schema.workspaces)
        .values({ name: input.workspace })
        .returning();
      
      // Add user as owner to workspace
      await db.insert(schema.workspaceMembers).values({
        workspaceId: workspace.id,
        userId: user.id,
        role: 'owner',
      });
      
      // Create session
      const sessionExpiration = getSessionExpiration();
      const [session] = await db
        .insert(schema.sessions)
        .values({
          userId: user.id,
          workspaceId: workspace.id,
          expiresAt: sessionExpiration,
        })
        .returning();
      
      logger.success('User created', { requestId, userId: user.id, workspaceId: workspace.id });
      
      // Set secure session cookie
      reply.setCookie(SESSION_COOKIE_NAME, session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE,
        path: '/',
      });
      
      return reply.send({
        success: true,
        data: {
          id: session.id,
          userId: user.id,
          workspaceId: workspace.id,
          user: { id: user.id, email: user.email, displayName: user.displayName },
          workspace: { id: workspace.id, name: workspace.name },
        },
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof ConflictError || error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
          details: error.details,
        });
      }
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      logger.error('Signup failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to create account',
      });
    }
  });
  
  // Sign in
  app.post('/api/auth/signin', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const input = SignInSchema.parse(request.body);
      logger.info('Signin attempt', { requestId, email: input.email });
      
      const db = getDbFromRequest(request);
      
      // Find user
      const user = await db.query.users.findFirst({
        where: eq(schema.users.email, input.email),
      }) as typeof schema.users.$inferSelect | undefined;
      
      if (!user || !user.passwordHash) {
        logger.warn('Invalid credentials', { requestId, email: input.email });
        throw new AuthenticationError('Invalid email or password');
      }
      
      // Verify password
      const isValid = await verifyPassword(input.password, user.passwordHash);
      if (!isValid) {
        logger.warn('Invalid password', { requestId, email: input.email });
        throw new AuthenticationError('Invalid email or password');
      }
      
      // Get user's default workspace (first workspace as owner/member)
      const member = await db.query.workspaceMembers.findFirst({
        where: eq(schema.workspaceMembers.userId, user.id),
      }) as typeof schema.workspaceMembers.$inferSelect | undefined;
      
      if (!member) {
        logger.error('User without workspace', undefined, { requestId, userId: user.id });
        throw new AuthenticationError('User workspace not found');
      }
      
      // Create session
      const sessionExpiration = getSessionExpiration();
      const [session] = await db
        .insert(schema.sessions)
        .values({
          userId: user.id,
          workspaceId: member.workspaceId,
          expiresAt: sessionExpiration,
        })
        .returning();
      
      // Get workspace
      const workspace = await db.query.workspaces.findFirst({
        where: eq(schema.workspaces.id, member.workspaceId),
      }) as typeof schema.workspaces.$inferSelect | undefined;
      
      logger.success('User signed in', { requestId, userId: user.id });
      
      // Set secure session cookie
      reply.setCookie(SESSION_COOKIE_NAME, session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: SESSION_MAX_AGE,
        path: '/',
      });
      
      return reply.send({
        success: true,
        data: {
          id: session.id,
          userId: user.id,
          workspaceId: session.workspaceId,
          user: { id: user.id, email: user.email, displayName: user.displayName },
          workspace: { id: workspace!.id, name: workspace!.name },
        },
      });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      logger.error('Signin failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to sign in',
      });
    }
  });
  
  // Sign out
  app.post('/api/auth/signout', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const sessionId = request.cookies[SESSION_COOKIE_NAME];
      
      if (sessionId) {
        const db = getDbFromRequest(request);
        await db
          .delete(schema.sessions)
          .where(eq(schema.sessions.id, sessionId));
        
        logger.info('User signed out', { requestId });
      }
      
      reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return reply.send({ success: true });
    } catch (error) {
      logger.error('Signout failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to sign out',
      });
    }
  });
  
  // Get session
  app.get('/api/auth/session', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const sessionId = request.cookies[SESSION_COOKIE_NAME];
      
      if (!sessionId) {
        return reply.status(401).send({
          error: 'NO_SESSION',
          message: 'No active session',
        });
      }
      
      const db = getDbFromRequest(request);
      const session = await db.query.sessions.findFirst({
        where: eq(schema.sessions.id, sessionId),
        with: {
          user: true,
          workspace: true,
        },
      }) as (typeof schema.sessions.$inferSelect & { user: typeof schema.users.$inferSelect, workspace: typeof schema.workspaces.$inferSelect }) | undefined;
      
      if (!session || session.expiresAt < new Date()) {
        reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
        return reply.status(401).send({
          error: 'SESSION_EXPIRED',
          message: 'Session expired',
        });
      }
      
      logger.debug('Session retrieved', undefined, { requestId, userId: session.userId });
      
      return reply.send({
        success: true,
        data: {
          id: session.id,
          userId: session.userId,
          workspaceId: session.workspaceId,
          user: {
            id: session.user.id,
            email: session.user.email,
            displayName: session.user.displayName,
          },
          workspace: {
            id: session.workspace.id,
            name: session.workspace.name,
          },
        },
      });
    } catch (error) {
      logger.error('Session retrieval failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to retrieve session',
      });
    }
  });
  
  // Forgot password
  app.post('/api/auth/forgot-password', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const input = ForgotPasswordSchema.parse(request.body);
      logger.info('Forgot password request', { requestId, email: input.email });
      
      const db = getDbFromRequest(request);
      
      // Find user
      const user = await db.query.users.findFirst({
        where: eq(schema.users.email, input.email),
      }) as typeof schema.users.$inferSelect | undefined;
      
      if (!user) {
        // Don't reveal if email exists or not for security
        return reply.send({
          success: true,
          message: 'If this email exists, a password reset link will be sent',
        });
      }
      
      // Generate reset token
      const resetToken = generateResetToken();
      const expiresAt = getPasswordResetExpiration();
      
      await db.insert(schema.passwordResetTokens).values({
        userId: user.id,
        token: resetToken,
        expiresAt,
      });
      
      // In development, log the reset link
      if (process.env.NODE_ENV === 'development') {
        const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
        logger.info(`Reset link: ${resetLink}`, { requestId });
      }
      
      logger.success('Password reset token created', { requestId, userId: user.id });
      
      return reply.send({
        success: true,
        message: 'If this email exists, a password reset link will be sent',
      });
    } catch (error) {
      if (error instanceof ValidationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      logger.error('Forgot password failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to process password reset',
      });
    }
  });
  
  // Reset password
  app.post('/api/auth/reset-password', async (request: FastifyRequest, reply: FastifyReply) => {
    const requestId = generateRequestId();
    
    try {
      const input = ResetPasswordSchema.parse(request.body);
      logger.info('Reset password request', { requestId });
      
      const db = getDbFromRequest(request);
      
      // Find token
      const resetToken = await db.query.passwordResetTokens.findFirst({
        where: eq(schema.passwordResetTokens.token, input.token),
        with: { user: true },
      }) as (typeof schema.passwordResetTokens.$inferSelect & { user: typeof schema.users.$inferSelect }) | undefined;
      
      if (!resetToken || resetToken.expiresAt < new Date()) {
        logger.warn('Invalid or expired reset token', { requestId });
        throw new AuthenticationError('Invalid or expired reset link');
      }
      
      // Update password
      const passwordHash = await hashPassword(input.password);
      
      await db
        .update(schema.users)
        .set({ passwordHash })
        .where(eq(schema.users.id, resetToken.userId));
      
      // Delete reset token
      await db
        .delete(schema.passwordResetTokens)
        .where(eq(schema.passwordResetTokens.id, resetToken.id));
      
      logger.success('Password reset completed', { requestId, userId: resetToken.userId });
      
      return reply.send({ success: true, message: 'Password reset successfully' });
    } catch (error) {
      if (error instanceof ValidationError || error instanceof AuthenticationError) {
        return reply.status(error.statusCode).send({
          error: error.code,
          message: error.message,
        });
      }
      
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        const zodError = error as { errors?: unknown[] };
        logger.warn('Validation error', { requestId });
        return reply.status(400).send({
          error: 'VALIDATION_ERROR',
          message: 'Invalid request data',
          details: JSON.stringify(zodError.errors || []),
        } as any);
      }
      
      logger.error('Reset password failed', error, { requestId });
      return reply.status(500).send({
        error: 'INTERNAL_ERROR',
        message: 'Failed to reset password',
      });
    }
  });
}
