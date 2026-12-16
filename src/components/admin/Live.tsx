'use client';
import { useState } from 'react';
import { setLive, setWatchers } from '@/app/admin/actions';
import { CLASSES, clock12, day } from '@/lib/format';
import { Confirm, Modal, useSave } from './ui';

type Row = { id: number; title: string; class: string; subject: string; teacher: string; starts_on: string; starts: string; link: string; state: string };
/** Classes that are on now or coming up, with one button for the next step. */
export function LiveDesk({ rows }: { rows: Row[] }) {
  const s = useSave(), [go, setGo] = useState<Row | null>(null), [end, setEnd] = useState<Row | null>(null), [link, setLink] = useState('');
  return (
    <section className="panel"><div className="row"><h2>On now and coming up</h2><a className="btn plain" href="https://studio.youtube.com/channel/UCDaIHr9EdfXfnFYrngWh3nA/livestreaming" target="_blank" rel="noopener noreferrer">Open YouTube Studio</a></div>
      {rows.length ? <div className="scroll"><table className="tbl"><tbody>{rows.map((r) => <tr key={r.id}><td>{r.state === 'Live now' ? <span className="tag hot">Live now</span> : <>{day(r.starts_on)}{r.starts && <><br />{clock12(r.starts)}</>}</>}</td><td><b>{r.title}</b><br />Class {r.class}, {r.subject}{r.teacher && ` with ${r.teacher}`}</td><td className="act">{r.state === 'Live now' ? <button className="btn danger" onClick={() => { s.clear(); setEnd(r); }}>End class</button> : <button className="btn" onClick={() => { s.clear(); setLink(r.link); setGo(r); }}>Start class</button>}</td></tr>)}</tbody></table></div>
        : <p style={{ marginTop: 10 }}>Nothing planned. Press “Add live class” below to plan one.</p>}
      <Modal open={!!go} onClose={() => setGo(null)} label="Start class">{go && <form className="box" onSubmit={(e) => { e.preventDefault(); s.save(() => setLive(go.id, 'Live now', link), () => setGo(null)); }}><h2>Start {go.title}</h2><p>First go live on YouTube with the video set to <b>Unlisted</b>. Then paste its link here. Class {go.class} will see it straight away.</p>
        <label className="field"><span>YouTube link</span><input type="url" required maxLength={1000} value={link} placeholder="https://youtube.com/live/…" onChange={(e) => setLink(e.target.value)} /></label>{s.error}
        <div className="bar" style={{ margin: 0 }}><button className="btn" disabled={s.busy}>{s.busy ? 'Checking the link' : 'Show to students now'}</button><button type="button" className="btn plain" onClick={() => setGo(null)}>Cancel</button></div></form>}</Modal>
      <Confirm open={!!end} onClose={() => setEnd(null)} busy={s.busy} error={s.error} action="End class" text={end ? `End the stream on YouTube too. ${end.title} will move to past recordings, where Class ${end.class} can watch it again.` : ''} onYes={() => s.save(() => setLive(end!.id, 'Recording'), () => setEnd(null))} />{s.toast}
    </section>
  );
}
type Watcher = { id: number; name: string; class: string; division: string; roll_no: string; can_watch: boolean };
export function Watchers({ rows }: { rows: Watcher[] }) {
  const s = useSave(), [cls, setCls] = useState(rows.find((r) => r.class === '12')?.class ?? rows[0]?.class ?? ''), [find, setFind] = useState('');
  const shown = rows.filter((r) => r.class === cls && (!find || `${r.name} ${r.roll_no}`.toLowerCase().includes(find.toLowerCase()))), on = shown.filter((r) => r.can_watch).length;
  return (
    <section style={{ marginTop: 40 }} id="access"><h2>Who can watch</h2><p style={{ margin: '6px 0 16px', maxWidth: '70ch' }}>New students can watch their own class from the start. Turn a student off and they lose live classes, recordings and unlisted lectures at once.</p>
      {s.error && <div style={{ marginBottom: 18 }}>{s.error}</div>}
      {!rows.length ? <div className="panel empty"><h2>No students yet</h2><p>Add students first, then choose who can watch.</p></div> : <>
        <div className="bar"><select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}>{CLASSES.filter((c) => rows.some((r) => r.class === c)).map((c) => <option key={c} value={c}>Class {c}</option>)}</select><input className="grow" type="search" aria-label="Search students" placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} />
          <button className="btn plain" disabled={s.busy || on === shown.length} onClick={() => s.save(() => setWatchers(shown.map((r) => r.id), true))}>Turn all on</button><button className="btn plain" disabled={s.busy || !on} onClick={() => s.save(() => setWatchers(shown.map((r) => r.id), false))}>Turn all off</button></div>
        {shown.length ? <div className="panel flush"><table className="tbl"><thead><tr><th>Roll</th><th>Student</th><th>Can watch</th></tr></thead><tbody>{shown.map((r) => <tr key={r.id}><td>{r.roll_no}{r.division && ` ${r.division}`}</td><td>{r.name}</td><td><label className="check"><input type="checkbox" checked={r.can_watch} disabled={s.busy} onChange={(e) => { const x = e.target.checked; s.save(() => setWatchers([r.id], x)); }} />{r.can_watch ? 'On' : 'Off'}<span className="sr"> for {r.name}</span></label></td></tr>)}</tbody></table></div> : <p>No student matches.</p>}
        <p>{on} of {shown.length} can watch</p></>}
      {s.toast}
    </section>
  );
}
