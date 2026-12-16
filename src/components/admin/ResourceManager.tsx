'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { deleteRecord, discardFile, discardImage, importStudents, saveRecord } from '@/app/admin/actions';
import { RESOURCES, type Field, type Resource, type ResourceKey } from '@/lib/resources';
import { CLASSES, day, img, today } from '@/lib/format';
import { parseCsv, toCsv } from '@/lib/csv';
import { useBase, Confirm, FileInput, ImageInput, Modal, useSave } from './ui';

const r_file = (r: Row | null) => !!r?.file;
type Row = Record<string, any> & { id: number };
export default function ResourceManager({ k, rows, readOnly, defaults }: { k: ResourceKey; rows: Row[]; readOnly?: boolean; defaults?: Record<string, string> }) {
  const base = useBase();
  const res: Resource = RESOURCES[k];
  const [edit, setEdit] = useState<Row | 'new' | null>(null);
  const cancelEdit = useRef(() => {});
  const [del, setDel] = useState<Row | null>(null);
  const [find, setFind] = useState(''), [cls, setCls] = useState('');
  const { busy, save, error, toast, clear } = useSave();
  const [problem, setProblem] = useState('');
  const cols = res.fields.filter((f) => f.list), pic = res.fields.find((f) => f.type === 'image');
  const shown = useMemo(() => rows.filter((r) => (!cls || r.class === cls) && (!find || res.fields.some((f) => String(r[f.name] ?? '').toLowerCase().includes(find.toLowerCase())))), [rows, cls, find, res]);
  const title = (r: Row) => r.name || r.title || r.subject || `this ${res.one}`;
  const cell = (f: Field, r: Row) => f.type === 'checkbox' ? <span className={`tag ${r[f.name] ? 'on' : ''}`}>{r[f.name] ? 'Shown' : 'Hidden'}</span> : f.type === 'date' ? day(r[f.name]) : f.name === 'class' && !r.class ? 'Everyone' : r[f.name];
  const acts = (r: Row) => readOnly ? null : <>{r.file && <a className="link" href={`/files/${r.id}`} target="_blank">Open file</a>}<button className="link" onClick={() => { clear(); setEdit(r); }}>Edit</button><button className="link danger" onClick={() => { clear(); setDel(r); }}>Delete</button></>;

  async function readFile(file?: File) {
    if (!file) return; setProblem('');
    const list = parseCsv(await file.text());
    const need = ['name', 'class', 'roll_no', 'dob'].filter((h) => !list[0] || !(h in list[0]));
    if (need.length) return setProblem(`The file needs these column headings: ${need.join(', ')}. Download the template to see the layout.`);
    save(() => importStudents(list));
  }
  function download(data: Row[], name: string) {
    const f = res.fields.filter((x) => x.type !== 'image').map((x) => x.name);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + toCsv(f, data)], { type: 'text/csv' })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
  }
  return (
    <>
      <div className="bar">
        {rows.length > 0 && <input className="grow" type="search" aria-label={`Search ${res.title.toLowerCase()}`} placeholder="Search" value={find} onChange={(e) => setFind(e.target.value)} />}
        {res.filter && rows.length > 0 && <select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}><option value="">All classes</option>{CLASSES.map((c) => <option key={c} value={c}>Class {c}</option>)}</select>}
        {!readOnly && <button className="btn" onClick={() => { clear(); setEdit('new'); }}>Add {res.one}</button>}
        {k === 'students' && !readOnly && <>
          <label className="btn plain">Import CSV<input className="sr" type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => { readFile(e.target.files?.[0]); e.target.value = ''; }} /></label>
          <button className="link" onClick={() => download([], 'axiom-students-template.csv')}>Template</button>
          {rows.length > 0 && <button className="link" onClick={() => download(shown, 'axiom-students.csv')}>Export CSV</button>}
        </>}
        {k === 'students' && rows.length > 0 && <Link className="btn plain" href={`${base}/students/logins`}>Student passwords</Link>}
      </div>
      {problem && <p className="msg bad" role="alert" style={{ marginBottom: 18 }}>{problem}</p>}
      {!edit && !del && error && <div style={{ marginBottom: 18 }}>{error}</div>}
      {!rows.length ? <div className="panel empty"><h2>Nothing here yet</h2><p>{res.empty}</p></div>
        : !shown.length ? <div className="panel empty"><h2>No match</h2><p>Try a different search or class.</p></div>
        : k === 'gallery' ? <div className="tiles">{shown.map((r) => <figure key={r.id}><img src={img(r.image, 'c_fill,g_auto,w_500,h_375')} alt={r.title} loading="lazy" /><figcaption>{r.title || 'No caption'}<br />{cell(cols.at(-1)!, r)}<br />{acts(r)}</figcaption></figure>)}</div>
        : <div className="panel flush"><table className="tbl"><thead><tr>{pic && <th><span className="sr">Photo</span></th>}{cols.map((f) => <th key={f.name}>{f.label}</th>)}<th><span className="sr">Actions</span></th></tr></thead>
          <tbody>{shown.map((r) => <tr key={r.id}>{pic && <td><span className="thumb">{r[pic.name] ? <img className="thumb" src={img(r[pic.name], 'c_fill,g_face,w_100,h_100')} alt="" loading="lazy" /> : String(title(r))[0]}</span></td>}
            {cols.map((f) => <td key={f.name}>{k === 'students' && f.name === 'name' ? <Link href={`${base}/students/${r.id}`}>{r.name}</Link> : cell(f, r)}</td>)}<td className="act">{acts(r)}</td></tr>)}</tbody></table></div>}
      {shown.length > 0 && <p style={{ marginTop: 12 }}>{shown.length} of {rows.length} shown</p>}
      <Modal open={!!edit} onClose={() => cancelEdit.current()} label={edit === 'new' ? `Add ${res.one}` : `Edit ${res.one}`}>
        {edit && <Editor res={res} row={edit === 'new' ? null : edit} busy={busy} error={error} preset={cls} defaults={defaults} cancelRef={cancelEdit} onClose={() => setEdit(null)} onSave={(v) => save(() => saveRecord(k, edit === 'new' ? null : edit.id, v), () => setEdit(null))} />}
      </Modal>
      <Confirm open={!!del} onClose={() => setDel(null)} busy={busy} error={error} action={`Delete ${res.one}`} text={del ? `${title(del)} will be removed for good${k === 'students' ? ', along with their marks, attendance and fee records' : pic ? ', along with the stored image' : r_file(del) ? ', along with its file' : ''}. This can’t be undone.` : ''} onYes={() => save(() => deleteRecord(k, del!.id), () => setDel(null))} />
      {toast}
    </>
  );
}
function Editor({ res, row, busy, error, preset, defaults, cancelRef, onSave, onClose }: { res: Resource; row: Row | null; busy: boolean; error: React.ReactNode; preset: string; defaults?: Record<string, string>; cancelRef: React.RefObject<() => void>; onSave: (v: Record<string, string>) => void; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(res.fields.map((f) => [f.name, row ? String(row[f.name] ?? '') : f.name === 'class' && preset ? preset : defaults?.[f.name] ? defaults[f.name] : f.initial === 'today' ? today() : f.initial ?? ''])));
  const set = (n: string, x: string) => setV((o) => ({ ...o, [n]: x }));
  const pic = res.fields.find((f) => f.type === 'image')?.name;
  const cancel = () => { if (pic && v[pic] && v[pic] !== (row?.[pic] ?? '')) discardImage(v[pic]).catch(() => {}); if (v.file && v.file !== (row?.file ?? '')) discardFile(v.file).catch(() => {}); onClose(); };
  useEffect(() => { cancelRef.current = cancel; });
  return (
    <form className="box" onSubmit={(e) => { e.preventDefault(); onSave(v); }}>
      <h2>{row ? `Edit ${res.one}` : `Add ${res.one}`}</h2>
      <div className="two">{res.fields.map((f) => {
        if (f.type === 'image') return <ImageInput key={f.name} label={f.label} value={v[f.name]} saved={row?.[f.name] ?? ''} onChange={(x) => set(f.name, x)} />;
        if (f.type === 'file') return <FileInput key={f.name} label={f.label} hint={f.hint} value={v[f.name]} saved={row?.[f.name] ?? ''} onChange={(x) => set(f.name, x)} />;
        if (f.type === 'checkbox') return <label key={f.name} className="check full"><input type="checkbox" checked={v[f.name] === 'true'} onChange={(e) => set(f.name, String(e.target.checked))} />{f.label}</label>;
        const p = { value: v[f.name], required: f.required, onChange: (e: React.ChangeEvent<any>) => set(f.name, e.target.value) };
        return <label key={f.name} className={`field ${f.type === 'textarea' ? 'full' : ''}`}><span>{f.label}</span>
          {f.type === 'textarea' ? <textarea {...p} maxLength={4000} /> : f.type === 'select' ? <select {...p}>{!f.options!.some((o) => o.value === '') && <option value="">Choose</option>}{f.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
            : <input {...p} type={f.type ?? 'text'} maxLength={f.type === 'url' ? 1000 : f.max ?? 200} min={f.type === 'number' ? 0 : undefined} step={f.type === 'number' ? 'any' : undefined} />}
          {f.hint && <small>{f.hint}</small>}</label>;
      })}</div>
      {error}
      <div className="bar" style={{ margin: 0 }}><button className="btn" disabled={busy}>{busy ? 'Saving' : row ? 'Save changes' : `Add ${res.one}`}</button><button type="button" className="btn plain" onClick={cancel}>Cancel</button></div>
    </form>
  );
}
