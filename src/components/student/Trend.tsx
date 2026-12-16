'use client';
import { useState } from 'react';
import { day } from '@/lib/format';
/** Percentage in each exam, oldest to newest. The same numbers are in the result sheets below it. */
export default function Trend({ points }: { points: { name: string; on: string; pct: number }[] }) {
  const [at, setAt] = useState<number | null>(null);
  const x = (i: number) => (points.length === 1 ? 50 : 4 + (i / (points.length - 1)) * 92), last = points.length - 1;
  return (
    <figure className="trend" aria-label={`Marks in each exam: ${points.map((p) => `${p.name} ${Math.round(p.pct)}%`).join(', ')}`}>
      <div className="plot" onPointerLeave={() => setAt(null)}>
        {[0, 50, 100].map((n) => <span key={n} className="gl" style={{ bottom: `${n}%` }}><small>{n}%</small></span>)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={points.map((p, i) => `${x(i)},${100 - p.pct}`).join(' ')} fill="none" stroke="#2456c7" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>
        {points.map((p, i) => <button key={i} type="button" style={{ left: `${x(i)}%`, bottom: `${p.pct}%` }} aria-label={`${p.name}, ${day(p.on)}: ${Math.round(p.pct)}%`} onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}><i />{i === last && at === null && <b>{Math.round(p.pct)}%</b>}</button>)}
        {at !== null && <div className="tip" style={{ left: `${Math.min(84, Math.max(16, x(at)))}%`, bottom: `calc(${points[at].pct > 70 ? points[at].pct - 4 : points[at].pct}% + 14px)`, translate: points[at].pct > 70 ? '-50% calc(100% + 32px)' : '-50% 0' }}><b>{Math.round(points[at].pct)}%</b> {points[at].name}<br />{day(points[at].on)}</div>}
      </div>
      <div className="xl"><span>{points[0].name}</span>{last > 0 && <span>{points[last].name}</span>}</div>
    </figure>
  );
}
