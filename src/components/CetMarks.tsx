'use client';
import { useState } from 'react';
const GROUPS = {
  PCM: [['Maths', 50, 2, 'a'], ['Physics', 50, 1, 'b'], ['Chemistry', 50, 1, 'c']],
  PCB: [['Biology', 100, 1, 'a'], ['Physics', 50, 1, 'b'], ['Chemistry', 50, 1, 'c']],
} as const;
/** Slide how many answers you'd get right, and see the marks add up out of 200. */
export default function CetMarks() {
  const [g, setG] = useState<keyof typeof GROUPS>('PCM'), [right, setRight] = useState([30, 30, 30]);
  const rows = GROUPS[g], marks = rows.map(([, , each], i) => right[i] * each), total = marks.reduce((a, b) => a + b, 0);
  return (
    <div className="cet">
      <div className="row"><h3>Try your score</h3><div className="seg2" role="group" aria-label="Group">{(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((k) => <button key={k} type="button" aria-pressed={g === k} onClick={() => { setG(k); setRight([k === 'PCB' ? 60 : 30, right[1], right[2]]); }}>{k}</button>)}</div></div>
      <p className="total"><b>{total}</b> out of 200 marks</p>
      <div className="sumbar" aria-hidden="true">{rows.map(([n, , , c], i) => <i key={n} data-c={c} style={{ width: `${marks[i] / 2}%` }} />)}</div>
      {rows.map(([n, max, each, c], i) => <label key={n} className="slide"><span><i data-c={c} /><b>{n}</b><span>{right[i]} of {max} right, {marks[i]} marks</span></span><input type="range" min={0} max={max} value={right[i]} onChange={(e) => setRight(right.map((v, x) => (x === i ? +e.target.value : v)))} /><small>{each === 2 ? '2 marks' : '1 mark'} for each right answer</small></label>)}
    </div>
  );
}
