import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { CLASSES, today } from '@/lib/format';
import { AttendanceSheet } from '@/components/admin/Daily';
export default async function Attendance({ searchParams }: { searchParams: Promise<{ class?: string; day?: string }> }) {
  await requireSection('attendance');
  const p = await searchParams;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(p.day ?? '') && !Number.isNaN(Date.parse(p.day!)) ? p.day! : today();
  const used = (await q("select distinct class from students where status='Active'")).map((r) => r.class).sort((a, b) => a - b);
  const cls = CLASSES.includes(p.class ?? '') ? p.class! : used[0] ?? '9';
  const rows = await q<any>("select s.id, s.name, s.roll_no, s.division, a.status, (select count(*) filter (where x.status in ('P','L')) * 100.0 / nullif(count(*),0) from attendance x where x.student_id=s.id)::float overall from students s left join attendance a on a.student_id=s.id and a.day=$2::date where s.class=$1 and s.status='Active' order by s.division, nullif(regexp_replace(s.roll_no, '\\D', '', 'g'), '')::numeric nulls last, s.name", [cls, day]);
  return <><header><h1>Attendance</h1><p>Late counts as present in a student’s percentage.</p></header><AttendanceSheet key={`${cls}${day}`} cls={cls} day={day} max={today()} rows={rows} /></>;
}
