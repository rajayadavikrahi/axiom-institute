'use client';
import { useRouter } from 'next/navigation';
import { studentLogout } from '@/app/actions';
import { img } from '@/lib/format';
import { TAB_NAMES as TABS, type Tab } from '@/lib/tabs';
import type { Student } from '@/lib/student';
/** Live classes have their own page at /student/live; the other tabs share /student. */
export default function Head({ s, tab, setTab, live }: { s: Student; tab: Tab; setTab?: (t: Tab) => void; live: boolean }) {
  const router = useRouter();
  const open = (t: Tab) => { if (t === tab) return; if (t === 'Live classes') router.push('/student/live'); else if (setTab) setTab(t); else router.push(`/student?tab=${t}`); };
  return (
    <>
      <div className="row noprint"><div className="who">{s.photo && <img className="px" src={img(s.photo, 'c_fill,g_face,w_200,h_200')} alt="" />}<div><h1>{s.name}</h1><p>Class {s.class}{s.division && `, ${s.division}`}{s.stream && `, ${s.stream}`}, roll number {s.roll_no}</p></div></div><form action={studentLogout}><button className="btn plain">Log out</button></form></div>
      <div className="tabs noprint" role="tablist" aria-label="Student panel" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const all = [...e.currentTarget.querySelectorAll('button')], n = all[(all.indexOf(document.activeElement as HTMLButtonElement) + d + all.length) % all.length]; n?.focus(); }}>{TABS.map((t) => <button key={t} id={`t-${t}`} role="tab" aria-controls="tabpanel" aria-selected={tab === t} onClick={() => open(t)}>{t}{t === 'Live classes' && live && <i className="dot"><span className="sr"> (live now)</span></i>}</button>)}</div>
    </>
  );
}
