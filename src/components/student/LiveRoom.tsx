'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clock12, day } from '@/lib/format';
import type { Student } from '@/lib/student';
import Head from './Head';
import SafePlayer from './SafePlayer';

export type LiveClass = { id: number; title: string; subject: string; teacher: string; details: string; starts_on: string; starts: string; state: 'Coming up' | 'Live now' | 'Recording' };
const line = (c: LiveClass) => `${c.subject}${c.teacher && ` with ${c.teacher}`}`;
const when = (c: LiveClass) => `${day(c.starts_on)}${c.starts && `, ${clock12(c.starts)}`}`;
export default function LiveRoom({ s, rows }: { s: Student; rows: LiveClass[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<number | null>(null), [sub, setSub] = useState(''), [find, setFind] = useState('');
  const live = rows.filter((r) => r.state === 'Live now'), soon = rows.filter((r) => r.state === 'Coming up').reverse(), past = rows.filter((r) => r.state === 'Recording');
  const now = rows.find((r) => r.id === picked && r.state !== 'Coming up') ?? live[0] ?? past[0];
  const subjects = [...new Set(past.map((r) => r.subject))].sort();
  const shown = past.filter((r) => (!sub || r.subject === sub) && (!find || `${r.title} ${r.subject} ${r.teacher}`.toLowerCase().includes(find.toLowerCase())));
  // Picks up a class that has just started, without a manual refresh.
  useEffect(() => { const t = setInterval(() => { if (document.visibilityState === 'visible') router.refresh(); }, 60_000); return () => clearInterval(t); }, [router]);
  const pick = (id: number) => { setPicked(id); document.getElementById('stage')?.scrollIntoView({ block: 'center' }); };
  return (
    <div className="desk stu"><div className="wrap">
      <Head s={s} tab="Live classes" live={live.length > 0} />
      <div id="tabpanel" role="tabpanel" aria-labelledby="t-Live classes">
        {!s.can_watch ? <section className="sheet px"><h2>Your video access is off</h2><p>Live classes and recordings aren’t open for you yet. Ask the institute to turn them on.</p></section> : <>
          {live.filter((c) => c.id !== now?.id).map((c) => <p className="onair" key={c.id}><i className="dot" /><span><b>Live now: {c.title}</b> {line(c)}</span><button className="btn" onClick={() => pick(c.id)}>Open</button></p>)}
          {now && <section className="sheet px theatre" id="stage">
            <SafePlayer key={now.id} from="live" id={now.id} title={now.title} live={now.state === 'Live now'} start={picked === now.id} />
            <h2>{now.title}</h2><p>{now.state === 'Live now' ? <b className="late">Live now. </b> : `${when(now)}. `}{line(now)}</p>{now.details && <p className="said">{now.details}</p>}
          </section>}
          {soon.length > 0 && <section className="sheet px"><h2>Coming up</h2><ul className="posts">{soon.map((c) => <li key={c.id}><b>{c.title}</b><br />{when(c)}. {line(c)}{c.details && <p>{c.details}</p>}</li>)}</ul></section>}
          {past.length > 0 ? <section className="sheet px"><h2>Past recordings</h2>
            <div className="filters"><label className="field"><span>Subject</span><select value={sub} onChange={(e) => setSub(e.target.value)}><option value="">All subjects</option>{subjects.map((x) => <option key={x}>{x}</option>)}</select></label><label className="field"><span>Search</span><input type="search" value={find} onChange={(e) => setFind(e.target.value)} /></label></div>
            {shown.length ? <ul className="reel">{shown.map((c) => <li key={c.id}><button type="button" aria-current={c.id === now?.id || undefined} onClick={() => pick(c.id)}><b>{c.title}</b><span>{line(c)}</span><small>{when(c)}</small></button></li>)}</ul> : <p className="none">Nothing matches. Try another subject or search.</p>}
          </section> : !now && <section className="sheet px"><h2>No recordings yet</h2><p>{soon.length ? 'When the class starts, it will open here. Afterwards you can watch it again.' : 'When your teacher starts a live class, it will open here. Afterwards you can watch it again.'}</p></section>}
        </>}
      </div>
    </div></div>
  );
}
