import { redirect } from 'next/navigation';
import Gate from '@/components/admin/Gate';
import { home } from '@/lib/roles';
import { getAdmin } from '@/lib/auth';
export default async function Login() { const a = await getAdmin(); if (a) redirect(home(a.role)); return <Gate />; }
