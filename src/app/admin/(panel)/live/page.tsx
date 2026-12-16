import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { RESOURCES } from '@/lib/resources';
import { LiveDesk, Watchers } from '@/components/admin/Live';
import ResourceManager from '@/components/admin/ResourceManager';
export default async function LivePage() {
  const me = await requireSection('live'), r = RESOURCES.live;
  const [rows, students] = await Promise.all([
    q<any>(`select id, ${r.fields.map((f) => f.name).join(',')} from live_classes order by ${r.order}`),
    q<any>("select id, name, class, division, roll_no, can_watch from students where status <> 'Left' order by class::int, division, nullif(regexp_replace(roll_no, '\\D', '', 'g'), '')::numeric nulls last, name"),
  ]);
  return <><header><h1>Live classes</h1><p>Teach live on YouTube as Unlisted, and paste the link here. Only logged-in students of that class can watch, here on the website. <a href="/docs#go-live">See how, in pictures</a></p></header>
    <LiveDesk rows={rows.filter((x: any) => x.state !== 'Recording').reverse()} />
    <h2 style={{ margin: '34px 0 16px' }}>All classes and recordings</h2><ResourceManager k="live" rows={rows} defaults={{ teacher: me.role === 'teacher' ? me.name : '' }} />
    <Watchers rows={students} /></>;
}
