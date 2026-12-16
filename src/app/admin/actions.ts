'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { allow, q, tx } from '@/lib/db';
import { canEdit, home, keepsPassword, ROLE_NAMES, type Role, type Section } from '@/lib/roles';
import { type Admin, checkPassword, clientIp, endSession, getAdmin, hashPassword, newInvite, requireAdmin, sha, sameSecret, startSession } from '@/lib/auth';
import { deleteFile, deleteImage, FILE_ID, FILE_TYPES, fileTicket, IMAGE_ID, uploadTicket } from '@/lib/cloudinary';
import { fillPasswords, lock, randomPassword, unlock } from '@/lib/vault';
import { fillTeacherLogins } from '@/lib/teacher-logins';
import { DEFAULTS } from '@/lib/settings';
import { CLASSES, today } from '@/lib/format';
import { videoProblem } from '@/lib/youtube';
import { isResource, RESOURCES, sectionOf, youtubeId, type Field, type Resource } from '@/lib/resources';

export type Result = { ok: true; message: string; id?: number } | { ok: false; error: string };
const fail = (error: string): Result => ({ ok: false, error });
class UserError extends Error {}
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (s: string) => DATE.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
const int = (v: unknown) => { const n = Number(v); if (!Number.isSafeInteger(n) || n < 1) throw new UserError('That record no longer exists. Refresh the page.'); return n; };

/** Runs an action and turns known problems into a message the form can show. */
async function run(section: Section | null, fn: (me: Admin) => Promise<Result & { log?: string }>): Promise<Result> {
  try {
    const me = section ? await requireAdmin() : null;
    if (me && !canEdit(me.role, section!)) return fail(`Your role (${ROLE_NAMES[me.role]}) can’t change this. Ask a super admin for access.`);
    const { log, ...r } = await fn(me!);
    if (r.ok && me) await q('insert into activity (admin_id, who, what) values ($1,$2,$3)', [me.id, me.name, (log ? `${r.message}: ${log}` : r.message).slice(0, 200)]).catch(console.error);
    revalidatePath('/', 'layout');
    return r as Result;
  }
  catch (e: any) {
    if (e?.digest) throw e; // redirects
    if (e instanceof UserError) return fail(e.message);
    if (e?.code === '23505') return fail(e.constraint === 'students_roll' ? 'Another student in this class and division already has that roll number.' : 'That already exists.');
    if (e?.code === '23503') return fail('That record was deleted. Refresh the page.');
    if (e?.code === '22003') return fail('That number is too large.');
    console.error(e);
    return fail(e?.message?.startsWith('Cloudinary') || e?.message?.startsWith('Only') ? e.message : 'Could not save. Check your connection and try again.');
  }
}

function clean(f: Field, raw: unknown): unknown {
  const v = typeof raw === 'string' ? raw.trim() : raw === true ? 'true' : '';
  if (f.type === 'checkbox') return v === 'true' || v === 'on';
  if (f.required && !v) throw new UserError(`${f.label} is required.`);
  if (f.type === 'number') { const n = Number(v || 0); if (!Number.isFinite(n) || n < 0) throw new UserError(`${f.label} must be zero or more.`); return f.name === 'position' ? Math.round(n) : n; }
  if (f.type === 'date') { if (v && !isDate(v)) throw new UserError(`${f.label} is not a valid date.`); return v || null; }
  if (!v) return '';
  if (v.length > (f.max ?? (f.type === 'textarea' ? 4000 : 200)) && f.type !== 'url') throw new UserError(`${f.label} is too long.`);
  if (f.type === 'select' && !f.options!.some((o) => o.value === v)) throw new UserError(`Choose a ${f.label.toLowerCase()} from the list.`);
  if (f.type === 'url' && (!/^https?:\/\/\S+$/i.test(v) || v.length > 1000)) throw new UserError(`${f.label} must start with https://`);
  if (f.type === 'time' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) throw new UserError(`${f.label} is not a valid time.`);
  if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) throw new UserError('Enter a valid email address.');
  if (f.type === 'image' && !IMAGE_ID.test(v)) throw new UserError('Upload the image again.');
  if (f.type === 'file' && !FILE_ID.test(v)) throw new UserError('Upload the file again.');
  return v;
}

