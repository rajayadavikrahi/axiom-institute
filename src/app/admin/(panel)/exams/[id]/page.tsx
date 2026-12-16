import { notFound } from 'next/navigation';
import { requireSection } from '@/lib/auth';
import { q } from '@/lib/db';
import { day } from '@/lib/format';
import { MarksSheet } from '@/components/admin/Exams';
export default async function Exam({ params }: { params: Promise<{ id: string }> }) {
  await requireSection('exams');
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) notFound();
  const [[exam], subjects, marks] = await Promise.all([q<any>('select * from exams where id=$1', [id]), q<any>('select * from exam_subjects where exam_id=$1 order by position', [id]), q<any>('select m.* from marks m join exam_subjects s on s.id=m.subject_id where s.exam_id=$1', [id])]);
  if (!exam) notFound();
  const students = await q<any>("select id, name, roll_no, division from students where class=$1 and (status='Active' or id = any($2::int[])) order by division, nullif(regexp_replace(roll_no, '\\D', '', 'g'), '')::numeric nulls last, name", [exam.class, marks.map((m: any) => m.student_id)]);
  return <><header><h1>{exam.name}</h1><p>Class {exam.class}, {day(exam.held_on)}</p></header><MarksSheet exam={{ id, name: exam.name, class: exam.class, held_on: exam.held_on, published: exam.published }} subjects={subjects} students={students} marks={marks} /></>;
}
