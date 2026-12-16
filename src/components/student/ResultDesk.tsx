'use client';
import { useActionState, useState } from 'react';
import Link from 'next/link';
import { seeResult } from '@/app/actions';
import AttendanceChart from '@/components/AttendanceChart';
import { keep } from '@/lib/keep';
import type { Report } from '@/lib/report';
import ReportCard, { Scores } from './ReportCard';
import StudentFields from './StudentFields';
export default function ResultDesk() {
  const [state, act, busy] = useActionState(seeResult, null), [closed, setClosed] = useState<unknown>(null);
  if (state && 'report' in state && state !== closed) return <Shown r={state.report} close={() => setClosed(state)} />;
  return (
    <><h1>See your result</h1><p className="lead">Enter the student’s details to open their result card, attendance and productivity.</p>
      <form className="look px" action={act} onSubmit={keep(act)}>
        <StudentFields />
        {state && 'error' in state && <p className="msg bad" role="alert">{state.error}</p>}
        <div><button className="btn" disabled={busy}>{busy ? 'Checking' : 'See result'}</button></div>
        <p><small>Your password comes from the institute. For homework and timetable, use the <Link href="/student">student panel</Link>.</small></p>
      </form></>
  );
}
function Shown({ r, close }: { r: Report; close: () => void }) {
  return (
    <div className="stu"><div className="row noprint"><h1>{r.s.name}</h1><button className="btn plain" onClick={close}>Check another result</button></div>
      <ReportCard {...r} />
      <div className="noprint"><section className="sheet px"><h2>Attendance by month</h2>{r.attendance.length ? <AttendanceChart rows={r.attendance} /> : <p>No attendance marked yet.</p>}</section>
        <section className="sheet px"><h2>Progress so far</h2><Scores {...r} /></section></div>
    </div>
  );
}
