export const CLASSES = ['5', '6', '7', '8', '9', '10', '11', '12'];
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CLOUD = 'dx6yj35g';
export const img = (id: string, t = 'c_limit,w_1200') => `https://res.cloudinary.com/${CLOUD}/image/upload/${t},f_auto,q_auto/${id}`;
export const day = (d?: string | null) => d ? new Date(`${d.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const clock12 = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const num = (n: number) => String(Math.round(n * 100) / 100);

export type Mark = { subject: string; max: number; pass: number; score: number | null; absent: boolean };
/** Totals for one student's exam. Absent counts as zero; marks not yet entered leave the result incomplete. */
export function tally(marks: Mark[]) {
  const max = marks.reduce((a, m) => a + m.max, 0);
  const total = marks.reduce((a, m) => a + (m.absent ? 0 : m.score ?? 0), 0);
  const complete = marks.length > 0 && marks.every((m) => m.absent || m.score !== null);
  const passed = complete && marks.every((m) => !m.absent && (m.score ?? 0) >= m.pass);
  const percent = max ? (total / max) * 100 : 0;
  const grade = !complete ? 'Incomplete' : !passed ? 'Needs improvement' : percent >= 75 ? 'Distinction' : percent >= 60 ? 'First class' : percent >= 45 ? 'Second class' : 'Pass';
  return { max, total, percent, complete, passed, grade };
}
