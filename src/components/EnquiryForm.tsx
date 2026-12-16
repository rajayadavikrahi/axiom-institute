'use client';
import { useActionState, useEffect, useState } from 'react';
import { useChoice } from './Choice';
import { keep } from '@/lib/keep';
import { enquire } from '@/app/actions';
export default function EnquiryForm() {
  const [state, act, busy] = useActionState(enquire, null);
  const { cls } = useChoice(), [want, setWant] = useState('');
  useEffect(() => { if (cls) setWant(cls); }, [cls]);
  if (state?.ok) return <div className="enq px" role="status"><h3>We have your enquiry</h3><p>Someone from AXIOM will call you on the number you gave.</p></div>;
  return (
    <form className="enq px" action={act} onSubmit={keep(act)}>
      <h3>Get a call back</h3>
      <label className="field"><span>Name</span><input name="name" autoComplete="name" required maxLength={80} /></label>
      <div className="two">
        <label className="field"><span>Phone</span><input name="phone" type="tel" autoComplete="tel" required maxLength={16} /></label>
        <label className="field"><span>Class or exam</span><select name="class" value={want} onChange={(e) => setWant(e.target.value)}><option value="">Choose</option>{['9', '10', '11', '12'].map((c) => <option key={c} value={c}>Class {c}</option>)}<option value="MHT-CET">MHT-CET</option></select></label>
      </div>
      <label className="field"><span>What do you find hard? (optional)</span><textarea name="message" maxLength={1000} /></label>
      <label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {state?.error && <p className="msg bad" role="alert">{state.error}</p>}
      <div><button className="btn" disabled={busy}>{busy ? 'Sending' : 'Ask for a call'}</button></div>
    </form>
  );
}
