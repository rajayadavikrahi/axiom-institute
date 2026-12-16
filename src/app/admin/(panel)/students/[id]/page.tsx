import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireSection } from '@/lib/auth';
import { home, canEdit } from '@/lib/roles';
import { fillPasswords, unlock } from '@/lib/vault';
import { NewPassword } from '@/components/admin/Logins';
import AttendanceChart from '@/components/AttendanceChart';
import { q } from '@/lib/db';
import { day, img, num, tally } from '@/lib/format';
import { Payments } from '@/components/admin/Daily';
export default async function Student({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireSection('students');
  const base = home(me.role);
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) notFound();
  const [[s], marks, [att], payments, days] = await Promise.all([
    q<any>('select * from students where id=$1', [id]),
    q<any>('select e.id exam, e.name, e.held_on, e.published, b.name subject, b.max_marks max, b.pass_marks pass, m.score, coalesce(m.absent,false) absent from exams e join exam_subjects b on b.exam_id=e.id left join marks m on m.subject_id=b.id and m.student_id=$1 where exists (select 1 from marks x join exam_subjects y on y.id=x.subject_id where y.exam_id=e.id and x.student_id=$1) order by e.held_on desc, b.position', [id]),
    q<any>("select count(*) filter (where status in ('P','L')) present, count(*) total from attendance where student_id=$1", [id]),
    q<any>('select * from payments where student_id=$1 order by paid_on desc, id desc', [id]),
    q<{ day: string; status: string }>('select day, status from attendance where student_id=$1 order by day', [id]),
  ]);
  if (!s) notFound();
  if (!s.password_enc) { await fillPasswords(); s.password_enc = (await q('select password_enc from students where id=$1', [id]))[0].password_enc; }
  const exams = [...new Set(marks.map((m) => m.exam))].map((e) => marks.filter((m) => m.exam === e));
  const facts = [['Date of birth', day(s.dob)], ['Medium', s.medium], ['Gender', s.gender], ['Parent or guardian', s.guardian], ['Phone', s.phone], ['Email', s.email], ['Address', s.address], ['Admitted', day(s.admitted_on)], ['Status', s.status], ['Attendance', att.total ? `${num(att.present / att.total * 100)}% (${att.present} of ${att.total} days)` : '']].filter(([, v]) => v);
  return (
    <>
      <header><p><Link href={`${base}/students`}>All students</Link></p><div className="who" style={{ marginTop: 14 }}>{s.photo && <img src={img(s.photo, 'c_fill,g_face,w_200,h_200')} alt="" />}<div><h1>{s.name}</h1><p>Class {s.class}{s.division && `, ${s.division}`}{s.stream && `, ${s.stream}`}, roll number {s.roll_no}</p></div></div></header>
      <div className="cols">
        <section className="panel"><h2>Details</h2><table className="tbl"><tbody>{facts.map(([k, v]) => <tr key={k}><th style={{ borderBottomWidth: 2, borderColor: 'var(--line)' }}>{k}</th><td>{v}</td></tr>)}<tr><th style={{ borderBottomWidth: 2, borderColor: 'var(--line)' }}>Login password</th><td><code className="pw">{unlock(s.password_enc)}</code>{canEdit(me.role, 'students') && <NewPassword id={id} name={s.name} />}</td></tr></tbody></table></section>
        <section className="panel"><h2>Results</h2>{exams.length ? <table className="tbl"><tbody>{exams.map((m) => { const t = tally(m); return <tr key={m[0].exam}><td>{canEdit(me.role, 'exams') ? <Link href={`${base}/exams/${m[0].exam}`}>{m[0].name}</Link> : m[0].name}<br /><small>{day(m[0].held_on)}{!m[0].published && ', draft'}</small></td><td className="n">{num(t.total)} / {num(t.max)}</td><td>{t.grade}</td></tr>; })}</tbody></table> : <p style={{ marginTop: 10 }}>No marks entered yet.</p>}</section>
      </div>
      {days.length > 0 && <section className="panel"><h2>Attendance by month</h2><AttendanceChart rows={days} /></section>}
      {canEdit(me.role, 'fees') && <Payments student={id} total={s.total_fee} rows={payments} />}
    </>
  );
}
