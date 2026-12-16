'use server';
import { allow, q } from '@/lib/db';
import { clientIp, sameSecret } from '@/lib/auth';
import { CLASSES } from '@/lib/format';
import { endStudent, getStudent, startStudent, type Student } from '@/lib/student';
import { getReport, type Report } from '@/lib/report';
import { youtubeId } from '@/lib/resources';
import { unlock } from '@/lib/vault';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export type LoginState = { error: string } | null;
/** Class, roll number, date of birth and password must all match the same student. */
async function findStudent(form: FormData): Promise<{ error: string } | { student: Student }> {
  const text = (k: string, n = 20) => String(form.get(k) ?? '').trim().slice(0, n);
  const cls = text('class'), roll = text('roll'), dob = text('dob'), division = text('division'), password = text('password', 60).toLowerCase();
  if (!CLASSES.includes(cls) || !roll || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || Number.isNaN(Date.parse(dob)) || !password) return { error: 'Fill in class, roll number, date of birth and password.' };
  // Limits guessing: per connection, and per student so switching networks does not help.
  if (!(await allow(`look:${await clientIp()}`, 40, 15)) || !(await allow(`look:${cls}:${roll.toLowerCase()}`, 12, 15))) return { error: 'Too many tries. Wait 15 minutes, then try again.' };
  const found = await q<Student & { password_enc: string }>("select id, name, class, division, roll_no, photo, stream, dob, can_watch, password_enc from students where class = $1 and lower(roll_no) = lower($2) and dob = $3::date and status <> 'Left' and ($4 = '' or lower(division) = lower($4))", [cls, roll, dob, division]);
  const right = found.filter((s) => s.password_enc && sameSecret(unlock(s.password_enc), password));
  if (right.length !== 1) return { error: 'Those details don’t match. Check each one, or ask the institute for your password.' };
  const { password_enc, ...student } = right[0];
  return { student };
}
export async function studentLogin(_: LoginState, form: FormData): Promise<LoginState> {
  const r = await findStudent(form);
  if ('error' in r) return r;
  await startStudent(r.student.id);
  redirect('/student');
}
/** Shows a result card without logging in, so a shared computer stays clean. */
export async function seeResult(_: { error: string } | { report: Report } | null, form: FormData): Promise<{ error: string } | { report: Report }> {
  const r = await findStudent(form);
  return 'error' in r ? r : { report: await getReport(r.student) };
}
export async function studentLogout() { await endStudent(); redirect('/student'); }
export async function setDone(id: number, done: boolean): Promise<{ error?: string }> {
  const me = await getStudent();
  if (!me) return { error: 'You were logged out. Log in again.' };
  const [m] = await q("select id from materials where id = $1 and class = $2 and kind = 'Homework' and visible", [Number.isSafeInteger(id) ? id : 0, me.class]);
  if (!m) return { error: 'This homework was removed. Refresh the page.' };
  if (done) await q('insert into completions (student_id, material_id) values ($1, $2) on conflict do nothing', [me.id, id]);
  else await q('delete from completions where student_id = $1 and material_id = $2', [me.id, id]);
  revalidatePath('/student');
  return {};
}

/** Hands over a video only when a student who may watch it presses play. The page itself never contains the link. */
export async function watch(from: 'live' | 'post', id: number): Promise<{ video: string } | { error: string }> {
  const me = await getStudent();
  if (!me) return { error: 'You were logged out. Log in again.' };
  if (!me.can_watch) return { error: 'Your video access is off. Ask the institute to turn it on.' };
  if (!(await allow(`watch:${me.id}`, 60, 15))) return { error: 'Too many tries. Wait 15 minutes, then try again.' };
  const n = Number.isSafeInteger(id) && id > 0 && id <= 2147483647 ? id : 0;
  const [m] = from === 'live' ? await q("select link from live_classes where id = $1 and class = $2 and visible and state <> 'Coming up'", [n, me.class])
    : await q("select link from materials where id = $1 and class = $2 and visible and kind = 'Lecture'", [n, me.class]);
  const video = youtubeId(m?.link ?? '');
  return video ? { video } : { error: 'This video was removed. Refresh the page.' };
}

export async function enquire(_: { ok?: boolean; error?: string } | null, form: FormData) {
  const g = (k: string, n: number) => String(form.get(k) ?? '').trim().slice(0, n);
  if (g('website', 10)) return { ok: true }; // filled only by bots
  const name = g('name', 80), phone = g('phone', 20), cls = g('class', 10);
  if (!name) return { error: 'Enter your name.' };
  if (!/^\+?[\d\s-]{10,16}$/.test(phone)) return { error: 'Enter a phone number with at least 10 digits.' };
  if (!(await allow(`enq:${await clientIp()}`, 5, 60))) return { error: 'You’ve sent several enquiries already. Try again in an hour.' };
  await q('insert into enquiries (name, phone, class, message) values ($1,$2,$3,$4)', [name, phone, CLASSES.includes(cls) || cls === 'MHT-CET' ? cls : '', g('message', 1000)]);
  return { ok: true };
}
