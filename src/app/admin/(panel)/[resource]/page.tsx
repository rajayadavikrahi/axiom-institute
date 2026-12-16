import { notFound, redirect } from 'next/navigation';
import { requireSection } from '@/lib/auth';
import { canEdit, home } from '@/lib/roles';
import { fillTeacherLogins } from '@/lib/teacher-logins';
import { TeacherLogins } from '@/components/admin/Logins';
import { q } from '@/lib/db';
import { isResource, RESOURCES, sectionOf } from '@/lib/resources';
import ResourceManager from '@/components/admin/ResourceManager';
export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const k = (await params).resource;
  if (!isResource(k)) notFound();
  if (k === 'events') redirect(`${home((await requireSection('calendar')).role)}/calendar`);
  const me = await requireSection(sectionOf(k));
  const r = RESOURCES[k];
  // Someone who can only look students up doesn't get fee details.
  const cols = r.fields.map((f) => f.name).filter((n) => n !== 'total_fee' || canEdit(me.role, 'fees'));
  const rows = await q<any>(`select ${['id', ...cols].join(',')} from ${r.table} order by ${r.order}`);
  // Super admins also see each teacher's login here.
  const team = k === 'teachers' && canEdit(me.role, 'team');
  if (team) await fillTeacherLogins();
  const logins = team ? await q<any>("select a.id, a.name, a.email, a.password_enc <> '' kept from admins a where a.role = 'teacher' order by a.name") : [];
  return <><header><h1>{r.title}</h1><p>{r.intro}</p></header>{team && <TeacherLogins rows={logins} />}<ResourceManager key={k} k={k} rows={rows} readOnly={!canEdit(me.role, sectionOf(k))} defaults={k === 'materials' ? { teacher: me.role === 'teacher' ? me.name : '' } : undefined} /></>;
}