export async function saveRecord(key: string, id: number | null, values: Record<string, unknown>): Promise<Result> {
  if (!isResource(key)) return fail('Unknown section.');
  return run(sectionOf(key), async () => {
    const res: Resource = RESOURCES[key];
    const row = res.fields.map((f) => [f.name, clean(f, values[f.name])] as const);
    const problem = res.check?.(Object.fromEntries(row));
    if (problem) return fail(problem);
    if (key === 'live' && values.link) { const bad = await videoProblem(youtubeId(String(values.link))!); if (bad) return fail(bad); }
    const log = String(values.name || values.title || values.subject || '');
    const names = row.map(([n]) => n), params = row.map(([, v]) => v);
    if (id === null) {
      const [r] = await q(`insert into ${res.table} (${names.join(',')}) values (${names.map((_, i) => `$${i + 1}`).join(',')}) returning id`, params);
      if (key === 'students') await fillPasswords();
      if (key === 'teachers') await fillTeacherLogins();
      return { ok: true, message: `Added ${res.one}`, id: r.id, log };
    }
    const image = res.fields.find((f) => f.type === 'image')?.name;
    const [old] = await q(`select * from ${res.table} where id = $1`, [int(id)]);
    if (!old) return fail('That record no longer exists. Refresh the page.');
    await q(`update ${res.table} set ${names.map((n, i) => `${n} = $${i + 1}`).join(',')} where id = $${names.length + 1}`, [...params, id]);
    if (image && old[image] && old[image] !== params[names.indexOf(image)]) await deleteImage(old[image]).catch(console.error);
    if (old.file && old.file !== params[names.indexOf('file')]) await deleteFile(old.file).catch(console.error);
    return { ok: true, message: `Edited ${res.one}`, log };
  });
}

export async function deleteRecord(key: string, id: number): Promise<Result> {
  if (!isResource(key)) return fail('Unknown section.');
  return run(sectionOf(key), async () => {
    const res: Resource = RESOURCES[key];
    const image = res.fields.find((f) => f.type === 'image')?.name;
    const [old] = await q(`delete from ${res.table} where id = $1 returning *`, [int(id)]);
    if (image && old) await deleteImage(old[image]).catch(console.error);
    if (old?.file) await deleteFile(old.file).catch(console.error);
    return { ok: true, message: `Deleted ${res.one}`, log: String(old?.name || old?.title || old?.subject || '') };
  });
}

export async function getUploadTicket() { await requireAdmin(); return uploadTicket(); }
export async function getFileTicket(ext: string) {
  await requireAdmin();
  return FILE_TYPES.includes(ext) ? fileTicket(ext) : null;
}
export async function discardFile(id: string): Promise<void> {
  await requireAdmin();
  if (FILE_ID.test(id) && !(await q('select 1 from materials where file = $1', [id])).length) await deleteFile(id).catch(console.error);
}
/** Removes an image that was uploaded in a form but never saved. */
export async function discardImage(id: string): Promise<void> {
  await requireAdmin();
  if (!IMAGE_ID.test(id)) return;
  const used = await q('select 1 from students where photo=$1 union all select 1 from teachers where photo=$1 union all select 1 from toppers where photo=$1 union all select 1 from gallery where image=$1', [id]);
  if (!used.length) await deleteImage(id).catch(console.error);
}

