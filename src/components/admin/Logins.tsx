'use client';
import { useState } from 'react';
import Link from 'next/link';
import { newStudentPassword, showPassword } from '@/app/admin/actions';
import { day } from '@/lib/format';
import { Confirm, useSave } from './ui';
type Row = { id: number; name: string; class: string; division: string; roll_no: string; dob: string; password: string };
export function NewPassword({ id, name }: { id: number; name: string }) {
  const s = useSave(), [open, setOpen] = useState(false);
  return <><button className="link" onClick={() => { s.clear(); setOpen(true); }}>New password</button><Confirm open={open} onClose={() => setOpen(false)} busy={s.busy} error={s.error} action="Make new password" text={`${name}’s current password will stop working and they’ll be logged out. You’ll need to give them the new one.`} onYes={() => s.save(() => newStudentPassword(id), () => setOpen(false))} />{s.toast}</>;
}
export default function Logins({ rows, edit }: { rows: Row[]; edit: boolean }) {
  const classes = [...new Set(rows.map((r) => r.class))], [cls, setCls] = useState(''), [find, setFind] = useState('');
  const shown = rows.filter((r) => (!cls || r.class === cls) && (!find || `${r.name} ${r.roll_no}`.toLowerCase().includes(find.toLowerCase())));
  if (!rows.length) return <div className="panel empty"><h2>No students yet</h2><p>Each student gets a random password when you add them.</p></div>;
  return (
    <>
      <div className="bar noprint"><input className="grow" type="search" aria-label="Search students" placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} /><select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">All classes</option>{classes.map((c) => <option key={c} value={c}>Class {c}</option>)}</select><button className="btn plain" onClick={() => print()}>Print list</button></div>
      <div className="panel flush"><table className="tbl"><thead><tr><th>Student</th><th>Class</th><th>Roll</th><th>Date of birth</th><th>Password</th>{edit && <th className="noprint"><span className="sr">Actions</span></th>}</tr></thead><tbody>{shown.map((r) => <tr key={r.id}><td>{r.name}</td><td>{r.class}{r.division && `, ${r.division}`}</td><td>{r.roll_no}</td><td>{day(r.dob)}</td><td><code className="pw">{r.password}</code></td>{edit && <td className="act noprint"><NewPassword id={r.id} name={r.name} /></td>}</tr>)}</tbody></table></div>
      {!shown.length && <p>No student matches. Try a different search or class.</p>}
    </>
  );
}
/** Sits above the teacher profiles, for super admins only. */
export function TeacherLogins({ rows }: { rows: { id: number; name: string; email: string; kept: boolean }[] }) {
  const s = useSave(), [seen, setSeen] = useState<Record<number, string>>({});
  const toggle = (id: number) => seen[id] ? setSeen(({ [id]: _, ...rest }) => rest) : s.save(async () => { const r = await showPassword(id); if (r.ok) setSeen((o) => ({ ...o, [id]: r.password })); return r; });
  return (
    <section style={{ marginBottom: 34 }}><h2>Teacher logins</h2><p style={{ margin: '6px 0 16px' }}>Teachers log in at <a href="/teacher">/teacher</a>. Change a login or password in <Link href="/admin/team">Team and roles</Link>.</p>
      {s.error}
      {rows.length ? <div className="panel flush"><table className="tbl"><thead><tr><th>Teacher</th><th>Login</th><th>Password</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.name}</td><td><code className="pw">{r.email}</code></td><td>{!r.kept ? 'Not saved. Set one in Team and roles.' : seen[r.id] ? <code className="pw">{seen[r.id]}</code> : 'Hidden'}</td><td className="act">{r.kept && <button className="link" disabled={s.busy} onClick={() => toggle(r.id)}>{seen[r.id] ? 'Hide password' : 'Show password'}</button>}</td></tr>)}</tbody></table></div> : <p>No teacher logins yet.</p>}
      {s.toast}<h2 style={{ marginTop: 30 }}>Website profiles</h2></section>
  );
}
