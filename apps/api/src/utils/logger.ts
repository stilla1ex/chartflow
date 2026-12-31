export interface LogContext {
  userId?: string;
  workspaceId?: string;
  requestId?: string;
  [key: string]: any;
}

function formatContext(ctx: LogContext): string {
  const parts = [];
  if (ctx.requestId) parts.push(`[${ctx.requestId}]`);
  if (ctx.userId) parts.push(`user=${ctx.userId}`);
  if (ctx.workspaceId) parts.push(`ws=${ctx.workspaceId}`);
  return parts.length > 0 ? parts.join(' ') : '';
}

export const logger = {
  info(message: string, ctx?: LogContext) {
    console.log(`ℹ️  ${message}${ctx ? ' ' + formatContext(ctx) : ''}`);
  },
  
  success(message: string, ctx?: LogContext) {
    console.log(`✅ ${message}${ctx ? ' ' + formatContext(ctx) : ''}`);
  },
  
  warn(message: string, ctx?: LogContext) {
    console.warn(`⚠️  ${message}${ctx ? ' ' + formatContext(ctx) : ''}`);
  },
  
  error(message: string, error?: Error | any, ctx?: LogContext) {
    console.error(`❌ ${message}${ctx ? ' ' + formatContext(ctx) : ''}`);
    if (error) {
      if (error instanceof Error) {
        console.error(`   ${error.message}`);
      } else {
        console.error(`   ${JSON.stringify(error)}`);
      }
    }
  },
  
  debug(message: string, data?: any, ctx?: LogContext) {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`🔍 ${message}${ctx ? ' ' + formatContext(ctx) : ''}`);
      if (data) console.debug('   ', data);
    }
  },
};

export function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
