'use client';
import { useEffect, useState } from 'react';
import { useChoice } from './Choice';
import { PlayGlyph } from './Icon';
import type { Lecture } from '@/lib/youtube';

const line = (l: Lecture) => [l.cls && `Class ${l.cls}`, l.subject].filter(Boolean).join(' ') + (l.teacher ? ` with ${l.teacher}` : '');
export default function Lectures({ all }: { all: Lecture[] }) {
  const classes = [...new Set(all.map((l) => l.cls).filter(Boolean))].sort((a, b) => +a - +b);
  const [cls, setCls] = useState('');
  const [now, setNow] = useState(all[0]);
  const [playing, setPlaying] = useState(false);
  const shown = cls ? all.filter((l) => l.cls === cls) : all;
  // Follow the class picked on the route, and play the lecture opened from there.
  const choice = useChoice();
  useEffect(() => { if (!choice.cls) return; const c = classes.includes(choice.cls) ? choice.cls : ''; setCls(c); if (!choice.play && !playing) setNow(all.find((l) => !c || l.cls === c)!); }, [choice.cls]); // eslint-disable-line
  useEffect(() => { const l = all.find((x) => x.id === choice.play); if (l) { setNow(l); setPlaying(true); } }, [choice.play, all]);
  const pick = (c: string) => { setCls(c); if (!playing) setNow(all.find((l) => !c || l.cls === c)!); };
  return (
    <>
      <div className="picks" role="group" aria-label="Choose a class">
        <button type="button" aria-pressed={!cls} onClick={() => pick('')}>Newest</button>
        {classes.map((c) => <button key={c} type="button" aria-pressed={cls === c} onClick={() => pick(c)}>Class {c}</button>)}
      </div>
      <div className="player">
        <div className="stage">
          {playing
            ? <div className="view"><iframe key={now.id} src={`https://www.youtube-nocookie.com/embed/${now.id}?autoplay=1&rel=0`} title={now.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
            : <button type="button" className="view" onClick={() => setPlaying(true)} aria-label={`Play ${now.title}`}><img src={`https://i.ytimg.com/vi/${now.id}/hqdefault.jpg`} alt="" /><span className="btn play"><PlayGlyph />Play</span></button>}
          <div className="info"><h3>{now.title}</h3><p>{line(now)}{now.length && `, ${now.length}`}</p></div>
        </div>
        <ul className="list" aria-label="Lectures" tabIndex={0}>
          {shown.map((l) => (
            <li key={l.id}><button type="button" aria-current={l.id === now.id} onClick={() => { setNow(l); setPlaying(true); }}>
              <img src={`https://i.ytimg.com/vi/${l.id}/mqdefault.jpg`} alt="" loading="lazy" width="112" height="63" />
              <span><b>{l.title}</b><small>{line(l)}</small></span>
            </button></li>
          ))}
        </ul>
      </div>
    </>
  );
}
