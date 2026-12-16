import { redirect } from 'next/navigation';
import Gate from '@/components/admin/Gate';
import { getAdmin } from '@/lib/auth';
import { home } from '@/lib/roles';
export default async function Login() { const a = await getAdmin(); if (a) redirect(home(a.role)); return <Gate teacher />; }
