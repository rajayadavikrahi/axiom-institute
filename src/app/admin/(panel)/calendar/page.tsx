import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { RESOURCES } from '@/lib/resources';
import { today } from '@/lib/format';
import Month from '@/components/Month';
import ResourceManager from '@/components/admin/ResourceManager';
export default async function CalendarPage() {
  await requireSection('calendar');
  const [rows, exams] = await Promise.all([q<any>(`select id, ${RESOURCES.events.fields.map((f) => f.name).join(',')} from events order by ${RESOURCES.events.order}`), q<any>('select id, name, class, held_on from exams')]);
  const items = [...rows.map((e: any) => ({ key: `e${e.id}`, title: e.title, kind: e.kind, from: e.starts_on, to: e.ends_on ?? e.starts_on, cls: e.class, details: e.details })), ...exams.map((e: any) => ({ key: `x${e.id}`, title: e.name, kind: 'Exam', from: e.held_on, to: e.held_on, cls: e.class }))];
  return <><header><h1>Institute calendar</h1><p>Exams you create appear here by themselves. Students see events for everyone and for their own class.</p></header><div className="panel"><Month items={items} today={today()} /></div><h2 style={{ marginBottom: 16 }}>Events</h2><ResourceManager k="events" rows={rows} /></>;
}
