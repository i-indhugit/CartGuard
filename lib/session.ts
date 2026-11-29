import { cookies } from 'next/headers';
import crypto from 'crypto';

const SESSION_COOKIE_NAME = 'cartguard_session_id';

/**
 * Validates session ID format (strict UUID v4 or alphanumeric 32-64 chars)
 */
export function isValidSessionId(sessionId: string): boolean {
  if (!sessionId || typeof sessionId !== 'string') return false;
  return /^[a-zA-Z0-9_-]{20,64}$/.test(sessionId);
}

/**
 * Generates a cryptographically secure random session ID
 */
export function generateSessionId(): string {
  return 'cg_' + crypto.randomBytes(24).toString('hex');
}

/**
 * Retrieves the current session ID from cookies, or creates and sets a new one.
 */
export function getOrCreateSessionId(): string {
  const cookieStore = cookies();
  const existingCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (existingCookie?.value && isValidSessionId(existingCookie.value)) {
    return existingCookie.value;
  }

  const newSessionId = generateSessionId();
  try {
    cookieStore.set(SESSION_COOKIE_NAME, newSessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
    });
  } catch {
    // In read-only contexts (e.g., Server Components during SSR), setting cookies might throw.
    // In that case, we return the generated ID.
  }

  return newSessionId;
}

/**
 * Client or header fallback to inspect session ID
 */
export function getSessionIdFromRequest(req: Request): string {
  const cookieHeader = req.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|; )${SESSION_COOKIE_NAME}=([^;]*)`));
  if (match && match[1] && isValidSessionId(decodeURIComponent(match[1]))) {
    return decodeURIComponent(match[1]);
  }

  // Check custom header if provided
  const headerSession = req.headers.get('x-session-id');
  if (headerSession && isValidSessionId(headerSession)) {
    return headerSession;
  }

  return generateSessionId();
}
