import type { Metadata } from 'next';
import '../admin/admin.css';
export const metadata: Metadata = { title: 'Teacher panel', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';
export default function TeacherRoot({ children }: { children: React.ReactNode }) { return children; }
