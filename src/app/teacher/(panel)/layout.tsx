import { requireTeacher } from '@/lib/teacher';
import { Side } from '@/components/admin/ui';
export default async function Panel({ children }: { children: React.ReactNode }) { const a = await requireTeacher(); return <div className="adm"><Side name={a.name} role={a.role} /><main className="work">{children}</main></div>; }
