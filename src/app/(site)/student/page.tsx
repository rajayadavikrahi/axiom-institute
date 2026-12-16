import type { Metadata } from 'next';
import StudentLogin from '@/components/student/StudentLogin';
import Panel from '@/components/student/Panel';
import { TAB_NAMES } from '@/lib/tabs';
import { youtubeId } from '@/lib/resources';
import { q } from '@/lib/db';
import { getReport } from '@/lib/report';
import { getStudent } from '@/lib/student';
export const metadata: Metadata = { title: 'Student panel', description: 'Your AXIOM Institute timetable, homework, notes, attendance and results.' };
export const dynamic = 'force-dynamic';
export default async function StudentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const s = await getStudent();
  if (!s) return <div className="desk"><div className="wrap"><StudentLogin /></div></div>;
  const [report, posts, timetable, notices, events, upcoming, live] = await Promise.all([
    getReport(s),
    q<any>("select m.id, m.kind, m.title, m.subject, m.teacher, m.details, m.link, m.public, m.file <> '' has_file, m.posted_on, m.due_on, c.student_id is not null done from materials m left join completions c on c.material_id = m.id and c.student_id = $1 where m.visible and m.class = $2 order by m.posted_on desc, m.id desc limit 300", [s.id, s.class]),
    q<any>('select id, day, starts, ends, subject, teacher from timetable where class = $1 order by starts', [s.class]),
    q<any>("select id, title, body, link, posted_on from notices where visible and class in ('', $1) order by posted_on desc, id desc limit 10", [s.class]),
    q<any>("select id, title, kind, starts_on, coalesce(ends_on, starts_on) ends_on, details, class from events where visible and class in ('', $1)", [s.class]),
    q<any>('select id, name, held_on from exams where class = $1', [s.class]),
    s.can_watch ? q<any>("select id, title, subject from live_classes where visible and class = $1 and state = 'Live now'", [s.class]) : [],
  ]);
  const { tab } = await searchParams, start = TAB_NAMES.find((t) => t === tab && t !== 'Live classes') ?? 'Today';
  // An unlisted lecture plays inside the panel, so its link never reaches the page.
  const safe = posts.map(({ public: open, ...m }: any) => { const video = m.kind === 'Lecture' && !open && !!youtubeId(m.link); return { ...m, video, link: video ? '' : m.link }; });
  return <Panel {...report} start={start} live={live} posts={safe} timetable={timetable} notices={notices}
    calendar={[...events.map((e: any) => ({ key: `e${e.id}`, title: e.title, kind: e.kind, from: e.starts_on, to: e.ends_on, details: e.details })), ...upcoming.map((e: any) => ({ key: `x${e.id}`, title: e.name, kind: 'Exam', from: e.held_on, to: e.held_on }))]} />;
}
