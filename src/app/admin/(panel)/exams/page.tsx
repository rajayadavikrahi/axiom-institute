import { home } from '@/lib/roles';
import Link from 'next/link';
import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { day } from '@/lib/format';
import { NewExam } from '@/components/admin/Exams';
export default async function Exams() {
  const me = await requireSection('exams');
  const base = home(me.role);
  const rows = await q('select e.*, (select count(*) from exam_subjects s where s.exam_id=e.id) subjects, (select count(distinct m.student_id) from marks m join exam_subjects s on s.id=m.subject_id where s.exam_id=e.id) entered from exams e order by held_on desc, id desc');
  return <><header><h1>Exams and results</h1><p>Create an exam, enter marks, then publish. Students see only published results.</p></header><NewExam />
    {rows.length ? <div className="panel flush"><table className="tbl"><thead><tr><th>Exam</th><th>Class</th><th>Date</th><th className="n">Subjects</th><th className="n">Students with marks</th><th>Status</th></tr></thead><tbody>{rows.map((e) => <tr key={e.id}><td><Link href={`${base}/exams/${e.id}`}>{e.name}</Link></td><td>{e.class}</td><td>{day(e.held_on)}</td><td className="n">{e.subjects}</td><td className="n">{e.entered}</td><td><span className={`tag ${e.published ? 'on' : ''}`}>{e.published ? 'Published' : 'Draft'}</span></td></tr>)}</tbody></table></div>
      : <div className="panel empty"><h2>No exams yet</h2><p>Create your first exam to get a marks sheet for the whole class.</p></div>}</>;
}