export async function importStudents(rows: Record<string, string>[]): Promise<Result> {
  return run('students', async () => { if (!Array.isArray(rows) || !rows.length) return fail('The file has no students in it.');
    if (rows.length > 1000) return fail('Import up to 1,000 students at a time.');
    const fields = (RESOURCES.students.fields as Field[]).filter((f) => f.type !== 'image');
    await tx(async (query) => {
      for (const [i, r] of rows.entries()) {
        try {
          const row = fields.map((f) => clean(f, r[f.name] || f.initial || ''));
          await query(`insert into students (${fields.map((f) => f.name).join(',')}) values (${fields.map((_, n) => `$${n + 1}`).join(',')})`, row);
        } catch (e: any) {
          if (e instanceof UserError) throw new UserError(`Row ${i + 2}: ${e.message} Nothing was imported.`);
          if (e?.code === '23505') throw new UserError(`Row ${i + 2}: roll number ${r.roll_no} is already used in class ${r.class}. Nothing was imported.`);
          throw e;
        }
      }
    });
    await fillPasswords();
    return { ok: true, message: `Imported ${rows.length} students` };
  });
}

type SubjectInput = { id?: number; name: string; max_marks: number; pass_marks: number };
export async function saveExam(id: number | null, v: { name: string; class: string; held_on: string; subjects: SubjectInput[] }): Promise<Result> {
  return run('exams', async () => { const name = String(v.name ?? '').trim();
    if (!name || name.length > 120) return fail('Give the exam a name.');
    if (!CLASSES.includes(v.class)) return fail('Choose a class.');
    if (!isDate(String(v.held_on))) return fail('Choose the exam date.');
    const subs = v.subjects.map((s) => ({ ...s, name: String(s.name).trim(), max_marks: Number(s.max_marks), pass_marks: Number(s.pass_marks) })).filter((s) => s.name);
    if (!subs.length) return fail('Add at least one subject.');
    if (new Set(subs.map((s) => s.name.toLowerCase())).size !== subs.length) return fail('Each subject can appear only once.');
    for (const s of subs) if (!(s.max_marks > 0 && s.max_marks <= 1000) || !(s.pass_marks >= 0 && s.pass_marks <= s.max_marks)) return fail(`Check the marks for ${s.name}: the pass mark can’t be more than the maximum.`);
    return tx(async (query) => {
      let exam = id;
      if (exam === null) exam = (await query('insert into exams (name, class, held_on) values ($1,$2,$3) returning id', [name, v.class, v.held_on]))[0].id as number;
      else {
        const [old] = await query('select class from exams where id = $1 for update', [int(exam)]);
        if (!old) throw new UserError('That exam was deleted.');
        if (old.class !== v.class && (await query('select 1 from marks m join exam_subjects s on s.id = m.subject_id where s.exam_id = $1 limit 1', [exam])).length) throw new UserError('This exam already has marks, so its class can’t change.');
        await query('update exams set name=$1, class=$2, held_on=$3 where id=$4', [name, v.class, v.held_on, exam]);
        await query('delete from exam_subjects where exam_id = $1 and not (id = any($2::int[]))', [exam, subs.flatMap((s) => (s.id ? [int(s.id)] : []))]);
      }
      for (const [i, s] of subs.entries()) {
        if (s.id) {
          const [over] = await query('select 1 from marks where subject_id = $1 and score > $2 limit 1', [int(s.id), s.max_marks]);
          if (over) throw new UserError(`Some ${s.name} marks are higher than ${s.max_marks}. Correct those first.`);
          await query('update exam_subjects set name=$1, max_marks=$2, pass_marks=$3, position=$4 where id=$5 and exam_id=$6', [s.name, s.max_marks, s.pass_marks, i, s.id, exam]);
        } else await query('insert into exam_subjects (exam_id, name, max_marks, pass_marks, position) values ($1,$2,$3,$4,$5)', [exam, s.name, s.max_marks, s.pass_marks, i]);
      }
      return { ok: true as const, message: id === null ? 'Created exam' : 'Saved changes', id: exam!, log: `${name}, Class ${v.class}` };
    });
  });
}
export async function deleteExam(id: number): Promise<Result> {
  return run('exams', async () => { await q('delete from exams where id = $1', [int(id)]); return { ok: true, message: 'Deleted exam' }; });
}
export async function publishExam(id: number, on: boolean): Promise<Result> {
  return run('exams', async () => { if (on && !(await q('select 1 from marks m join exam_subjects s on s.id = m.subject_id where s.exam_id = $1 limit 1', [int(id)])).length) return fail('Enter and save some marks before you publish.');
    await q('update exams set published = $2, published_at = case when $2 then now() else null end where id = $1', [int(id), on === true]);
    return { ok: true, message: on ? 'Published result' : 'Unpublished result' };
  });
}
/** cells: "AB" for absent, "" to clear, or a number. */
export async function saveMarks(examId: number, cells: { student: number; subject: number; value: string }[]): Promise<Result> {
  return run('exams', async () => { const subs = new Map((await q('select id, name, max_marks from exam_subjects where exam_id = $1', [int(examId)])).map((s) => [s.id, s]));
    const students = new Set((await q('select s.id from students s join exams e on e.class = s.class where e.id = $1', [examId])).map((s) => s.id));
    const out: { s: number; t: number; v: number | null; a: boolean }[] = [], gone: { s: number; t: number }[] = [];
    for (const c of cells) {
      const sub = subs.get(c.subject);
      if (!sub || !students.has(c.student)) return fail('The exam or a student changed. Refresh the page.');
      const v = String(c.value).trim().toUpperCase();
      if (!v) { gone.push({ s: c.subject, t: c.student }); continue; }
      const n = Number(v);
      if (v !== 'AB' && !(/^\d+(\.\d{1,2})?$/.test(v) && n <= sub.max_marks)) return fail(`${sub.name} marks must be between 0 and ${sub.max_marks}, or AB for absent.`);
      out.push({ s: c.subject, t: c.student, v: v === 'AB' ? null : n, a: v === 'AB' });
    }
    await tx(async (query) => {
      if (gone.length) await query('delete from marks m using unnest($1::int[], $2::int[]) d(s, t) where m.subject_id = d.s and m.student_id = d.t', [gone.map((x) => x.s), gone.map((x) => x.t)]);
      if (out.length) await query('insert into marks (subject_id, student_id, score, absent) select * from unnest($1::int[], $2::int[], $3::numeric[], $4::boolean[]) on conflict (subject_id, student_id) do update set score = excluded.score, absent = excluded.absent', [out.map((x) => x.s), out.map((x) => x.t), out.map((x) => x.v), out.map((x) => x.a)]);
    });
    return { ok: true, message: 'Saved marks' };
  });
}

