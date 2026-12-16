import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import LiveRoom, { type LiveClass } from '@/components/student/LiveRoom';
import { q } from '@/lib/db';
import { getStudent } from '@/lib/student';
export const metadata: Metadata = { title: 'Live classes', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default async function LivePage() {
  const s = await getStudent();
  if (!s) redirect('/student');
  // The YouTube link is left out on purpose. The player asks for it, and the server checks again.
  const rows = s.can_watch ? await q<LiveClass>("select id, title, subject, teacher, details, starts_on, starts, state from live_classes where visible and class = $1 order by state = 'Live now' desc, starts_on desc, starts desc, id desc limit 500", [s.class]) : [];
  return <LiveRoom s={s} rows={rows} />;
}
