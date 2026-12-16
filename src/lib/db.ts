import 'server-only';
import pg from 'pg';

pg.types.setTypeParser(1082, (v) => v); // dates stay YYYY-MM-DD
pg.types.setTypeParser(1700, Number);
pg.types.setTypeParser(20, Number);

const g = globalThis as unknown as { axiomPool?: pg.Pool };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  return (g.axiomPool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL.replace('sslmode=require', 'sslmode=verify-full'), max: 5, idleTimeoutMillis: 10_000 }));
}
export async function q<T = Record<string, any>>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await pool().query(text, params)).rows as T[];
}
export async function tx<T>(fn: (query: (text: string, params?: unknown[]) => Promise<any[]>) => Promise<T>): Promise<T> {
  const c = await pool().connect();
  try {
    await c.query('begin');
    const out = await fn(async (t, p = []) => (await c.query(t, p)).rows);
    await c.query('commit');
    return out;
  } catch (e) { await c.query('rollback'); throw e; } finally { c.release(); }
}
/** Counts an attempt. Returns false when the key is over its limit. */
export async function allow(key: string, max: number, minutes: number) {
  const [r] = await q(`insert into rate_limits (key, hits, reset_at) values ($1, 1, now() + make_interval(mins => $2))
    on conflict (key) do update set hits = case when rate_limits.reset_at < now() then 1 else rate_limits.hits + 1 end,
    reset_at = case when rate_limits.reset_at < now() then excluded.reset_at else rate_limits.reset_at end returning hits`, [key, minutes]);
  return r.hits <= max;
}
