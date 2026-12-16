import { redirect } from 'next/navigation';
import Gate from '@/components/admin/Gate';
import { q } from '@/lib/db';
export default async function Setup({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  if ((await q('select 1 from settings where key = $1', ['setup_used'])).length) redirect('/admin/login');
  return <Gate mode="setup" linkKey={String((await searchParams).key ?? '')} />;
}
