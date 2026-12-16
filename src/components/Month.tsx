'use client';
import { useState } from 'react';
import { day } from '@/lib/format';
export type CalItem = { key: string; title: string; kind: string; from: string; to: string; cls?: string; details?: string };
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
/** A month grid, with the same entries listed below it. `tone` picks the square's colour. */
export default function Month({ items, today, status }: { items: CalItem[]; today: string; status?: Record<string, string> }) {
  const [[y, m], set] = useState(() => [Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1]);
  const go = (n: number) => { const d = new Date(Date.UTC(y, m + n, 1)); set([d.getUTCFullYear(), d.getUTCMonth()]); };
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const first = iso(y, m, 1), last = iso(y, m, count);
  const list = items.filter((i) => i.from <= last && i.to >= first).sort((a, b) => a.from.localeCompare(b.from));
  const name = new Date(Date.UTC(y, m, 1)).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const words: Record<string, string> = { P: 'Present', A: 'Absent', L: 'Late' };
  return (
    <div className="month">
      <div className="row"><h3 aria-live="polite">{name}</h3><div style={{ display: 'flex', gap: 8 }}><button type="button" className="btn plain" onClick={() => go(-1)}>Earlier</button><button type="button" className="btn plain" onClick={() => go(1)}>Later</button></div></div>
      <table><thead><tr>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <th key={d}>{d}</th>)}</tr></thead><tbody>
        {Array.from({ length: Math.ceil((lead + count) / 7) }, (_, w) => <tr key={w}>{Array.from({ length: 7 }, (_, i) => {
          const n = w * 7 + i - lead + 1; if (n < 1 || n > count) return <td key={i} className="off" />;
          const d = iso(y, m, n), on = list.filter((x) => x.from <= d && x.to >= d), st = status?.[d];
          return <td key={i} data-st={st} aria-current={d === today ? 'date' : undefined}><b>{n}</b>{st && <span className="st">{words[st]}</span>}{on.map((x) => <span key={x.key} className="ev" data-kind={x.kind} title={x.title}>{x.title}</span>)}</td>;
        })}</tr>)}</tbody></table>
      {!status && (list.length ? <ul className="agenda">{list.map((x) => <li key={x.key}><i data-kind={x.kind} /><div><b>{x.title}</b><br />{x.kind}{x.cls && `, Class ${x.cls}`}, {day(x.from)}{x.to !== x.from && ` to ${day(x.to)}`}{x.details && <p>{x.details}</p>}</div></li>)}</ul> : <p style={{ marginTop: 16 }}>Nothing planned this month.</p>)}
    </div>
  );
}
