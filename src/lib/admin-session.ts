import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE_NAME = 'ollits_admin_session';
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 dias

function sha256(value: string) {
  return createHash('sha256').update(value, 'utf8').digest();
}

/** Comparação em tempo constante, sem vazar o tamanho da senha. */
export function passwordsMatch(candidate: string, expected: string) {
  if (!candidate || !expected) return false;
  return timingSafeEqual(sha256(candidate), sha256(expected));
}

function signingKey(secret: string) {
  return sha256(`ollits-admin-session:${secret}`);
}

function sign(payload: string, secret: string) {
  return createHmac('sha256', signingKey(secret)).update(payload).digest('base64url');
}

/** Token `expiraEm.assinatura`, assinado com o segredo do admin. */
export function createAdminSessionToken(secret: string, now = Date.now()) {
  const expiresAt = String(now + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiresAt}.${sign(expiresAt, secret)}`;
}

export function verifyAdminSessionToken(token: string | undefined, secret: string, now = Date.now()) {
  if (!token || !secret) return false;
  const [expiresAt, signature, ...rest] = token.split('.');
  if (!expiresAt || !signature || rest.length) return false;
  const expires = Number(expiresAt);
  if (!Number.isFinite(expires) || expires <= now) return false;
  const expected = sign(expiresAt, secret);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
