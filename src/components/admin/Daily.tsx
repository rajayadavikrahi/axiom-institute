'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addPayment, deleteEnquiry, deletePayment, saveAttendance, setEnquiry } from '@/app/admin/actions';
import { CLASSES, day as fmt, num, rupees, today } from '@/lib/format';
import { useBase, Confirm, useSave } from './ui';

export function AttendanceSheet({ cls, day, max, rows }: { cls: string; day: string; max: string; rows: { id: number; name: string; roll_no: string; division: string; status: string | null; overall: number | null }[] }) {
  const base = useBase();
  const router = useRouter(); const s = useSave();
  const [m, setM] = useState<Record<string, string>>(() => Object.fromEntries(rows.filter((r) => r.status).map((r) => [r.id, r.status!])));
  const go = (c: string, d: string) => d && router.push(`${base}/attendance?class=${c}&day=${d}`);
  return (
    <>
      <div className="bar">
        <select aria-label="Class" value={cls} onChange={(e) => go(e.target.value, day)}>{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</select>
        <input aria-label="Date" type="date" value={day} max={max} onChange={(e) => go(cls, e.target.value)} />
        {rows.length > 0 && <><button className="btn plain" onClick={() => setM(Object.fromEntries(rows.map((r) => [r.id, m[r.id] ?? 'P'])))}>Mark the rest present</button><button className="btn push" disabled={s.busy} onClick={() => s.save(() => saveAttendance(day, m))}>{s.busy ? 'Saving' : 'Save attendance'}</button></>}
      </div>
      {s.error && <div style={{ marginBottom: 18 }}>{s.error}</div>}
      {rows.length ? <div className="panel flush"><table className="tbl"><thead><tr><th>Roll</th><th>Student</th><th>On {fmt(day)}</th><th className="n">Overall</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.roll_no}{r.division && ` ${r.division}`}</td><td><Link href={`${base}/students/${r.id}`}>{r.name}</Link></td>
        <td><span className="seg" role="radiogroup" aria-label={`Attendance for ${r.name}`}>{[['P', 'Present'], ['A', 'Absent'], ['L', 'Late']].map(([v, l]) => <label key={v}><input type="radio" name={`a${r.id}`} value={v} checked={m[r.id] === v} onChange={() => setM({ ...m, [r.id]: v })} /><span>{l}</span></label>)}</span></td>
        <td className="n">{r.overall === null ? '' : `${num(r.overall)}%`}</td></tr>)}</tbody></table></div>
        : <div className="panel empty"><h2>No active students in Class {cls}</h2><p>Choose another class, or add students to this one.</p></div>}
      {s.toast}
    </>
  );
}
export function FeesTable({ rows }: { rows: { id: number; name: string; class: string; roll_no: string; total_fee: number; paid: number }[] }) {
  const base = useBase();
  const [due, setDue] = useState(false), [cls, setCls] = useState('');
  const shown = rows.filter((r) => (!cls || r.class === cls) && (!due || r.paid < r.total_fee));
  if (!rows.length) return <div className="panel empty"><h2>No active students</h2><p>Add students with a total fee to track what’s due.</p><Link className="btn" href={`${base}/students`}>Go to students</Link></div>;
  return (
    <>
      <div className="bar"><select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">All classes</option>{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</select><label className="check"><input type="checkbox" checked={due} onChange={(e) => setDue(e.target.checked)} />Only with fees due</label></div>
      <div className="panel flush"><table className="tbl"><thead><tr><th>Student</th><th>Class</th><th>Roll</th><th className="n">Total</th><th className="n">Paid</th><th className="n">Due</th></tr></thead>
        <tbody>{shown.map((r) => <tr key={r.id}><td><Link href={`${base}/students/${r.id}`}>{r.name}</Link></td><td>{r.class}</td><td>{r.roll_no}</td><td className="n">{rupees(r.total_fee)}</td><td className="n">{rupees(r.paid)}</td><td className="n"><b>{rupees(Math.max(r.total_fee - r.paid, 0))}</b></td></tr>)}</tbody></table></div>
      <p>{rupees(shown.reduce((a, r) => a + Math.max(r.total_fee - r.paid, 0), 0))} due from {shown.filter((r) => r.paid < r.total_fee).length} students</p>
    </>
  );
}
export function Payments({ student, total, rows }: { student: number; total: number; rows: { id: number; amount: number; paid_on: string; method: string; note: string }[] }) {
  const blank = { amount: '', paid_on: today(), method: 'Cash', note: '' };
  const [v, setV] = useState(blank), [del, setDel] = useState<(typeof rows)[number] | null>(null); const s = useSave();
  const paid = rows.reduce((a, r) => a + r.amount, 0);
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [e.target.name]: e.target.value });
  return (
    <section className="panel"><h2>Fees</h2><p style={{ margin: '8px 0 18px' }}>{rupees(paid)} paid of {rupees(total)}. <b>{rupees(Math.max(total - paid, 0))} due.</b></p>
      <form className="bar" onSubmit={(e) => { e.preventDefault(); s.save(() => addPayment({ student, ...v }), () => setV(blank)); }}>
        <input name="amount" type="number" min="1" step="any" required placeholder="Amount (₹)" aria-label="Amount in rupees" value={v.amount} onChange={set} /><input name="paid_on" type="date" required aria-label="Payment date" value={v.paid_on} onChange={set} />
        <select name="method" aria-label="Paid by" value={v.method} onChange={set}>{['Cash', 'UPI', 'Bank transfer', 'Cheque'].map((m) => <option key={m}>{m}</option>)}</select><input className="grow" name="note" placeholder="Note or receipt number" aria-label="Note or receipt number" maxLength={200} value={v.note} onChange={set} /><button className="btn" disabled={s.busy}>Record payment</button>
      </form>
      {!del && s.error}
      {rows.length > 0 && <div className="scroll"><table className="tbl"><tbody>{rows.map((r) => <tr key={r.id}><td>{fmt(r.paid_on)}</td><td className="n"><b>{rupees(r.amount)}</b></td><td>{r.method}</td><td>{r.note}</td><td className="act"><button className="link danger" onClick={() => { s.clear(); setDel(r); }}>Delete</button></td></tr>)}</tbody></table></div>}
      <Confirm open={!!del} onClose={() => setDel(null)} busy={s.busy} error={s.error} action="Delete payment" text={del ? `The ${rupees(del.amount)} payment from ${fmt(del.paid_on)} will be removed for good.` : ''} onYes={() => s.save(() => deletePayment(del!.id), () => setDel(null))} />{s.toast}
    </section>
  );
}
export function EnquiryTable({ rows }: { rows: { id: number; name: string; phone: string; class: string; message: string; status: string; d: string }[] }) {
  const s = useSave(); const [del, setDel] = useState<(typeof rows)[number] | null>(null);
  if (!rows.length) return <div className="panel empty"><h2>No enquiries yet</h2><p>When someone fills in the form on the website, they’ll show up here.</p></div>;
  return (
    <>{!del && s.error}<div className="panel flush"><table className="tbl"><thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Class</th><th>Question</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td style={{ whiteSpace: 'nowrap' }}>{fmt(r.d)}</td><td>{r.name}</td><td><a href={`tel:${r.phone}`}>{r.phone}</a></td><td>{r.class}</td><td style={{ maxWidth: 360, overflowWrap: 'anywhere' }}>{r.message}</td>
      <td><select aria-label={`Status for ${r.name}`} style={{ minWidth: 140 }} value={r.status} disabled={s.busy} onChange={(e) => s.save(() => setEnquiry(r.id, e.target.value as 'New'))}>{['New', 'Contacted', 'Admitted', 'Closed'].map((x) => <option key={x}>{x}</option>)}</select></td><td className="act"><button className="link danger" onClick={() => { s.clear(); setDel(r); }}>Delete</button></td></tr>)}</tbody></table></div>
      <Confirm open={!!del} onClose={() => setDel(null)} busy={s.busy} error={s.error} action="Delete enquiry" text={del ? `The enquiry from ${del.name} will be removed for good.` : ''} onYes={() => s.save(() => deleteEnquiry(del!.id), () => setDel(null))} />{s.toast}</>
  );
}
