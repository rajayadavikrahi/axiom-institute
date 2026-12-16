import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { home, canEdit, ROLE_NAMES } from '@/lib/roles';
import { q } from '@/lib/db';
import { day, rupees, today } from '@/lib/format';
export default async function Dashboard() {
  const me = await requireAdmin();
  const base = home(me.role);
  const may = (s: Parameters<typeof canEdit>[1]) => canEdit(me.role, s);
  const [[c], enquiries, exams] = await Promise.all([
    q(`select (select count(*) from students where status='Active') students, (select count(*) from attendance where day=$1::date and status in ('P','L')) present, (select count(*) from attendance where day=$1::date) marked,
       (select count(*) from enquiries where status='New') fresh, (select count(*) from materials where posted_on > $1::date - 30) posts, (select coalesce(sum(greatest(s.total_fee - coalesce(p.paid,0),0)),0) from students s left join (select student_id, sum(amount) paid from payments group by 1) p on p.student_id=s.id where s.status='Active') due`, [today()]),
    q("select id, name, phone, class, created_at::date::text d from enquiries where status='New' order by id desc limit 5"),
    q('select id, name, class, held_on, published from exams order by held_on desc, id desc limit 5'),
  ]);
  return (
    <>
      <header><h1>Hello, {me.name}</h1><p>{day(today())}. You’re logged in as {ROLE_NAMES[me.role]}.</p></header>
      <div className="stats">
        <Link href={`${base}/students`}><b>{c.students}</b>Active students</Link>
        <Link href={`${base}/attendance`}><b>{c.marked ? `${c.present}/${c.marked}` : 'Not yet'}</b>{c.marked ? 'Present today' : 'Attendance today'}</Link>
        {may('fees') && <Link href={`${base}/fees`}><b>{rupees(c.due)}</b>Fees due</Link>}
        {may('enquiries') && <Link href={`${base}/enquiries`}><b>{c.fresh}</b>New enquiries</Link>}
        {!may('fees') && <Link href={`${base}/materials`}><b>{c.posts}</b>Study posts this month</Link>}
      </div>
      <div className="cols">
        {may('exams') && <section className="panel"><h2>Recent exams</h2>{exams.length ? <table className="tbl"><tbody>{exams.map((e) => <tr key={e.id}><td><Link href={`${base}/exams/${e.id}`}>{e.name}</Link></td><td>Class {e.class}</td><td><span className={`tag ${e.published ? 'on' : ''}`}>{e.published ? 'Published' : 'Draft'}</span></td></tr>)}</tbody></table> : <p style={{ marginTop: 10 }}>No exams yet. <Link href={`${base}/exams`}>Create one</Link> to enter marks.</p>}</section>}
        {may('enquiries') && <section className="panel"><h2>New enquiries</h2>{enquiries.length ? <table className="tbl"><tbody>{enquiries.map((e) => <tr key={e.id}><td>{e.name}</td><td><a href={`tel:${e.phone}`}>{e.phone}</a></td><td>{e.class === 'MHT-CET' ? e.class : e.class && `Class ${e.class}`}</td></tr>)}</tbody></table> : <p style={{ marginTop: 10 }}>No one is waiting for a call.</p>}</section>}
      </div>
    </>
  );
}
