import 'server-only';
import known from '@/data/lectures.json';
import { q } from './db';
import { youtubeId } from './resources';

export type Lecture = { id: string; title: string; cls: string; subject: string; teacher: string; length: string };
const FEED = 'https://www.youtube.com/feeds/videos.xml?channel_id=UCDaIHr9EdfXfnFYrngWh3nA';
const HIDE = new Set(['bEle2gHFRqI', 'dAITaHm1zyY', 'OrrDkDt5D7A', 'UXK4tTmL2Pk']); // a test upload and two clips under three minutes, and a Short

const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
function guess(id: string, raw: string): Lecture {
  const t = raw.toLowerCase();
  const subject = /math|p ?& ?c|permutation|straight line|algebra|geometry|trigo|integra|matri/.test(t) ? 'Maths' : /chem/.test(t) ? 'Chemistry' : /physic|rotational/.test(t) ? 'Physics' : /bio/.test(t) ? 'Biology' : /english/.test(t) ? 'English' : /science/.test(t) ? 'Science' : '';
  const teacher = /sana/.test(t) ? "Sana ma'am" : /pradeep/.test(t) ? 'Pradeep sir' : /ankit/.test(t) ? 'Ankit sir' : /\ba\.?k\b/.test(t) ? 'A.K. sir' : '';
  const title = raw.replace(/\*+/g, '').replace(/[\u{1F000}-\u{1FFFF}]/gu, '').replace(/\s*\|\|?\s*/g, ', ').replace(/[\s,]+$/, '').trim();
  return { id, title, cls: /\b(5|6|7|8|9|10|11|12) ?th\b/.exec(t)?.[1] ?? '', subject, teacher, length: '' };
}
/** Says what is wrong with a video, if YouTube won't play it on the website. Unlisted videos pass; private ones don't. */
export async function videoProblem(id: string): Promise<string | undefined> {
  const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`, { cache: 'no-store', signal: AbortSignal.timeout(5000) }).catch(() => null);
  if (r?.status === 401 || r?.status === 403) return 'YouTube won’t let the website play this video. Set it to Unlisted (not Private) and turn on “Allow embedding”, then save again.';
  if (r?.status === 400 || r?.status === 404) return 'YouTube can’t find that video. Copy the link again.';
}
/** New uploads come from the channel's public feed (checked every 30 minutes); older lectures come from the saved list. */
export async function getLectures(): Promise<Lecture[]> {
  const saved = new Map(known.map(([id, title, cls, subject, teacher, length, on]) => [id, { l: { id, title, cls, subject, teacher, length }, on }]));
  const all = new Map(saved);
  try {
    const r = await fetch(FEED, { next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) });
    if (r.ok) for (const e of (await r.text()).split('<entry>').slice(1)) {
      const id = /<yt:videoId>([\w-]+)</.exec(e)?.[1], title = /<title>([^<]*)</.exec(e)?.[1], on = /<published>([^<]*)</.exec(e)?.[1];
      if (/<media:statistics views="0"/.test(e)) continue; // scheduled, not started yet, so there is nothing to play
      if (id && title && on && !HIDE.has(id)) all.set(id, { l: saved.get(id)?.l ?? guess(id, decode(title)), on });
    }
  } catch { /* the saved list still works */ }
  for (const m of await q("select title, class, subject, teacher, link, posted_on from materials where visible and public and kind = 'Lecture' order by posted_on desc limit 200")) {
    const id = youtubeId(m.link);
    if (id) all.set(id, { l: { id, title: m.title, cls: m.class, subject: m.subject, teacher: m.teacher, length: all.get(id)?.l.length ?? '' }, on: m.posted_on });
  }
  // Classes meant for students only never show here, even if someone left the video public by mistake.
  for (const m of await q("select link from live_classes where link <> ''")) all.delete(youtubeId(m.link) ?? '');
  return [...all.values()].sort((a, b) => b.on.localeCompare(a.on)).map((x) => x.l);
}
