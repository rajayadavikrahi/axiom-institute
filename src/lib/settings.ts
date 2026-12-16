import 'server-only';
import { q } from './db';
export const DEFAULTS = {
  address: 'Nandivali, Kalyan East, Mumbai, Maharashtra', phone: '', whatsapp: '', email: '', timings: '', instagram: '',
  youtube: 'https://www.youtube.com/@AXIOMINSTITUTE-A5', banner: '',
};
export type Settings = typeof DEFAULTS;
export async function getSettings(): Promise<Settings> {
  const rows = await q('select key, value from settings');
  const out = { ...DEFAULTS };
  for (const r of rows) if (r.key in out) out[r.key as keyof Settings] = r.value;
  return out;
}