export async function saveAttendance(day: string, marks: Record<string, string>): Promise<Result> {
  return run('attendance', async () => { if (!isDate(day)) return fail('Choose a date.');
    if (day > today()) return fail('You can’t mark attendance for a future date.');
    const e = Object.entries(marks).filter(([, s]) => ['P', 'A', 'L'].includes(s));
    if (!e.length) return fail('Mark at least one student first.');
    await q('insert into attendance (student_id, day, status) select s, $1::date, v from unnest($2::int[], $3::text[]) t(s, v) on conflict (student_id, day) do update set status = excluded.status', [day, e.map(([s]) => int(s)), e.map(([, v]) => v)]);
    return { ok: true, message: 'Saved attendance' };
  });
}

export async function addPayment(v: { student: number; amount: string; paid_on: string; method: string; note: string }): Promise<Result> {
  return run('fees', async () => { const amount = Number(v.amount);
    if (!(amount > 0)) return fail('Enter an amount above zero.');
    if (!isDate(v.paid_on)) return fail('Choose the payment date.');
    if (!['Cash', 'UPI', 'Bank transfer', 'Cheque'].includes(v.method)) return fail('Choose how it was paid.');
    await q('insert into payments (student_id, amount, paid_on, method, note) values ($1,$2,$3,$4,$5)', [int(v.student), amount, v.paid_on, v.method, String(v.note).slice(0, 200)]);
    return { ok: true, message: 'Recorded payment' };
  });
}
export async function deletePayment(id: number): Promise<Result> {
  return run('fees', async () => { await q('delete from payments where id = $1', [int(id)]); return { ok: true, message: 'Deleted payment' }; });
}
export async function setEnquiry(id: number, status: 'New' | 'Contacted' | 'Admitted' | 'Closed'): Promise<Result> {
  return run('enquiries', async () => { if (!['New', 'Contacted', 'Admitted', 'Closed'].includes(status)) return fail('Choose a status.');
    await q('update enquiries set status = $2 where id = $1', [int(id), status]); return { ok: true, message: 'Saved status' };
  });
}
export async function deleteEnquiry(id: number): Promise<Result> {
  return run('enquiries', async () => { await q('delete from enquiries where id = $1', [int(id)]); return { ok: true, message: 'Deleted enquiry' }; });
}
export async function saveSettings(v: Record<string, string>): Promise<Result> {
  return run('settings', async () => { for (const k of ['instagram', 'youtube']) if (v[k]?.trim() && !/^https?:\/\/\S+$/.test(v[k].trim())) return fail(`The ${k} link must start with https://`);
    for (const k of Object.keys(DEFAULTS)) if (typeof v[k] === 'string') await q('insert into settings values ($1,$2) on conflict (key) do update set value = excluded.value', [k, v[k].trim().slice(0, 500)]);
    return { ok: true, message: 'Saved settings' };
  });
}

