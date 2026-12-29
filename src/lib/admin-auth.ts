import { cookies } from 'next/headers';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/admin-session';

/** Senha do painel definida na Vercel. Sem ela, o login por senha fica bloqueado. */
export function adminPassword() {
  return process.env.ADMIN_PASSWORD || '';
}

/** Segredo que assina o cookie: ADMIN_SESSION_SECRET ou, na falta dele, a própria senha. */
export function adminSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || adminPassword();
}

export function isAdminPasswordConfigured() {
  return Boolean(adminPassword());
}

/**
 * Admin = sessão por senha (cookie assinado) OU, se um dia configurado,
 * login Google com o e-mail de ADMIN_EMAIL.
 */
export async function isAdminRequest() {
  const secret = adminSessionSecret();
  if (secret) {
    const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
    if (verifyAdminSessionToken(token, secret)) return true;
  }
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (adminEmail && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    const session = await getServerSession(authOptions);
    if (session?.user?.email?.toLowerCase() === adminEmail) return true;
  }
  return false;
}
