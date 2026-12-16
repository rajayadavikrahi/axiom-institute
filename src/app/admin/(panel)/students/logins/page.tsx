import Link from 'next/link';
import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { canEdit, home } from '@/lib/roles';
import { fillPasswords, unlock } from '@/lib/vault';
import Logins from '@/components/admin/Logins';
export default async function LoginsPage() {
  const me = await requireSection('students');
  await fillPasswords();
  const rows = await q<any>("select id, name, class, division, roll_no, dob, password_enc from students where status <> 'Left' order by class::int, division, nullif(regexp_replace(roll_no, '\\D', '', 'g'), '')::numeric nulls last, name");
  return <><header><p className="noprint"><Link href={`${home(me.role)}/students`}>All students</Link></p><h1 style={{ marginTop: 14 }}>Student passwords</h1><p>Students need these with their class, roll number and date of birth. Share each password only with that student or their parent.</p></header><Logins rows={rows.map(({ password_enc, ...r }) => ({ ...r, password: unlock(password_enc) }))} edit={canEdit(me.role, 'students')} /></>;
}
