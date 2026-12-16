import 'server-only';
import { q } from './db';
export type Progress = { id: number; name: string; class: string; division: string; roll_no: string; attendance: number | null; marks: number | null; last: number | null; before: number | null; due: number; done: number };
/** One row per active student. Marks only count exams where every subject is entered; homework counts what fell due in the last 60 days, since the student joined. */
export const getProgress = (cls: string | null, id: number | null, publishedOnly: boolean) => q<Progress>(`
  with totals as (
    select m.student_id, e.id exam, e.held_on, sum(coalesce(m.score,0)) * 100 / sum(b.max_marks) pct
    from marks m join exam_subjects b on b.id = m.subject_id join exams e on e.id = b.exam_id where (e.published or not $3)
    group by 1, 2, 3 having count(*) = (select count(*) from exam_subjects z where z.exam_id = e.id)),
  ranked as (select *, row_number() over (partition by student_id order by held_on desc, exam desc) n from totals)
  select s.id, s.name, s.class, s.division, s.roll_no,
    (select count(*) filter (where status in ('P','L')) * 100.0 / nullif(count(*), 0) from attendance a where a.student_id = s.id)::float attendance,
    (select avg(pct) from totals t where t.student_id = s.id)::float marks,
    (select pct from ranked r where r.student_id = s.id and n = 1)::float last, (select pct from ranked r where r.student_id = s.id and n = 2)::float before,
    count(h.id) due, count(c.material_id) done
  from students s
  left join materials h on h.kind = 'Homework' and h.visible and h.class = s.class and h.due_on between (now() at time zone 'Asia/Kolkata')::date - 60 and (now() at time zone 'Asia/Kolkata')::date and h.due_on >= s.created_at::date
  left join completions c on c.material_id = h.id and c.student_id = s.id
  where s.status = 'Active' and ($1::text is null or s.class = $1) and ($2::int is null or s.id = $2)
  group by s.id order by s.division, nullif(regexp_replace(s.roll_no, '\\D', '', 'g'), '')::numeric nulls last, s.name`, [cls, id, publishedOnly]);
/** The average of attendance and homework, the two things a student controls every day. */
export const productivity = (p: Progress) => { const parts = [p.attendance, p.due ? (p.done / p.due) * 100 : null].filter((x): x is number => x !== null); return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null; };
