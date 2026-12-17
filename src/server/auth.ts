import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { sqlite } from './db.ts';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'owner' | 'member';
  emailVerified: boolean;
  plan: 'free' | 'premium';
  createdAt: string;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  sessionToken?: string;
}

export const SESSION_COOKIE = 'refrens_session';

export function createSession(userId: number): { token: string; expiresAt: string } {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  sqlite
    .prepare(`INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)`)
    .run(userId, token, expiresAt);
  return { token, expiresAt };
}

export function getUserBySessionToken(token: string): AuthUser | null {
  if (!token) return null;
  const row = sqlite
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.email_verified, u.plan, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token) as
    | {
        id: number;
        name: string;
        email: string;
        role: 'admin' | 'owner' | 'member';
        email_verified: number;
        plan: 'free' | 'premium';
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    sqlite.prepare(`DELETE FROM sessions WHERE token = ?`).run(token);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    emailVerified: Boolean(row.email_verified),
    plan: row.plan,
    createdAt: row.created_at,
  };
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.[SESSION_COOKIE];
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice('Bearer '.length).trim()
    : '';
  const token = cookieToken || bearer;
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const user = getUserBySessionToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  req.user = user;
  req.sessionToken = token;
  next();
}

export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required' });
      return;
    }
    next();
  });
}

export function verifyBusinessAccess(userId: number, businessId: number, userRole: string): boolean {
  if (userRole === 'admin') return true;
  const owned = sqlite
    .prepare(`SELECT id FROM businesses WHERE id = ? AND user_id = ?`)
    .get(businessId, userId);
  if (owned) return true;
  const userRow = sqlite.prepare(`SELECT email FROM users WHERE id = ?`).get(userId) as { email: string } | undefined;
  if (!userRow) return false;
  const member = sqlite
    .prepare(`SELECT id FROM team_members WHERE business_id = ? AND lower(email) = lower(?)`)
    .get(businessId, userRow.email);
  return Boolean(member);
}
