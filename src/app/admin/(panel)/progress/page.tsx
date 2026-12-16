import { home } from '@/lib/roles';
import Link from 'next/link';
import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { CLASSES } from '@/lib/format';
import { getProgress, productivity } from '@/lib/progress';
const pct = (n: number | null) => (n === null ? '' : `${Math.round(n)}%`);
export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const me = await requireSection('progress');
  const base = home(me.role);
  const used = (await q("select distinct class from students where status='Active'")).map((r) => r.class).sort((a, b) => a - b);
  const want = (await searchParams).class ?? '', cls = CLASSES.includes(want) ? want : used[0] ?? '9';
  const rows = await getProgress(cls, null, false);
  return (
    <>
      <header><h1>Progress</h1><p>Productivity is the average of attendance and homework done. Homework counts what was due in the last 60 days and that the student ticked as done.</p></header>
      <nav className="bar" aria-label="Class">{(used.length ? used : [cls]).map((c) => <Link key={c} className={`btn ${c === cls ? '' : 'plain'}`} aria-current={c === cls ? 'page' : undefined} href={`${base}/progress?class=${c}`}>Class {c}</Link>)}</nav>
      {rows.length ? <div className="panel flush"><table className="tbl"><thead><tr><th>Roll</th><th>Student</th><th className="n">Attendance</th><th className="n">Homework</th><th>Productivity</th><th className="n">Average marks</th><th className="n">Last exam</th><th>Needs attention</th></tr></thead><tbody>{rows.map((r) => {
        const p = productivity(r), change = r.last !== null && r.before !== null ? Math.round(r.last - r.before) : null;
        const flags = [r.attendance !== null && r.attendance < 75 && 'Low attendance', r.due >= 3 && r.done / r.due < 0.5 && 'Homework behind', r.last !== null && r.last < 35 && 'Low marks', change !== null && change <= -10 && 'Marks dropping'].filter(Boolean);
        return <tr key={r.id}><td>{r.roll_no}{r.division && ` ${r.division}`}</td><td><Link href={`${base}/students/${r.id}`}>{r.name}</Link></td><td className="n">{pct(r.attendance)}</td><td className="n">{r.due ? `${r.done} of ${r.due}` : ''}</td><td>{p !== null && <span className="meter"><i style={{ width: `${p}%` }} /><b>{pct(p)}</b></span>}</td><td className="n">{pct(r.marks)}</td><td className="n">{pct(r.last)}{change !== null && change !== 0 && <small> ({change > 0 ? 'up' : 'down'} {Math.abs(change)})</small>}</td><td>{flags.length ? flags.map((f) => <span key={f as string} className="tag hot" style={{ margin: 2 }}>{f}</span>) : ''}</td></tr>; })}</tbody></table></div>
        : <div className="panel empty"><h2>No active students in Class {cls}</h2><p>Add students, then mark attendance and enter marks to see their progress.</p></div>}
    </>
  );
}
