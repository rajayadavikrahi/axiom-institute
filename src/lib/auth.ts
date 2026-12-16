import 'server-only';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { q } from './db';
import { canView, home, type Role, type Section } from './roles';

const kdf = promisify(scrypt) as (p: string, s: Buffer, n: number) => Promise<Buffer>;
const COOKIE = 'axiom_session';
const DAYS = 14;
export type Admin = { id: number; name: string; email: string; role: Role };

export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
export const sameSecret = (a: string, b: string) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));

export async function hashPassword(p: string) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${(await kdf(p, salt, 64)).toString('hex')}`;
}
export async function checkPassword(p: string, stored: string) {
  const [salt, hash] = stored.split(':');
  const want = Buffer.from(hash, 'hex');
  return timingSafeEqual(await kdf(p, Buffer.from(salt, 'hex'), 64), want);
}
export async function startSession(adminId: number) {
  const token = randomBytes(32).toString('hex');
  await q('delete from sessions where expires_at < now()');
  await q('insert into sessions values ($1, $2, now() + make_interval(days => $3))', [sha(token), adminId, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400 });
}
export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q('delete from sessions where token_hash = $1', [sha(t)]);
  jar.delete(COOKIE);
}
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [a] = await q<Admin>('select a.id, a.name, a.email, a.role from sessions s join admins a on a.id = s.admin_id where s.token_hash = $1 and s.expires_at > now()', [sha(t)]);
  return a ?? null;
});
export async function requireAdmin() {
  const a = await getAdmin();
  if (!a) redirect('/admin/login');
  return a;
}
/** For pages: people whose role can't open a section go back to the first page. */
export async function requireSection(s: Section) {
  const a = await requireAdmin();
  if (!canView(a.role, s)) redirect(home(a.role));
  return a;
}
/** A fresh one-time link token. Only its hash is stored. */
export async function newInvite(adminId: number) {
  const token = randomBytes(32).toString('hex');
  await q('update admins set invite_hash = $2, invite_expires = now() + interval \'7 days\' where id = $1', [adminId, sha(token)]);
  return `/admin/invite?key=${token}`;
}
export async function clientIp() {
  const h = await headers();
  return h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0] ?? 'local';
}
