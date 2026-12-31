import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

const hash = bcrypt.hash;
const compare = bcrypt.compare;

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 10);
}

export async function verifyPassword(password: string, hashValue: string): Promise<boolean> {
  return compare(password, hashValue);
}

export function generateResetToken(): string {
  return randomBytes(32).toString('hex');
}

export function generateSessionId(): string {
  return randomBytes(16).toString('hex');
}

/**
 * Calculate session expiration: 7 days from now
 */
export function getSessionExpiration(): Date {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);
  return expiresAt;
}

/**
 * Calculate password reset token expiration: 1 hour from now
 */
export function getPasswordResetExpiration(): Date {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1);
  return expiresAt;
}
