import Gate from '@/components/admin/Gate';
import { sha } from '@/lib/auth';
import { q } from '@/lib/db';
import { ROLE_NAMES, type Role } from '@/lib/roles';
export default async function Invite({ searchParams }: { searchParams: Promise<{ key?: string }> }) {
  const key = String((await searchParams).key ?? '');
  const [a] = await q<{ name: string; email: string; role: Role }>('select name, email, role from admins where invite_hash = $1 and invite_expires > now()', [sha(key)]);
  if (!a) return <main className="gate"><div className="sheet px"><h1>This link has expired</h1><p style={{ margin: '12px 0 20px' }}>It may already have been used. Log in with your password, or ask a super admin for a new link.</p><a className="btn" href="/admin/login">Go to login</a></div></main>;
  return <Gate mode="invite" linkKey={key} who={{ name: a.name, email: a.email, role: ROLE_NAMES[a.role] }} />;
}
