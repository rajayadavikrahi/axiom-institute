import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt } from 'node:crypto';
import { q } from './db';
/** These passwords can be read back by staff, so they are encrypted rather than hashed. Without PASSWORD_KEY the stored values are useless. */
const key = () => { const k = process.env.PASSWORD_KEY; if (!k) throw new Error('PASSWORD_KEY is not set'); return createHash('sha256').update(k).digest(); };
export function lock(text: string) {
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv), body = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
}
export function unlock(stored: string) {
  if (!stored) return '';
  const b = Buffer.from(stored, 'base64'), d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8');
}
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789'; // no look-alikes such as 1 and l
export const randomPassword = (n = 8) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join('');
/** Gives every student without a password a random one. */
export async function fillPasswords() {
  const rows = await q<{ id: number }>("select id from students where password_enc = ''");
  if (rows.length) await q("update students s set password_enc = d.p from unnest($1::int[], $2::text[]) d(id, p) where s.id = d.id and s.password_enc = ''", [rows.map((r) => r.id), rows.map(() => lock(randomPassword()))]);
}
