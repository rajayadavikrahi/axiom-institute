import type { Metadata } from 'next';
import ResultDesk from '@/components/student/ResultDesk';
export const metadata: Metadata = { title: 'See your result', description: 'Open your AXIOM Institute result card, attendance and productivity.' };
export default function Results() { return <div className="desk"><div className="wrap"><ResultDesk /></div></div>; }
