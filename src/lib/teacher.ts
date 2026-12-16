import 'server-only';
import { redirect } from 'next/navigation';
import { getAdmin } from './auth';
export async function requireTeacher() {
  const a = await getAdmin();
  if (!a) redirect('/teacher/login');
  if (a.role !== 'teacher') redirect('/admin');
  return a;
}
/** Teachers get only the screens wrapped with this, under /teacher. Each screen still checks the role itself. */
export const teacherPage = <P extends object>(Page: (p: P) => Promise<React.ReactNode>) => async function TeacherPage(p: P) { await requireTeacher(); return Page(p); };
