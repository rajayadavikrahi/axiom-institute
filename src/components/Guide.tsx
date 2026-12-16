'use client';
import { useEffect, useState } from 'react';
import { PlayGlyph } from './Icon';
import { GUIDES, WHO, type Draw, type Guide as G, type Who } from '@/data/guides';

const Hand = () => <svg className="hand" viewBox="0 0 24 28" aria-hidden="true"><path d="M8 15V4.500a2.200 2.200 0 0 1 4.400 0V12l6.600 1.300c1.900.4 3.200 2 3 4l-.6 5c-.3 2.300-2.200 3.900-4.500 3.900h-4.400c-1.500 0-2.900-.7-3.800-1.900l-5.500-7.200c-1.200-1.700 1-3.700 2.600-2.500z" fill="#fff" stroke="#0a2350" strokeWidth="2" strokeLinejoin="round" /></svg>;
/** A little drawing of the real screen. The words beside it say the same thing, so it is hidden from screen readers. */
function Screen({ d }: { d: Draw }) {
  const hit = (t: string) => (d.tap === t ? <Hand /> : null);
  return (
    <div className="mini" aria-hidden="true">
      <div className="addr"><i /><i /><i /><span>{d.url?.startsWith('studio') ? d.url : `axiominstitute${d.url && d.url !== '/' ? d.url : ''}`}</span></div>
      <div className={`in ${d.menu ? 'has' : ''}`}>
        {d.menu && <div className="m"><u /><b>{d.menu}{!d.tap && <Hand />}</b><u /><u /></div>}
        <div className="b">
          {d.tab && <div className="tb"><u /><b>{d.tab}<Hand /></b><u /></div>}
          {d.tags?.map((t) => <span className="tg" key={t}>{t}</span>)}
          {d.video && <div className="v">{d.video === 'live' ? <em>LIVE</em> : null}<PlayGlyph /></div>}
          {d.fields?.map(([l, v]) => <p className="f" key={l}><small>{l}</small><span>{v}</span></p>)}
          {d.rows && <div className="r">{d.rows.map((r, i) => <p key={i}>{r.filter(Boolean).map((c, n) => <span key={n} className={d.tap === c ? 'on' : ''}>{c}{hit(c)}</span>)}</p>)}</div>}
          {d.buttons && <div className="bs">{d.buttons.map((t) => <span key={t} className={d.tap === t ? 'on' : ''}>{t}{hit(t)}</span>)}</div>}
          {!d.tab && !d.tags && !d.video && !d.fields && !d.rows && !d.buttons && <><s /><s /><s /></>}
        </div>
      </div>
    </div>
  );
}
function One({ g }: { g: G }) {
  return (
    <details id={g.id} className="guide">
      <summary><span>{g.title}</span><small>{g.only ?? `${g.steps.length} steps`}</small></summary>
      <ol className="steps">{g.steps.map((s, i) => <li key={i}><Screen d={s.draw} /><p><b>{i + 1}</b><span>{s.say}</span></p></li>)}</ol>
      {g.know && <div className="know"><h4>Good to know</h4><ul>{g.know.map((k) => <li key={k}>{k}</li>)}</ul></div>}
    </details>
  );
}
export default function Guide() {
  const [who, setWho] = useState<Who | ''>(''), [find, setFind] = useState('');
  useEffect(() => {
    const open = () => { const id = location.hash.slice(1), g = GUIDES.find((x) => x.id === id); if (!g) return; setWho(''); setFind(''); setTimeout(() => { const el = document.getElementById(id) as HTMLDetailsElement | null; if (el) { el.open = true; el.scrollIntoView({ behavior: 'instant' }); } }, 60); };
    open(); addEventListener('hashchange', open); return () => removeEventListener('hashchange', open);
  }, []);
  const word = find.trim().toLowerCase();
  const shown = GUIDES.filter((g) => (!who || g.who.includes(who)) && (!word || [g.title, g.group, ...g.steps.map((s) => s.say), ...(g.know ?? [])].join(' ').toLowerCase().includes(word)));
  const groups = [...new Set(shown.map((g) => g.group))];
  return (
    <>
      <div className="picks who-am" role="group" aria-label="Who are you?"><button type="button" aria-pressed={!who} onClick={() => setWho('')}>Everyone</button>{(Object.keys(WHO) as Who[]).map((w) => <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)}>{WHO[w]}</button>)}</div>
      <label className="field" style={{ maxWidth: 460 }}><span>What do you want to do?</span><input type="search" value={find} placeholder="Try: password, result, live" onChange={(e) => setFind(e.target.value)} /></label>
      {groups.map((n) => <section key={n} className="shelf"><h2>{n}</h2>{shown.filter((g) => g.group === n).map((g) => <One key={g.id} g={g} />)}</section>)}
      {!shown.length && <p className="lead">Nothing matches. Try a shorter word, or choose Everyone.</p>}
    </>
  );
}