/** Moves a live class along: start it, or end it so it becomes a recording. The link can be added on the way in. */
export async function setLive(id: number, state: 'Live now' | 'Recording', link?: string): Promise<Result> {
  return run('live', async () => {
    if (state !== 'Live now' && state !== 'Recording') return fail('Choose a status.');
    const [old] = await q('select title, link from live_classes where id = $1', [int(id)]);
    if (!old) return fail('That class was deleted. Refresh the page.');
    const url = String(link ?? old.link).trim(), video = youtubeId(url);
    if (!video || !/^https?:\/\/\S+$/i.test(url) || url.length > 1000) return fail('Paste the YouTube link of your live stream.');
    const bad = state === 'Live now' ? await videoProblem(video) : undefined;
    if (bad) return fail(bad);
    await q('update live_classes set state = $2, link = $3, visible = true where id = $1', [id, state, url]);
    return { ok: true, message: state === 'Live now' ? 'Class is live for students' : 'Class ended. It’s now a recording', log: old.title };
  });
}
/** Turns live classes and recordings on or off for these students. */
export async function setWatchers(ids: number[], on: boolean): Promise<Result> {
  return run('live', async () => {
    if (!Array.isArray(ids) || !ids.length || ids.length > 5000) return fail('Choose at least one student.');
    const rows = await q('update students set can_watch = $2 where id = any($1::int[]) returning name', [ids.map(int), on === true]);
    return { ok: true, message: on ? 'Turned video access on' : 'Turned video access off', log: rows.length === 1 ? rows[0].name : `${rows.length} students` };
  });
}

/* ---------- accounts ---------- */
function account(v: Record<string, string>) {
  const name = String(v.name ?? '').trim().slice(0, 80), email = String(v.email ?? '').trim().toLowerCase(), password = String(v.password ?? '');
  if (!name) throw new UserError('Enter a name.');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new UserError('Enter a valid email address.');
  checkNew(password);
  return { name, email, password };
}
function checkNew(p: string) { if (p.length < 10) throw new UserError('Use a password with at least 10 characters.'); if (p.length > 200) throw new UserError('That password is too long.'); }

