'use client';
import { useState } from 'react';
import type { Lecture } from '@/lib/youtube';
import { useChoice } from './Choice';
import { PlayGlyph } from './Icon';

const LANGS = ['English', 'Hindi', 'Marathi'];
const SCHOOL = { Subjects: ['Maths 1 and 2', 'Science 1 and 2'] };
const JUNIOR = { Science: ['Physics', 'Chemistry', 'Maths', 'Biology'], Commerce: ['Book-keeping and Accountancy', 'Economics', 'Organisation of Commerce (OCM)', 'Secretarial Practice (SP)', 'Maths for Commerce'] };
type Stop = { id: string; mr: string; en: string; title: string; about: string; sets: Record<string, string[]>; langs?: boolean };
const STOPS: Stop[] = [
  { id: '9', mr: 'नववी', en: 'Class 9', title: 'Class 9', about: 'Class 10 is built on these chapters. Get them clear now and the board year feels lighter.', sets: SCHOOL, langs: true },
  { id: '10', mr: 'दहावी', en: 'Class 10', title: 'Class 10', about: 'Your SSC board year. We teach each chapter from its basics, then practise how to write the answer.', sets: SCHOOL, langs: true },
  { id: '11', mr: 'अकरावी', en: 'Class 11', title: 'Class 11', about: 'Here the line splits: choose Science or Commerce. For Science, about 20% of MHT-CET comes from this year.', sets: JUNIOR, langs: true },
  { id: '12', mr: 'बारावी', en: 'Class 12', title: 'Class 12', about: 'Your HSC board year. For Science, about 80% of MHT-CET comes from these same chapters.', sets: JUNIOR, langs: true },
  { id: 'MHT-CET', mr: 'सीईटी', en: 'MHT-CET', title: 'MHT-CET', about: 'The entrance exam for engineering and pharmacy colleges in Maharashtra. Clear concepts first, then speed.', sets: { 'PCM group': ['Physics', 'Chemistry', 'Maths'], 'PCB group': ['Physics', 'Chemistry', 'Biology'] } },
];

/** A Mumbai local, with a cab at each end like the real ones. */
function Train() {
  const coach = (x: number) => <g key={x} transform={`translate(${x} 0)`}><rect x="1" y="6" width="108" height="42" rx="4" fill="#f7f9ff" /><rect x="1" y="31" width="108" height="9" fill="#f5b81c" />{[7, 46, 85].map((d) => <rect key={d} x={d} y="13" width="17" height="35" rx="2" fill="#0a2350" />)}{[28, 37, 67, 76].map((w) => <rect key={w} x={w} y="14" width="6.500" height="12" rx="1.500" fill="#7db2fb" />)}{[16, 34, 76, 94].map((c) => <circle key={c} cx={c} cy="51" r="6" fill="#0a2350" stroke="#9db8e6" strokeWidth="2" />)}<path d="M8 48h94" stroke="#0a2350" strokeWidth="4" /></g>;
  return (
    <svg className="train" viewBox="-18 -8 366 66" aria-hidden="true">
      <path d="M96 6l8-12h22l8 12M110-6h10" fill="none" stroke="#0a2350" strokeWidth="2.500" />
      <path d="M2 6C-9 8-15 22-16 48H2zM328 6c11 2 17 16 18 42h-18z" fill="#f5b81c" /><path d="M-1 13c-6 2-9 8-10.500 16H-1zM331 13c6 2 9 8 10.500 16H331z" fill="#0a2350" />
      <circle cx="-9" cy="40" r="3" fill="#fff" /><circle cx="339" cy="40" r="3" fill="#fff" />
      {[0, 110, 220].map(coach)}
    </svg>
  );
}

export default function Route({ lectures, children }: { lectures: Lecture[]; children: React.ReactNode }) {
  const { cls, setCls, setPlay } = useChoice();
  const at = Math.max(0, STOPS.findIndex((s) => s.id === (cls || '10'))), stop = STOPS[at], names = Object.keys(stop.sets);
  const [pick, setPick] = useState('Science'), set = names.includes(pick) ? pick : names[0];
  const film = lectures.find((l) => l.cls === (stop.id === 'MHT-CET' ? '12' : stop.id) && (stop.id !== 'MHT-CET' || ['Physics', 'Chemistry', 'Maths', 'Biology'].includes(l.subject)));
  return (
    <>
      <section className="hero"><img className="scene" src="/scene.svg" alt="" />
        <div className="wrap copy">{children}</div>
        <div className="wrap line" role="group" aria-label="Choose your class" style={{ '--x': `${at * 20 + 10}%` } as React.CSSProperties}>
          {STOPS.map((s, i) => <button key={s.id} type="button" className="stop" aria-pressed={i === at} aria-controls="stop" onClick={() => setCls(s.id)}><span className="board"><span lang="mr">{s.mr}</span><b>{s.en}</b></span></button>)}
          <Train />
        </div>
      </section>
      <section className="platform" id="courses"><div className="wrap" id="stop" aria-live="polite">
        <div className="about"><h2>{stop.title}</h2><p>{stop.about}</p><a className="btn" href="#contact" onClick={() => setCls(stop.id)}>Ask about {stop.en}</a></div>
        <div className="learn">
          {names.length > 1 ? <div className="seg2" role="group" aria-label="Stream">{names.map((n) => <button key={n} type="button" aria-pressed={n === set} onClick={() => setPick(n)}>{n}</button>)}</div> : <h3>What you’ll study</h3>}
          <ul key={stop.id + set}>{stop.sets[set].map((x) => <li key={x}>{x}</li>)}</ul>
          {stop.langs && <p><b>Languages:</b> {LANGS.join(', ')}</p>}
          {stop.id === 'MHT-CET' && <p><a href="#cet">See how the paper works</a></p>}
        </div>
        {film && <a className="film" href="#lectures" onClick={() => { setCls(stop.id); setPlay(film.id); }}><span className="shot"><img src={`https://i.ytimg.com/vi/${film.id}/mqdefault.jpg`} alt="" width="320" height="180" /><i><PlayGlyph /></i></span><b>Watch a free lecture</b><span>{film.title}</span></a>}
      </div></section>
    </>
  );
}
