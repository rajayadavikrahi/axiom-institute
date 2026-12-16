'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from './Icon';
const LINKS = [['/#courses', 'Courses'], ['/#lectures', 'Free lectures'], ['/#cet', 'MHT-CET'], ['/#teachers', 'Teachers'], ['/results', 'Results'], ['/#contact', 'Contact']] as const;
export default function Nav() {
  const [open, setOpen] = useState(false), shut = () => setOpen(false);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <>
      <nav aria-label="Main" id="menu" data-open={open || undefined}>{LINKS.map(([h, t]) => <Link key={h} href={h} onClick={shut}>{t}</Link>)}<div className="only-small"><Link href="/student/live" onClick={shut}>Live classes</Link><Link href="/docs" onClick={shut}>How to use</Link><Link href="/teacher" onClick={shut}>Teacher login</Link><Link href="/admin" onClick={shut}>Staff login</Link></div></nav>
      <Link className="btn" href="/student">Student login</Link>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={28} /></button>
    </>
  );
}