export async function login(_: Result | null, form: FormData): Promise<Result> {
  const email = String(form.get('email') ?? '').trim().toLowerCase(), password = String(form.get('password') ?? '').slice(0, 200);
  const ip = await clientIp();
  if (!(await allow(`login:${ip}`, 10, 15)) || !(await allow(`login:${email.slice(0, 120)}`, 10, 15))) return fail('Too many tries. Wait 15 minutes, then try again.');
  const [a] = await q('select id, password, role from admins where email = $1', [email]);
  // Hash even when the account does not exist, so timing does not reveal which emails are real.
  const good = await checkPassword(password, a?.password || `${'0'.repeat(32)}:${'0'.repeat(128)}`);
  if (!a || !good) return fail('Those login details don’t match.');
  await startSession(a.id);
  redirect(home(a.role));
}
export async function setup(_: Result | null, form: FormData): Promise<Result> {
  if (!(await allow(`setup:${await clientIp()}`, 10, 15))) return fail('Too many tries. Wait 15 minutes, then try again.');
  const key = process.env.SETUP_KEY;
  if (!key || !sameSecret(String(form.get('key') ?? ''), key)) return fail('This setup link is not valid.');
  let id: number | undefined;
  const r = await run(null, async () => {
    const a = account(Object.fromEntries(form) as Record<string, string>);
    const hash = await hashPassword(a.password);
    id = await tx(async (query) => {
      await query('lock table admins in exclusive mode');
      if ((await query("select 1 from settings where key = 'setup_used'")).length) throw new UserError('This link was already used. Log in instead.');
      await query("insert into settings values ('setup_used', '1')");
      return (await query("insert into admins (name, email, password, role) values ($1,$2,$3,'owner') returning id", [a.name, a.email, hash]))[0].id;
    });
    return { ok: true, message: '' };
  });
  if (!r.ok) return r;
  await startSession(id!);
  redirect('/admin');
}
export async function logout() { const me = await getAdmin(); await endSession(); redirect(me?.role === 'teacher' ? '/teacher/login' : '/admin/login'); }
const ROLES = Object.keys(ROLE_NAMES);
export type Invite = { ok: true; message: string; link: string } | { ok: false; error: string };
export type Person = { name: string; email: string; role: string; phone: string; subjects: string; classes: string; password: string };
/** Adds someone, or edits them. Teachers and staff get the password set here; admins and super admins get a one-time link and choose their own. */
export async function savePerson(id: number | null, v: Person): Promise<Invite> {
  let link = '';
  const r = await run('team', async (me) => {
    const t = (k: keyof Person, n = 120) => String(v[k] ?? '').trim().slice(0, n);
    const name = t('name', 80), email = t('email').toLowerCase(), extra = [t('phone', 30), t('subjects'), t('classes')], password = t('password', 200);
    if (!name) return fail('Enter a name.');
    const [old] = id === null ? [] : await q('select email, role from admins where id = $1', [int(id)]);
    if (id !== null && !old) return fail('That person was removed.');
    const role = old ? old.role : v.role;
    if (!ROLES.includes(role)) return fail('Choose a role.');
    const isEmail = /^\S+@\S+\.\S+$/.test(email);
    if (!isEmail && !keepsPassword(role)) return fail('Enter a valid email address.');
    if (!isEmail && !/^[a-z0-9][a-z0-9._-]{2,39}$/.test(email)) return fail('Enter an email address, or a login ID of at least 3 letters or numbers without spaces.');
    if (id === me.id && email !== old.email) return fail('Ask another super admin to change your email.');
    if ((await q('select 1 from admins where email = $1 and id is distinct from $2', [email, id])).length) return fail('Someone on the team already uses that login.');
    const sets = keepsPassword(role);
    if (sets && (id === null || password)) checkNew(password);
    if (id === null) {
      const [a] = await q('insert into admins (name, email, role, phone, subjects, classes, password, password_enc) values ($1,$2,$3,$4,$5,$6,$7,$8) returning id', [name, email, role, ...extra, sets ? await hashPassword(password) : '', sets ? lock(password) : '']);
      if (!sets) link = await newInvite(a.id);
      return { ok: true, message: sets ? 'Added to team' : 'Invited', log: `${name} as ${ROLE_NAMES[role as Role]}` };
    }
    await q('update admins set name=$2, email=$3, phone=$4, subjects=$5, classes=$6 where id=$1', [id, name, email, ...extra]);
    if (sets && password) {
      await q('update admins set password=$2, password_enc=$3, invite_hash=null, invite_expires=null where id=$1', [id, await hashPassword(password), lock(password)]);
      await q('delete from sessions where admin_id = $1', [id]);
    }
    return { ok: true, message: sets && password ? 'Saved details and new password' : 'Saved details', log: name };
  });
  return r.ok ? { ...r, link } : r;
}
/** Reads back a teacher or staff password. Every look is written to the activity log. */
export async function showPassword(id: number): Promise<{ ok: true; message: string; password: string } | { ok: false; error: string }> {
  let password = '';
  const r = await run('team', async () => {
    const [a] = await q('select name, role, password_enc from admins where id = $1', [int(id)]);
    if (!a || !keepsPassword(a.role)) return fail('Admins and super admins choose their own password, so it can’t be shown.');
    if (!a.password_enc) return fail('No password is saved for this person. Use Edit to set one.');
    password = unlock(a.password_enc);
    return { ok: true, message: 'Looked up password', log: a.name };
  });
  return r.ok ? { ...r, password } : r;
}
export async function newStudentPassword(id: number): Promise<Result> {
  return run('students', async () => {
    const [s] = await q('update students set password_enc = $2 where id = $1 returning name', [int(id), lock(randomPassword())]);
    if (!s) return fail('That student was removed. Refresh the page.');
    await q('delete from student_sessions where student_id = $1', [id]);
    return { ok: true, message: 'Made a new password', log: s.name };
  });
}
/** A new link for someone who lost theirs, or who forgot their password. */
export async function resendInvite(id: number): Promise<Invite> {
  let link = '';
  const r = await run('team', async () => {
    const [a] = await q('select name from admins where id = $1', [int(id)]);
    if (!a) return fail('That person was removed.');
    link = await newInvite(id);
    return { ok: true, message: 'Made a new login link', log: a.name };
  });
  return r.ok ? { ...r, link } : r;
}
export async function setRole(id: number, role: string): Promise<Result> {
  return run('team', async (me) => {
    if (me.id === id) return fail('You can’t change your own role. Ask another super admin.');
    if (!ROLES.includes(role)) return fail('Choose a role.');
    const [a] = await q('update admins set role = $2, password_enc = case when $3 then password_enc else \'\' end where id = $1 returning name', [int(id), role, keepsPassword(role)]);
    if (!a) return fail('That person was removed.');
    return { ok: true, message: 'Changed role', log: `${a.name} to ${ROLE_NAMES[role as Role]}` };
  });
}
export async function removeAdmin(id: number): Promise<Result> {
  return run('team', async (me) => {
    if (me.id === id) return fail('You can’t remove your own account.');
    const [a] = await q('delete from admins where id = $1 returning name', [int(id)]);
    return { ok: true, message: 'Removed from team', log: a?.name ?? '' };
  });
}
export async function acceptInvite(_: Result | null, form: FormData): Promise<Result> {
  if (!(await allow(`invite:${await clientIp()}`, 20, 15))) return fail('Too many tries. Wait 15 minutes, then try again.');
  let id: number | undefined, to = '/admin';
  const r = await run(null, async () => {
    const password = String(form.get('password') ?? '');
    checkNew(password);
    const [a] = await q('update admins set password = $2, invite_hash = null, invite_expires = null where invite_hash = $1 and invite_expires > now() returning id, role', [sha(String(form.get('key') ?? '')), await hashPassword(password)]);
    if (!a) return fail('This link has expired or was already used. Ask a super admin for a new one.');
    await q('delete from sessions where admin_id = $1', [a.id]);
    id = a.id; to = home(a.role);
    return { ok: true, message: '' };
  });
  if (!r.ok) return r;
  await startSession(id!);
  redirect(to);
}
export async function changePassword(v: Record<string, string>): Promise<Result> {
  return run(null, async () => {
    const me = await requireAdmin();
    if (!(await allow(`pw:${me.id}`, 10, 15))) return fail('Too many tries. Wait 15 minutes, then try again.');
    const [a] = await q('select password from admins where id = $1', [me.id]);
    if (!(await checkPassword(String(v.current ?? ''), a.password))) return fail('Your current password is not right.');
    checkNew(String(v.password ?? ''));
    await q('update admins set password = $2, password_enc = $3 where id = $1', [me.id, await hashPassword(v.password), keepsPassword(me.role) ? lock(v.password) : '']);
    await q('delete from sessions where admin_id = $1', [me.id]);
    await startSession(me.id);
    return { ok: true, message: 'Changed password. Other devices were logged out.' };
  });
}
