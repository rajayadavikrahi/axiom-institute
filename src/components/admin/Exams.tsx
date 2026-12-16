'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteExam, publishExam, saveExam, saveMarks } from '@/app/admin/actions';
import { CLASSES, num, tally, today } from '@/lib/format';
import { useBase, Confirm, Modal, useSave } from './ui';

type Sub = { id?: number; name: string; max_marks: number | string; pass_marks: number | string };
type Exam = { id: number; name: string; class: string; held_on: string; published: boolean };
function ExamForm({ exam, subjects, onClose, onDone, save, busy, error }: { exam?: Exam; subjects?: Sub[]; onClose: () => void; onDone: (id?: number) => void } & Pick<ReturnType<typeof useSave>, 'save' | 'busy' | 'error'>) {
  const [v, setV] = useState({ name: exam?.name ?? '', class: exam?.class ?? '', held_on: exam?.held_on ?? today() });
  const [subs, setSubs] = useState<Sub[]>(subjects ?? [{ name: '', max_marks: 100, pass_marks: 35 }]);
  const up = (i: number, p: Partial<Sub>) => setSubs(subs.map((s, n) => (n === i ? { ...s, ...p } : s)));
  return (
    <form className="box" onSubmit={(e) => { e.preventDefault(); save(() => saveExam(exam?.id ?? null, { ...v, subjects: subs.map((s) => ({ ...s, max_marks: Number(s.max_marks), pass_marks: Number(s.pass_marks) })) }), (r) => onDone(r.id)); }}>
      <h2>{exam ? 'Edit exam' : 'Create exam'}</h2>
      <label className="field"><span>Exam name</span><input required maxLength={120} value={v.name} placeholder="Unit test 2" onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
      <div className="two"><label className="field"><span>Class</span><select required value={v.class} onChange={(e) => setV({ ...v, class: e.target.value })}><option value="">Choose</option>{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</select></label><label className="field"><span>Date</span><input type="date" required value={v.held_on} onChange={(e) => setV({ ...v, held_on: e.target.value })} /></label></div>
      <div className="scroll"><table className="tbl"><thead><tr><th>Subject</th><th>Out of</th><th>To pass</th><th><span className="sr">Remove</span></th></tr></thead><tbody>{subs.map((s, i) => <tr key={s.id ?? `n${i}`}>
        <td><input aria-label={`Subject ${i + 1}`} required maxLength={60} value={s.name} onChange={(e) => up(i, { name: e.target.value })} /></td>
        <td><input aria-label={`Maximum marks for subject ${i + 1}`} type="number" min={1} max={1000} step="any" required style={{ width: 92 }} value={s.max_marks} onChange={(e) => up(i, { max_marks: e.target.value })} /></td>
        <td><input aria-label={`Pass marks for subject ${i + 1}`} type="number" min={0} max={1000} step="any" required style={{ width: 92 }} value={s.pass_marks} onChange={(e) => up(i, { pass_marks: e.target.value })} /></td>
        <td>{subs.length > 1 && <button type="button" className="link danger" onClick={() => setSubs(subs.filter((_, n) => n !== i))}>Remove</button>}</td></tr>)}</tbody></table></div>
      <div><button type="button" className="link" onClick={() => setSubs([...subs, { name: '', max_marks: subs.at(-1)!.max_marks, pass_marks: subs.at(-1)!.pass_marks }])}>Add another subject</button></div>
      {exam && <p>Removing a subject also deletes its marks.</p>}
      {error}
      <div className="bar" style={{ margin: 0 }}><button className="btn" disabled={busy}>{exam ? 'Save changes' : 'Create exam'}</button><button type="button" className="btn plain" onClick={onClose}>Cancel</button></div>
    </form>
  );
}
export function NewExam() {
  const root = useBase();
  const [open, setOpen] = useState(false); const s = useSave(); const router = useRouter();
  return <><div className="bar"><button className="btn" onClick={() => { s.clear(); setOpen(true); }}>Create exam</button></div><Modal open={open} onClose={() => setOpen(false)} label="Create exam"><ExamForm {...s} onClose={() => setOpen(false)} onDone={(id) => router.push(`${root}/exams/${id}`)} /></Modal></>;
}

type Mk = { subject_id: number; student_id: number; score: number | null; absent: boolean };
export function MarksSheet({ exam, subjects, students, marks }: { exam: Exam; subjects: (Sub & { id: number; max_marks: number; pass_marks: number })[]; students: { id: number; name: string; roll_no: string; division: string }[]; marks: Mk[] }) {
  const root = useBase();
  const base = Object.fromEntries(marks.map((m) => [`${m.student_id}:${m.subject_id}`, m.absent ? 'AB' : String(m.score ?? '')]));
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<'edit' | 'delete' | null>(null);
  const s = useSave(); const router = useRouter();
  const val = (k: string) => edits[k] ?? base[k] ?? '';
  const changed = Object.entries(edits).filter(([k, v]) => v.trim().toUpperCase() !== (base[k] ?? ''));
  const bad = (v: string, max: number) => v.trim() !== '' && v.trim().toUpperCase() !== 'AB' && !(/^\d+(\.\d{1,2})?$/.test(v.trim()) && Number(v) <= max);
  const anyBad = subjects.some((b) => students.some((t) => bad(val(`${t.id}:${b.id}`), b.max_marks)));
  useEffect(() => { if (!changed.length) return; const f = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [changed.length]);
  const sums = students.map((t) => tally(subjects.map((b) => { const v = val(`${t.id}:${b.id}`).trim().toUpperCase(); return { subject: b.name, max: b.max_marks, pass: b.pass_marks, absent: v === 'AB', score: v === '' || v === 'AB' || Number.isNaN(Number(v)) ? null : Number(v) }; })));
  const rank = (i: number) => sums[i].complete ? 1 + sums.filter((x) => x.complete && x.total > sums[i].total).length : '';
  const store = () => s.save(() => saveMarks(exam.id, changed.map(([k, value]) => { const [student, subject] = k.split(':').map(Number); return { student, subject, value }; })));
  return (
    <>
      <div className="bar">
        <span className={`tag ${exam.published ? 'on' : ''}`}>{exam.published ? 'Published: students can see this' : 'Draft: only staff can see this'}</span>
        <button className="btn push" disabled={s.busy || !changed.length || anyBad} style={!changed.length ? { cursor: 'default' } : undefined} onClick={store}>{s.busy ? 'Saving' : 'Save marks'}</button>
        <button className="btn plain" disabled={s.busy || changed.length > 0} title={changed.length ? 'Save your marks first' : undefined} onClick={() => s.save(() => publishExam(exam.id, !exam.published))}>{exam.published ? 'Unpublish result' : 'Publish result'}</button>
        <button className="link" onClick={() => { s.clear(); setOpen('edit'); }}>Edit exam</button><button className="link danger" onClick={() => { s.clear(); setOpen('delete'); }}>Delete exam</button>
      </div>
      {!open && s.error && <div style={{ marginBottom: 18 }}>{s.error}</div>}
      <p style={{ marginBottom: 14 }}>Type a number, or AB for absent. {changed.length > 0 && <b>You have unsaved marks.{exam.published && ' Saving updates what students see.'}</b>}</p>
      {students.length ? <div className="panel flush"><table className="tbl grid-in"><thead><tr><th>Roll</th><th>Student</th>{subjects.map((b) => <th key={b.id}>{b.name}<br /><small>out of {num(b.max_marks)}</small></th>)}<th className="n">Total</th><th className="n">%</th><th className="n">Rank</th><th>Result</th></tr></thead>
        <tbody>{students.map((t, i) => <tr key={t.id}><td>{t.roll_no}{t.division && ` ${t.division}`}</td><td>{t.name}</td>
          {subjects.map((b) => { const k = `${t.id}:${b.id}`, v = val(k), no = bad(v, b.max_marks); return <td key={b.id}><input inputMode="decimal" maxLength={7} aria-label={`${b.name} marks for ${t.name}`} aria-invalid={no} className={no ? 'bad' : ''} value={v} onChange={(e) => setEdits({ ...edits, [k]: e.target.value })} /></td>; })}
          <td className="n"><b>{num(sums[i].total)}</b></td><td className="n">{sums[i].complete ? num(sums[i].percent) : ''}</td><td className="n">{rank(i)}</td><td>{sums[i].complete && sums[i].grade}</td></tr>)}</tbody></table></div>
        : <div className="panel empty"><h2>No students in Class {exam.class}</h2><p>Add the students first and they’ll appear here as a marks sheet.</p><Link className="btn" href={`${root}/students`}>Go to students</Link></div>}
      <Modal open={open === 'edit'} onClose={() => setOpen(null)} label="Edit exam"><ExamForm {...s} exam={exam} subjects={subjects} onClose={() => setOpen(null)} onDone={() => setOpen(null)} /></Modal>
      <Confirm open={open === 'delete'} onClose={() => setOpen(null)} busy={s.busy} error={s.error} action="Delete exam" text={`${exam.name} and all its marks will be removed for good. This can’t be undone.`} onYes={() => s.save(() => deleteExam(exam.id), () => router.push(`${root}/exams`))} />
      {s.toast}
    </>
  );
}
