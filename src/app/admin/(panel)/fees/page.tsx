import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { FeesTable } from '@/components/admin/Daily';
export default async function Fees() {
  await requireSection('fees');
  const rows = await q<any>("select s.id, s.name, s.class, s.roll_no, s.total_fee, coalesce(sum(p.amount),0) paid from students s left join payments p on p.student_id=s.id where s.status='Active' group by s.id order by s.class::int, s.name");
  return <><header><h1>Fees</h1><p>Open a student to record a payment. Set the total fee when you edit the student.</p></header><FeesTable rows={rows} /></>;
}
