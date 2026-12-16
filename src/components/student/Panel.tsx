'use client';
import { useState, useTransition } from 'react';
import Link from 'next/link';
import { setDone } from '@/app/actions';
import Month, { type CalItem } from '@/components/Month';
import Trend from './Trend';
import AttendanceChart from '@/components/AttendanceChart';
import ReportCard, { Scores } from './ReportCard';
import Head from './Head';
import type { Tab } from '@/lib/tabs';
import SafePlayer from './SafePlayer';
import type { Report } from '@/lib/report';
import { clock12, DAYS, day, tally } from '@/lib/format';

type Post = { id: number; kind: string; title: string; subject: string; teacher: string; details: string; link: string; has_file: boolean; video: boolean; posted_on: string; due_on: string | null; done: boolean };
type Slot = { id: number; day: string; starts: string; ends: string; subject: string; teacher: string };
type Props = Report & { posts: Post[]; timetable: Slot[]; notices: { id: number; title: string; body: string; link: string; posted_on: string }[]; calendar: CalItem[]; live: { id: number; title: string; subject: string }[]; start: Tab };
const clock = clock12;

export default function Panel(p: Props) {
  const [tab, setTab] = useState<Tab>(p.start);
  return (
    <div className="desk stu"><div className="wrap">
      <Head s={p.s} tab={tab} setTab={setTab} live={p.live.length > 0} />
      <div id="tabpanel" role="tabpanel" aria-labelledby={`t-${tab}`}>{tab === 'Study' ? <Study posts={p.posts} today={p.today} /> : tab === 'Marks' ? <Marks {...p} /> : tab === 'Attendance' ? <Attendance {...p} /> : tab === 'Calendar' ? <section className="sheet px"><Month items={p.calendar} today={p.today} /></section> : <Today {...p} go={setTab} />}</div>
    </div></div>
  );
}
const rate = (rows: Props['attendance']) => rows.length ? (rows.filter((r) => r.status !== 'A').length / rows.length) * 100 : null;
function Today(p: Props & { go: (t: Tab) => void }) {
  const name = DAYS[(new Date(`${p.today}T00:00:00Z`).getUTCDay() + 6) % 7], now = p.timetable.filter((t) => t.day === name), att = rate(p.attendance);
  const todo = p.posts.filter((x) => x.kind === 'Homework' && !x.done).sort((a, b) => (a.due_on ?? '').localeCompare(b.due_on ?? ''));
  const done = p.exams.filter((e) => tally(e.marks).complete), last = done.at(-1), soon = p.calendar.filter((c) => c.to >= p.today).sort((a, b) => a.from.localeCompare(b.from)).slice(0, 4);
  const holiday = p.calendar.find((c) => c.kind === 'Holiday' && c.from <= p.today && c.to >= p.today);
  return (
    <>
      {p.live.map((c) => <p className="onair" key={c.id}><i className="dot" /><span><b>Live now: {c.title}</b> {c.subject}</span><Link className="btn" href="/student/live">Join class</Link></p>)}
      <div className="tiles4">
        <button onClick={() => p.go('Attendance')}><b>{att === null ? 'None yet' : `${Math.round(att)}%`}</b>Attendance</button>
        <button onClick={() => p.go('Study')}><b>{todo.length}</b>Homework to do</button>
        <button onClick={() => p.go('Marks')}><b>{last ? `${Math.round(tally(last.marks).percent)}%` : 'None yet'}</b>{last ? last.name : 'Latest result'}</button>
        <div><b>{p.productivity === null ? 'None yet' : `${Math.round(p.productivity)}%`}</b>Productivity<small>Attendance and homework done</small></div>
      </div>
      <div className="half">
        <section className="sheet px"><h2>Today’s classes</h2><p>{name}, {day(p.today)}</p>{holiday ? <p className="none">Holiday: {holiday.title}</p> : now.length ? <ul className="slots">{now.map((t) => <li key={t.id}><time>{clock(t.starts)}<br />{clock(t.ends)}</time><div><b>{t.subject}</b>{t.teacher && <><br />{t.teacher}</>}</div></li>)}</ul> : <p className="none">No classes today.</p>}</section>
        <section className="sheet px"><h2>Homework to do</h2>{todo.length ? <ul className="posts">{todo.slice(0, 5).map((x) => <PostRow key={x.id} x={x} today={p.today} />)}</ul> : <p className="none">You’re all caught up.</p>}</section>
      </div>
      {p.timetable.length > 0 && <section className="sheet px"><h2>Your week</h2><div className="week">{DAYS.filter((d) => p.timetable.some((t) => t.day === d)).map((d) => <div key={d} aria-current={d === name ? 'date' : undefined}><h3>{d}</h3>{p.timetable.filter((t) => t.day === d).map((t) => <p key={t.id}><b>{t.subject}</b><br />{clock(t.starts)} to {clock(t.ends)}</p>)}</div>)}</div></section>}
      <div className="half">
        <section className="sheet px"><h2>Notices</h2>{p.notices.length ? <ul className="posts">{p.notices.map((n) => <li key={n.id}><div><b>{n.title}</b><br /><small>{day(n.posted_on)}</small>{n.body && <p>{n.body}</p>}{n.link && <a href={n.link} target="_blank" rel="noopener noreferrer">Open link</a>}</div></li>)}</ul> : <p className="none">No notices right now.</p>}</section>
        <section className="sheet px"><h2>Coming up</h2>{soon.length ? <ul className="agenda">{soon.map((c) => <li key={c.key}><i data-kind={c.kind} /><div><b>{c.title}</b><br />{c.kind}, {day(c.from)}{c.to !== c.from && ` to ${day(c.to)}`}</div></li>)}</ul> : <p className="none">Nothing planned yet.</p>}</section>
      </div>
    </>
  );
}
function PostRow({ x, today }: { x: Post; today: string }) {
  const [busy, go] = useTransition(), [error, setError] = useState(''), [play, setPlay] = useState(false);
  const late = x.kind === 'Homework' && !x.done && !!x.due_on && x.due_on < today;
  return (
    <li><div><b>{x.title}</b><br /><small>{x.kind}, {x.subject}{x.teacher && ` with ${x.teacher}`}. {x.due_on ? <span className={late ? 'late' : ''}>{late ? 'Was due' : 'Due'} {day(x.due_on)}</span> : `Posted ${day(x.posted_on)}`}</small>{x.details && <p>{x.details}</p>}
      <div className="links">{x.has_file && <a href={`/files/${x.id}`} target="_blank">Open file</a>}{x.video && <button type="button" className="link" aria-expanded={play} onClick={() => setPlay(!play)}>{play ? 'Close video' : 'Watch lecture'}</button>}{x.link && <a href={x.link} target="_blank" rel="noopener noreferrer">{x.kind === 'Lecture' ? 'Watch lecture' : 'Open link'}</a>}
        {x.kind === 'Homework' && <label className="check"><input type="checkbox" checked={x.done} disabled={busy} onChange={(e) => { const on = e.target.checked; go(async () => { const r = await setDone(x.id, on).catch(() => ({ error: 'Could not save. Check your connection.' })); setError(r.error ?? ''); }); }} />{busy ? 'Saving' : 'Done'}</label>}</div>
      {play && <SafePlayer from="post" id={x.id} title={x.title} start />}
      {error && <p className="late" role="alert">{error}</p>}</div></li>
  );
}
function Study({ posts, today }: { posts: Post[]; today: string }) {
  const [kind, setKind] = useState(''), [sub, setSub] = useState('');
  const kinds = [...new Set(posts.map((p) => p.kind))], subs = [...new Set(posts.map((p) => p.subject))].sort();
  const shown = posts.filter((p) => (!kind || p.kind === kind) && (!sub || p.subject === sub));
  if (!posts.length) return <section className="sheet px"><h2>Nothing posted yet</h2><p>Notes, homework and lectures from your teachers will show up here.</p></section>;
  return <section className="sheet px"><h2>Notes, homework and lectures</h2><div className="filters"><label className="field"><span>Type</span><select value={kind} onChange={(e) => setKind(e.target.value)}><option value="">All types</option>{kinds.map((k) => <option key={k}>{k}</option>)}</select></label><label className="field"><span>Subject</span><select value={sub} onChange={(e) => setSub(e.target.value)}><option value="">All subjects</option>{subs.map((k) => <option key={k}>{k}</option>)}</select></label></div>{shown.length ? <ul className="posts">{shown.map((x) => <PostRow key={x.id} x={x} today={today} />)}</ul> : <p className="none">Nothing matches. Try another type or subject.</p>}</section>;
}
function Marks(p: Props) {
  const { exams } = p;
  if (!exams.length) return <section className="sheet px"><h2>No results yet</h2><p>Your marks will show here once AXIOM publishes a test.</p></section>;
  const full = exams.map((e) => ({ name: e.name, on: e.held_on, t: tally(e.marks) })).filter((e) => e.t.complete), first = full[0], last = full.at(-1);
  const change = full.length > 1 ? Math.round(last!.t.percent) - Math.round(first.t.percent) : 0;
  const subjects = new Map<string, number[]>();
  for (const e of exams) for (const m of e.marks) if (m.absent || m.score !== null) subjects.set(m.subject, [...(subjects.get(m.subject) ?? []), ((m.absent ? 0 : m.score!) / m.max) * 100]);
  return (
    <>
      {full.length > 1 && <section className="sheet px noprint"><h2>{change > 0 ? `You’re up ${change} points` : change < 0 ? `You’re down ${-change} points` : 'You’re holding steady'}</h2><p>Total percentage in each exam, from {first.name} to {last!.name}.</p><Trend points={full.map((e) => ({ name: e.name, on: e.on, pct: e.t.percent }))} /></section>}
      <section className="sheet px noprint"><h2>Average by subject</h2><ul className="avg">{[...subjects].map(([n, v]) => [n, v.reduce((a, b) => a + b, 0) / v.length] as const).sort((a, b) => b[1] - a[1]).map(([n, a]) => <li key={n}><span>{n}</span><span className="meter"><i style={{ width: `${a}%` }} /><b>{Math.round(a)}%</b></span></li>)}</ul></section>
      <ReportCard {...p} />
    </>
  );
}
function Attendance(p: Props) {
  const { attendance: rows, today } = p;
  if (!rows.length) return <section className="sheet px"><h2>No attendance yet</h2><p>Each day will show here after your teacher marks it.</p></section>;
  const n = (s: string) => rows.filter((r) => r.status === s).length;
  return (
    <>
      <section className="sheet px"><h2>{Math.round(rate(rows)!)}% attendance</h2><div className="sum"><div><b>{n('P')}</b>Present</div><div><b>{n('L')}</b>Late</div><div><b>{n('A')}</b>Absent</div></div><h3>Month by month</h3><AttendanceChart rows={rows} /></section>
      <section className="sheet px"><h2>How you’re doing</h2><Scores {...p} /></section>
      <section className="sheet px"><h2>Day by day</h2><Month items={[]} today={today} status={Object.fromEntries(rows.map((r) => [r.day, r.status]))} /></section>
    </>
  );
}
