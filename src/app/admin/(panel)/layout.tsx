import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { Side } from '@/components/admin/ui';
export default async function Panel({ children }: { children: React.ReactNode }) { const a = await requireAdmin(); if (a.role === 'teacher') redirect('/teacher'); return <div className="adm"><Side name={a.name} role={a.role} /><main className="work">{children}</main></div>; }
