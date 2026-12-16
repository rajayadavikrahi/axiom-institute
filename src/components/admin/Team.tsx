'use client';
import { useState } from 'react';
import { removeAdmin, resendInvite, savePerson, setRole, showPassword, type Invite } from '@/app/admin/actions';
import { keepsPassword, ROLE_NAMES, ROLE_NOTES, type Role } from '@/lib/roles';
import { Confirm, Modal, useSave } from './ui';

type Person = { id: number; name: string; email: string; role: Role; phone: string; subjects: string; classes: string; kept: boolean; active: boolean; invited: boolean | null; actions: number; last: string | null };
const ROLES = Object.keys(ROLE_NAMES) as Role[];
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';
const random = () => Array.from(crypto.getRandomValues(new Uint32Array(12)), (n) => LETTERS[n % LETTERS.length]).join('');
export default function Team({ me, rows, log }: { me: number; rows: Person[]; log: { id: number; who: string; what: string; t: string }[] }) {
  const s = useSave(), blank = { name: '', email: '', role: 'teacher', phone: '', subjects: '', classes: '', password: '' };
  const [add, setAdd] = useState<Person | 'new' | null>(null), [v, setV] = useState(blank), [del, setDel] = useState<Person | null>(null);
  const [card, setCard] = useState<{ name: string; email: string; role: Role; password: string } | null>(null), [copied2, setCopied2] = useState(false);
  const [link, setLink] = useState<{ name: string; url: string } | null>(null), [copied, setCopied] = useState(false);
  const show = (name: string, f: () => Promise<Invite>) => s.save(async () => { const r = await f(); if (r.ok) { setAdd(null); setCopied(false); if (r.link) setLink({ name, url: location.origin + r.link }); else if (v.password) { setCopied2(false); setCard({ name: v.name, email: v.email.trim().toLowerCase(), role: v.role as Role, password: v.password }); } setV(blank); } return r; });
  const reveal = (p: Person) => s.save(async () => { const r = await showPassword(p.id); if (r.ok) { setCopied2(false); setCard({ name: p.name, email: p.email, role: p.role, password: r.password }); } return r; });
  const cardText = card ? `AXIOM Institute ${ROLE_NAMES[card.role].toLowerCase()} login\n${typeof location === 'undefined' ? '' : location.origin}${card.role === 'teacher' ? '/teacher' : '/admin'}\nLogin: ${card.email}\nPassword: ${card.password}` : '';
  return (
    <>
      <div className="bar"><button className="btn" onClick={() => { s.clear(); setV({ ...blank, password: random() }); setAdd('new'); }}>Add person</button></div>
      {!add && !del && s.error && <div style={{ marginBottom: 18 }}>{s.error}</div>}
      <div className="panel flush"><table className="tbl"><thead><tr><th>Name</th><th>Login</th><th>Role</th><th className="n">Updates in 30 days</th><th>Last active</th><th><span className="sr">Actions</span></th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><b>{r.name}</b>{r.id === me && ' (you)'}{(r.subjects || r.classes) && <><br /><small>{[r.subjects, r.classes && `Class ${r.classes}`].filter(Boolean).join(', ')}</small></>}</td><td>{r.email}{r.phone && <><br />{r.phone}</>}</td>
        <td>{r.id === me ? ROLE_NAMES[r.role] : <select aria-label={`Role for ${r.name}`} style={{ minWidth: 150 }} disabled={s.busy} value={r.role} onChange={(e) => s.save(() => setRole(r.id, e.target.value))}>{ROLES.map((x) => <option key={x} value={x}>{ROLE_NAMES[x]}</option>)}</select>}</td>
        <td className="n">{r.actions}</td><td>{!r.active ? <span className="tag hot">{r.invited ? 'Invited, not joined' : 'Invite expired'}</span> : r.last ?? 'No updates yet'}</td>
        <td className="act">{r.id !== me && <>{r.kept && <button className="link" disabled={s.busy} onClick={() => reveal(r)}>Show password</button>}<button className="link" onClick={() => { s.clear(); setV({ name: r.name, email: r.email, role: r.role, phone: r.phone, subjects: r.subjects, classes: r.classes, password: '' }); setAdd(r); }}>Edit</button>{!keepsPassword(r.role) && <button className="link" disabled={s.busy} onClick={() => show(r.name, () => resendInvite(r.id))}>New login link</button>}<button className="link danger" onClick={() => { s.clear(); setDel(r); }}>Remove</button></>}</td></tr>)}</tbody></table></div>
      <div className="cols">
        <section className="panel"><h2>What each role can do</h2><dl className="facts" style={{ margin: '16px 0 0' }}>{ROLES.map((x) => <div key={x}><dt>{ROLE_NAMES[x]}</dt><dd style={{ fontSize: '1rem' }}>{ROLE_NOTES[x]}</dd></div>)}</dl></section>
        <section className="panel"><h2>Recent activity</h2>{log.length ? <div style={{ maxHeight: 420, overflowY: 'auto', marginTop: 12 }} tabIndex={0}><table className="tbl"><tbody>{log.map((l) => <tr key={l.id}><td><b>{l.who}</b><br />{l.what}</td><td className="n" style={{ whiteSpace: 'nowrap' }}>{l.t}</td></tr>)}</tbody></table></div> : <p style={{ marginTop: 10 }}>Changes your team makes will show here.</p>}</section>
      </div>
      <Modal open={!!add} onClose={() => setAdd(null)} label={add === 'new' ? 'Add person' : 'Edit person'}>{add && <form className="box" onSubmit={(e) => { e.preventDefault(); show(v.name, () => savePerson(add === 'new' ? null : add.id, v)); }}><h2>{add === 'new' ? 'Add person' : `Edit ${add.name}`}</h2>
        {add === 'new' && <label className="field"><span>Role</span><select value={v.role} onChange={(e) => setV({ ...v, role: e.target.value, password: keepsPassword(e.target.value) ? v.password || random() : '' })}>{ROLES.map((x) => <option key={x} value={x}>{ROLE_NAMES[x]}</option>)}</select><small>{ROLE_NOTES[v.role as Role]}</small></label>}
        <div className="two">
          <label className="field"><span>Name</span><input required maxLength={80} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>
          <label className="field"><span>{keepsPassword(v.role) ? 'Email or login ID' : 'Email, used to log in'}</span><input type={keepsPassword(v.role) ? 'text' : 'email'} autoCapitalize="none" spellCheck={false} maxLength={120} required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></label>
          <label className="field"><span>Phone</span><input type="tel" maxLength={30} value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></label>
          {v.role !== 'staff' && <label className="field"><span>Subjects</span><input maxLength={120} value={v.subjects} onChange={(e) => setV({ ...v, subjects: e.target.value })} /><small>For example Maths, Physics</small></label>}
          {v.role !== 'staff' && <label className="field"><span>Classes</span><input maxLength={120} value={v.classes} onChange={(e) => setV({ ...v, classes: e.target.value })} /><small>For example 11, 12</small></label>}
        </div>
        {keepsPassword(v.role) ? <label className="field"><span>{add === 'new' ? 'Password' : 'New password'}</span><div className="up"><input style={{ flex: 1, minWidth: 200 }} required={add === 'new'} minLength={10} maxLength={200} autoComplete="off" autoCapitalize="none" spellCheck={false} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /><button type="button" className="btn plain" onClick={() => setV({ ...v, password: random() })}>Random</button></div><small>{add === 'new' ? 'At least 10 characters. You can look it up here later.' : 'Leave empty to keep the current one. A new one logs them out everywhere.'}</small></label> : <p>{ROLE_NAMES[v.role as Role]}s choose their own password through a private link, so no one else can see it.</p>}
        {s.error}<div className="bar" style={{ margin: 0 }}><button className="btn" disabled={s.busy}>{add === 'new' ? 'Add person' : 'Save changes'}</button><button type="button" className="btn plain" onClick={() => setAdd(null)}>Cancel</button></div></form>}</Modal>
      <Modal open={!!card} onClose={() => setCard(null)} label="Login details">{card && <div className="box"><h2>Login for {card.name}</h2><pre className="pw" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', padding: 16 }}>{cardText}</pre><div className="bar" style={{ margin: 0 }}><button className="btn" onClick={() => navigator.clipboard.writeText(cardText).then(() => setCopied2(true))}>{copied2 ? 'Copied' : 'Copy details'}</button><button className="btn plain" onClick={() => setCard(null)}>Done</button></div></div>}</Modal>
      <Modal open={!!link} onClose={() => setLink(null)} label="Login link">{link && <div className="box"><h2>Send this link to {link.name}</h2><p>They’ll choose their own password. It works once and expires in 7 days. You won’t be able to see it again, but you can always make a new one.</p><input readOnly aria-label="Login link" value={link.url} onFocus={(e) => e.target.select()} /><div className="bar" style={{ margin: 0 }}><button className="btn" onClick={() => navigator.clipboard.writeText(link.url).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy link'}</button><button className="btn plain" onClick={() => setLink(null)}>Done</button></div></div>}</Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} busy={s.busy} error={s.error} action="Remove person" text={del ? `${del.name} will be logged out and can’t log in again. What they posted stays.` : ''} onYes={() => s.save(() => removeAdmin(del!.id), () => setDel(null))} />{s.toast}
    </>
  );
}
