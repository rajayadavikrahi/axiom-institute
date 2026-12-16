/** One column per month, showing the share of marked days the student came. Hover or tap a column for the day counts. */
export default function AttendanceChart({ rows }: { rows: { day: string; status: string }[] }) {
  const months = [...new Set(rows.map((r) => r.day.slice(0, 7)))].sort().slice(-12).map((m) => {
    const d = rows.filter((r) => r.day.startsWith(m)), n = (s: string) => d.filter((r) => r.status === s).length;
    return { m, label: new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' }), year: m.slice(0, 4), all: d.length, late: n('L'), away: n('A'), pct: ((d.length - n('A')) / d.length) * 100 };
  });
  return (
    <div className="cols12" role="list" aria-label="Attendance by month">
      <div className="lines" aria-hidden="true">{[0, 50, 100].map((n) => <span key={n} style={{ bottom: `${n}%` }}><small>{n}%</small></span>)}</div>
      {months.map((x) => <div key={x.m} role="listitem" tabIndex={0} aria-label={`${x.label} ${x.year}: ${Math.round(x.pct)}%, came ${x.all - x.away} of ${x.all} days, late ${x.late}`}><div className="col"><i style={{ height: `${x.pct}%` }}><b>{Math.round(x.pct)}%</b></i></div><span>{x.label}</span><p className="tip" aria-hidden="true"><b>{x.label} {x.year}</b><br />Came {x.all - x.away} of {x.all} days<br />Late {x.late}, absent {x.away}</p></div>)}
    </div>
  );
}
