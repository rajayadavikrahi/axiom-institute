import 'server-only';
import { q } from './db';
import { today, type Mark } from './format';
import { getProgress, productivity } from './progress';
import { getSettings } from './settings';
import type { Student } from './student';
export type ReportExam = { id: number; name: string; held_on: string; marks: Mark[] };
export type Report = { s: Student; address: string; today: string; exams: ReportExam[]; attendance: { day: string; status: string }[]; homework: { due: number; done: number }; productivity: number | null; average: number | null };
/** Everything a student or parent sees about marks and attendance. Published exams only. */
export async function getReport(s: Student): Promise<Report> {
  const [[p], rows, attendance, settings] = await Promise.all([
    getProgress(null, s.id, true),
    q(`select e.id, e.name, e.held_on, b.name subject, b.max_marks max, b.pass_marks pass, m.score, coalesce(m.absent, false) absent from exams e join exam_subjects b on b.exam_id = e.id left join marks m on m.subject_id = b.id and m.student_id = $1
       where e.published and exists (select 1 from marks x join exam_subjects y on y.id = x.subject_id where y.exam_id = e.id and x.student_id = $1) order by e.held_on, e.id, b.position`, [s.id]),
    q<{ day: string; status: string }>('select day, status from attendance where student_id = $1 order by day', [s.id]),
    getSettings(),
  ]);
  const exams = new Map<number, ReportExam>();
  for (const r of rows) { if (!exams.has(r.id)) exams.set(r.id, { id: r.id, name: r.name, held_on: r.held_on, marks: [] }); exams.get(r.id)!.marks.push({ subject: r.subject, max: r.max, pass: r.pass, score: r.score, absent: r.absent }); }
  return { s, address: settings.address, today: today(), exams: [...exams.values()], attendance, homework: { due: Number(p?.due ?? 0), done: Number(p?.done ?? 0) }, productivity: p ? productivity(p) : null, average: p?.marks ?? null };
}
