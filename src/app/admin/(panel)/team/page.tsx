import { requireSection } from '@/lib/auth';
import { fillTeacherLogins } from '@/lib/teacher-logins';
import { q } from '@/lib/db';
import Team from '@/components/admin/Team';
export default async function TeamPage() {
  const me = await requireSection('team');
  await fillTeacherLogins();
  const [rows, log] = await Promise.all([
    q<any>("select a.id, a.name, a.email, a.role, a.phone, a.subjects, a.classes, a.password_enc <> '' kept, a.password <> '' active, a.invite_expires > now() invited, (select count(*) from activity x where x.admin_id = a.id and x.at > now() - interval '30 days') actions, (select to_char(max(x.at) at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI am') from activity x where x.admin_id = a.id) last from admins a order by array_position(array['owner','admin','teacher','staff'], a.role), a.name"),
    q<any>("select id, who, what, to_char(at at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI am') t from activity order by id desc limit 40"),
  ]);
  return <><header><h1>Team and roles</h1><p>Add people, choose what they can do, and see what’s been done.</p></header><Team me={me.id} rows={rows} log={log} /></>;
}
