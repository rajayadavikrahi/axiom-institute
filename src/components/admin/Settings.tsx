'use client';
import { useState } from 'react';
import { changePassword, saveSettings } from '@/app/admin/actions';
import type { Settings } from '@/lib/settings';
import { useSave } from './ui';

const F: [keyof Settings, string, string][] = [['phone', 'Phone', 'Shown in the contact section once filled in.'], ['whatsapp', 'WhatsApp number', 'Adds a WhatsApp button.'], ['email', 'Email', ''], ['timings', 'Opening hours', 'For example Monday to Saturday, 8 am to 9 pm'], ['address', 'Address', ''], ['banner', 'Announcement bar', 'One line at the top of every page. Leave empty to hide it.'], ['youtube', 'YouTube link', ''], ['instagram', 'Instagram link', '']];
export function SiteSettings({ initial }: { initial: Settings }) {
  const [v, setV] = useState(initial); const s = useSave();
  return <form className="panel" style={{ display: 'grid', gap: 18 }} onSubmit={(e) => { e.preventDefault(); s.save(() => saveSettings(v)); }}><h2>Website details</h2><div className="two">{F.map(([k, l, h]) => <label className="field" key={k}><span>{l}</span><input maxLength={500} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />{h && <small>{h}</small>}</label>)}</div>{s.error}<div><button className="btn" disabled={s.busy}>Save settings</button></div>{s.toast}</form>;
}
export function Password({ seen }: { seen: boolean }) {
  const z = { current: '', password: '' }; const [v, setV] = useState(z); const s = useSave();
  return <form className="panel" style={{ display: 'grid', gap: 18 }} onSubmit={(e) => { e.preventDefault(); s.save(() => changePassword(v), () => setV(z)); }}><h2>Change your password</h2>{seen && <p>Your super admin can see this password, so don’t use one you use anywhere else.</p>}<div className="two"><label className="field"><span>Current password</span><input type="password" autoComplete="current-password" required value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} /></label><label className="field"><span>New password</span><input type="password" autoComplete="new-password" required minLength={10} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /><small>At least 10 characters.</small></label></div>{s.error}<div><button className="btn" disabled={s.busy}>Change password</button></div>{s.toast}</form>;
}
