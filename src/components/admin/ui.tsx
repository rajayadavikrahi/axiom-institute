'use client';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { canView, home, type Role, type Section } from '@/lib/roles';
import { discardFile, discardImage, getFileTicket, getUploadTicket, logout, type Result } from '@/app/admin/actions';
import { img } from '@/lib/format';

const LINKS: ([string, string, Section?] | null)[] = [['/admin', 'Today'], ['/admin/students', 'Students', 'students'], ['/admin/exams', 'Exams and marks', 'exams'], ['/admin/attendance', 'Attendance', 'attendance'], ['/admin/progress', 'Progress', 'progress'], ['/admin/fees', 'Fees', 'fees'], null, ['/admin/live', 'Live classes', 'live'], ['/admin/materials', 'Study posts', 'materials'], ['/admin/timetable', 'Timetable', 'timetable'], ['/admin/calendar', 'Calendar', 'calendar'], ['/admin/notices', 'Notices', 'notices'], null, ['/admin/enquiries', 'Enquiries', 'enquiries'], ['/admin/teachers', 'Teachers', 'teachers'], ['/admin/toppers', 'Toppers', 'toppers'], ['/admin/gallery', 'Images', 'gallery'], null, ['/admin/team', 'Team and roles', 'team'], ['/admin/settings', 'Settings']];
/** Teachers use the same screens under /teacher. */
export const useBase = () => (usePathname().startsWith('/teacher') ? '/teacher' : '/admin');
export function Side({ name, role }: { name: string; role: Role }) {
  const path = usePathname(), base = home(role);
  return (
    <nav className="side" aria-label="Admin">
      <Link className="brand" href={base}><img src="/logo.svg" alt="AXIOM" width="46" height="46" /><span>AXIOM<small>{role === 'teacher' ? 'Teacher' : 'Admin'}</small></span></Link>
      {LINKS.filter((l) => !l?.[2] || canView(role, l[2])).filter((l, i, all) => l || all[i - 1]).map((l) => l && ([l[0].replace('/admin', base), l[1]] as const)).map((l, i) => l ? <Link key={l[0]} href={l[0]} aria-current={(l[0] === base ? path === l[0] : path.startsWith(l[0])) ? 'page' : undefined}>{l[1]}</Link> : <hr key={i} />)}
      <a href="/docs" target="_blank">How to use</a>
      <a href="/" target="_blank">View website</a>
      <span className="push">{name}</span>
      <form action={logout}><button>Log out</button></form>
    </nav>
  );
}

/** Runs a server action, shows what happened, and refreshes the page data. */
export function useSave() {
  const [busy, go] = useTransition();
  const [note, setNote] = useState<Result | null>(null);
  const router = useRouter();
  useEffect(() => { if (!note?.ok) return; const t = setTimeout(() => setNote(null), 3500); return () => clearTimeout(t); }, [note]);
  const save = useCallback((fn: () => Promise<Result>, done?: (r: Result & { ok: true }) => void) => go(async () => {
    setNote(null);
    let r: Result;
    try { r = await fn(); } catch (e: any) { if (String(e?.digest ?? '').startsWith('NEXT_')) throw e; r = { ok: false, error: 'Could not reach the server. Check your connection and try again.' }; }
    setNote(r);
    if (r.ok) { done?.(r); router.refresh(); }
  }), [router]);
  return { busy, save, clear: () => setNote(null), error: note && !note.ok ? <p className="msg bad" role="alert">{note.error}</p> : null, toast: <div role="status">{note?.ok && <p className="toast">{note.message}</p>}</div> };
}
export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} aria-label={label} onCancel={(e) => { if (e.target !== ref.current) return; e.preventDefault(); onClose(); }}>{open && children}</dialog>;
}
export function Confirm({ text, action, open, onClose, onYes, busy, error }: { text: string; action: string; open: boolean; onClose: () => void; onYes: () => void; busy: boolean; error?: React.ReactNode }) {
  return <Modal open={open} onClose={onClose} label={action}><div className="box"><h2>{action}?</h2><p>{text}</p>{error}<div className="bar" style={{ margin: 0 }}><button className="btn danger" disabled={busy} onClick={onYes}>{action}</button><button className="btn plain" onClick={onClose}>Keep it</button></div></div></Modal>;
}
export function ImageInput({ value, onChange, label, saved }: { value: string; onChange: (id: string) => void; label: string; saved: string }) {
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);
  async function pick(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setState('Choose an image file, such as JPG or PNG.');
    if (file.size > 10_000_000) return setState('That image is over 10 MB. Choose a smaller one.');
    setBusy(true); setState('Uploading');
    try {
      const t = await getUploadTicket(), body = new FormData();
      for (const [k, v] of Object.entries(t.fields)) body.append(k, v);
      body.append('file', file);
      const r = await fetch(t.url, { method: 'POST', body }), j = await r.json();
      if (!r.ok) throw new Error(j?.error?.message);
      if (value && value !== saved) discardImage(value).catch(() => {});
      onChange(j.public_id); setState('');
    } catch { setState('The upload failed. Check your connection and try again.'); }
    setBusy(false);
  }
  return (
    <div className="field full"><span>{label}</span><div className="up">
      {value && <img src={img(value, 'c_fill,g_auto,w_200,h_200')} alt="" />}
      <label className="btn plain">{busy ? 'Uploading' : value ? 'Change image' : 'Choose image'}<input className="sr" type="file" accept="image/*" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} /></label>
      {value && <button type="button" className="link danger" onClick={() => { if (value !== saved) discardImage(value).catch(() => {}); onChange(''); }}>Remove</button>}
    </div>{state && state !== 'Uploading' && <small role="alert" style={{ color: 'var(--bad)' }}>{state}</small>}</div>
  );
}

export function FileInput({ value, onChange, label, hint, saved }: { value: string; onChange: (id: string) => void; label: string; hint?: string; saved: string }) {
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);
  const drop = () => { if (value && value !== saved) discardFile(value).catch(() => {}); };
  async function pick(file?: File) {
    if (!file) return;
    if (file.size > 10_000_000) return setState('That file is over 10 MB. Share it as a Google Drive link instead.');
    setBusy(true); setState('');
    try {
      const t = await getFileTicket(file.name.split('.').pop()!.toLowerCase());
      if (!t) { setBusy(false); return setState('Choose a PDF, Word, PowerPoint or image file.'); }
      const body = new FormData();
      for (const [k, v] of Object.entries(t.fields)) body.append(k, v);
      body.append('file', file);
      const r = await fetch(t.url, { method: 'POST', body });
      if (!r.ok) throw new Error();
      drop(); onChange((await r.json()).public_id);
    } catch { setState('The upload failed. Check your connection and try again.'); }
    setBusy(false);
  }
  return <div className="field full"><span>{label}</span><div className="up">{value && <span className="tag on">{value.split('.').pop()!.toUpperCase()} attached</span>}<label className="btn plain">{busy ? 'Uploading' : value ? 'Change file' : 'Choose file'}<input className="sr" type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} /></label>{value && <button type="button" className="link danger" onClick={() => { drop(); onChange(''); }}>Remove</button>}</div>{state ? <small role="alert" style={{ color: 'var(--bad)' }}>{state}</small> : hint && <small>{hint}</small>}</div>;
}
