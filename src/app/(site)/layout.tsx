import Link from 'next/link';
import Nav from '@/components/Nav';
import { getSettings } from '@/lib/settings';
export const revalidate = 300;
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {s.banner && <p className="banner">{s.banner}</p>}
      <header className="top"><div className="wrap">
        <Link className="brand" href="/"><img src="/logo.svg" alt="" width="50" height="50" /><span>AXIOM<small>Institute, Kalyan East</small></span></Link>
        <Nav />
      </div></header>
      <main id="main">{children}</main>
      <footer className="foot"><div className="wrap">
        <div className="me"><img src="/logo.svg" alt="" width="64" height="64" /><p><b>AXIOM Institute</b><br />{s.address}</p></div>
        <nav aria-label="Students"><h2>Students</h2><Link href="/student">Student login</Link><Link href="/student/live">Live classes</Link><Link href="/results">See result</Link><Link href="/docs">How to use</Link></nav>
        <nav aria-label="Institute"><h2>Institute</h2><Link href="/#courses">Courses</Link><Link href="/#contact">Contact</Link><a href={s.youtube}>YouTube</a>{s.instagram && <a href={s.instagram}>Instagram</a>}</nav>
        <nav aria-label="Team"><h2>Team</h2><Link href="/teacher">Teacher login</Link><Link href="/admin">Staff login</Link></nav>
      </div></footer>
    </>
  );
}
