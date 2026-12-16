/** Reads CSV with quoted fields. Headings are lowercased with spaces as underscores; DD/MM/YYYY dates become YYYY-MM-DD. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [[]]; let cell = '', quoted = false;
  const t = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1)!.push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1)!.push(cell); cell = ''; rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell);
  const heads = (rows.shift() ?? []).map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return rows.filter((r) => r.some((c) => c.trim())).map((r) => Object.fromEntries(heads.map((h, i) => {
    const v = (r[i] ?? '').trim().replace(/^'(?=[=+\-@])/, ''), d = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(v);
    return [h, d && (h === 'dob' || h === 'admitted_on') ? `${d[3]}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : v];
  })));
}
/** Cells that a spreadsheet would run as a formula get a leading apostrophe. */
export function toCsv(heads: string[], rows: Record<string, unknown>[]) {
  const esc = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [heads.join(','), ...rows.map((r) => heads.map((h) => esc(r[h])).join(','))].join('\n');
}
