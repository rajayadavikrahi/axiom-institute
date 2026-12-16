'use client';
import { useState } from 'react';
import type { Report } from '@/lib/report';
import { day, num, tally } from '@/lib/format';
/** Attendance, homework, marks and productivity side by side. */
export function Scores({ attendance, homework, average, productivity }: Pick<Report, 'attendance' | 'homework' | 'average' | 'productivity'>) {
  const came = attendance.filter((a) => a.status !== 'A').length;
  const rows: [string, number | null, string][] = [
    ['Attendance', attendance.length ? (came / attendance.length) * 100 : null, `${came} of ${attendance.length} days`],
    ['Homework', homework.due ? (homework.done / homework.due) * 100 : null, `${homework.done} of ${homework.due} done, last 60 days`],
    ['Average marks', average, 'Across all published exams'],
    ['Productivity', productivity, 'Average of attendance and homework'],
  ];
  return <ul className="avg scores">{rows.map(([n, v, note]) => <li key={n}><span>{n}<small>{v === null ? 'Nothing recorded yet' : note}</small></span>{v !== null && <span className="meter"><i style={{ width: `${Math.min(100, v)}%` }} /><b>{Math.round(v)}%</b></span>}</li>)}</ul>;
}
export default function ReportCard({ s, exams, address, today }: Report) {
  const [id, setId] = useState(exams.at(-1)?.id), e = exams.find((x) => x.id === id) ?? exams.at(-1);
  if (!e) return <section className="sheet px"><h2>No results yet</h2><p>Marks will show here once AXIOM publishes a test.</p></section>;
  const t = tally(e.marks);
  const facts = [['Student', s.name], ['Roll number', s.roll_no], ['Class', `${s.class}${s.division && `, ${s.division}`}`], ['Date of birth', day(s.dob)], ...(s.stream ? [['Stream', s.stream]] : []), ['Exam date', day(e.held_on)]];
  return (
    <>
      <div className="bar2 noprint"><label className="field"><span>Exam</span><select value={e.id} onChange={(x) => setId(Number(x.target.value))}>{[...exams].reverse().map((x) => <option key={x.id} value={x.id}>{x.name}, {day(x.held_on)}</option>)}</select></label><button className="btn plain" onClick={() => print()}>Print or save as PDF</button></div>
      <article className="card" aria-label={`Result for ${e.name}`}>
        <header><img src="/logo.svg" alt="" width="84" height="84" /><div><h2>AXIOM Institute</h2><p>{address}</p></div></header>
        <div className="title"><h3>Statement of marks</h3><p>{e.name}</p></div>
        <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className="scroll"><table><thead><tr><th>Subject</th><th>Out of</th><th>To pass</th><th>Marks</th><th>Result</th></tr></thead>
          <tbody>{e.marks.map((m) => { const ok = !m.absent && (m.score ?? 0) >= m.pass; return <tr key={m.subject}><td>{m.subject}</td><td>{num(m.max)}</td><td>{num(m.pass)}</td><td><b>{m.absent ? 'Absent' : m.score === null ? '–' : num(m.score)}</b></td><td className={m.score === null && !m.absent ? '' : ok ? 'ok' : 'no'}>{m.score === null && !m.absent ? 'Not entered' : ok ? 'Pass' : 'Fail'}</td></tr>; })}</tbody>
          <tfoot><tr><th>Total</th><td>{num(t.max)}</td><td /><td><b>{num(t.total)}</b></td><td /></tr></tfoot></table></div>
        <div className="final"><div><span>Percentage</span><b>{t.complete ? `${num(t.percent)}%` : 'Pending'}</b></div><div><span>Result</span><b className={t.complete ? (t.passed ? 'ok' : 'no') : ''}>{t.complete ? (t.passed ? 'Pass' : 'Fail') : 'Pending'}</b></div><div><span>Grade</span><b>{t.complete ? (t.passed ? t.grade : 'None') : 'Pending'}</b></div></div>
        <p className="scale">Distinction 75% and above. First class 60% to below 75%. Second class 45% to below 60%. Pass below 45%. A student must pass every subject.</p>
        <footer><span>Class teacher</span><span>Head of institute</span></footer>
        <p className="made">Made online on {day(today)}. Ask the institute for a signed copy.</p>
      </article>
    </>
  );
}
