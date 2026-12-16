'use client';
import { useActionState } from 'react';
import { studentLogin } from '@/app/actions';
import Link from 'next/link';
import StudentFields from './StudentFields';
import { keep } from '@/lib/keep';
export default function StudentLogin() {
  const [state, act, busy] = useActionState(studentLogin, null);
  return (
    <><h1>Student login</h1><p className="lead">See your timetable, homework, notes, attendance and results.</p>
      <form className="look px" action={act} onSubmit={keep(act)}>
        <StudentFields />
        {state?.error && <p className="msg bad" role="alert">{state.error}</p>}
        <div><button className="btn" disabled={busy}>{busy ? 'Checking' : 'Log in'}</button></div>
      <p><small>Your password comes from the institute. Only want your marks? <Link href="/results">See your result</Link>.</small></p>
      </form></>
  );
}
