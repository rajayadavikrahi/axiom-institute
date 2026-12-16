import 'server-only';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { cache } from 'react';
import { sha } from './auth';
import { q } from './db';
const COOKIE = 'axiom_student', DAYS = 7;
export type Student = { id: number; name: string; class: string; division: string; roll_no: string; photo: string; stream: string; dob: string; can_watch: boolean };
export async function startStudent(id: number) {
  const token = randomBytes(32).toString('hex');
  await q('delete from student_sessions where expires_at < now()');
  await q('insert into student_sessions values ($1, $2, now() + make_interval(days => $3))', [sha(token), id, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: DAYS * 86400 });
}
export async function endStudent() {
  const jar = await cookies(), t = jar.get(COOKIE)?.value;
  if (t) await q('delete from student_sessions where token_hash = $1', [sha(t)]);
  jar.delete(COOKIE);
}
export const getStudent = cache(async (): Promise<Student | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const [s] = await q<Student>("select s.id, s.name, s.class, s.division, s.roll_no, s.photo, s.stream, s.dob, s.can_watch from student_sessions x join students s on s.id = x.student_id where x.token_hash = $1 and x.expires_at > now() and s.status <> 'Left'", [sha(t)]);
  return s ?? null;
});
