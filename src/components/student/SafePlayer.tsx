'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { watch } from '@/app/actions';
import { PlayGlyph } from '@/components/Icon';

const clock = (s: number) => { const n = Math.max(0, Math.floor(s)), h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60, x = String(n % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
let api: Promise<any> | undefined;
const loadApi = () => (api ??= new Promise((ok, no) => {
  const w = window as any;
  if (w.YT?.Player) return ok(w.YT);
  w.onYouTubeIframeAPIReady = () => ok(w.YT);
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = undefined; s.remove(); no(new Error('blocked')); };
  document.head.append(s);
}));

/**
 * Plays an unlisted video without a way through to YouTube.
 * - The video is asked for only when play is pressed, and only students who may watch get it.
 * - The frame is sandboxed without popups or top navigation, so no link inside it can open anything.
 * - The frame is inert, so its title, logo and menus can't be clicked, right-clicked or reached by keyboard. Our own buttons control it.
 */
export default function SafePlayer({ from, id, title, live, start }: { from: 'live' | 'post'; id: number; title: string; live?: boolean; start?: boolean }) {
  const box = useRef<HTMLDivElement>(null), hole = useRef<HTMLDivElement>(null), yt = useRef<any>(null), alive = useRef(true), busy = useRef(false);
  const [state, setState] = useState<'idle' | 'loading' | 'tap' | 'playing' | 'paused' | 'ended'>('idle'), [error, setError] = useState('');
  const [at, setAt] = useState(0), [len, setLen] = useState(0), [muted, setMuted] = useState(false), [speed, setSpeed] = useState(1), [wide, setWide] = useState(false);
  const open = state !== 'idle';

  const stop = useCallback(() => { try { yt.current?.destroy(); } catch { /* already gone */ } yt.current = null; hole.current?.replaceChildren(); busy.current = false; }, []);
  const begin = useCallback(async () => {
    if (busy.current) return;
    busy.current = true; setError(''); setState('loading');
    const quit = (text: string) => { if (!alive.current) return; stop(); setError(text); setState('idle'); };
    const r = await watch(from, id).catch(() => ({ error: 'Could not reach the server. Check your connection and try again.' }));
    if (!alive.current) return;
    if ('error' in r) return quit(r.error);
    const YT = await loadApi().catch(() => null);
    if (!alive.current || !hole.current) return;
    if (!YT) return quit('The video player could not load. Check your connection and try again.');
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.tabIndex = -1; f.title = title;
    f.src = `https://www.youtube-nocookie.com/embed/${r.video}?autoplay=1&controls=0&disablekb=1&fs=0&rel=0&playsinline=1&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    hole.current.replaceChildren(f);
    const p = new YT.Player(f, { events: {
      onReady: () => { if (yt.current === p) p.playVideo(); },
      onStateChange: (e: any) => { if (yt.current !== p) return; if (e.data === 1) setState('playing'); else if (e.data === 2) setState('paused'); else if (e.data === 0) setState('ended'); },
      onError: () => { if (yt.current === p) quit(live ? 'The class hasn’t started on YouTube yet. Try again in a minute.' : 'This video can’t play right now. Tell your teacher.'); },
    } });
    yt.current = p;
    // Some phones only start a video after a tap inside it.
    setTimeout(() => { if (alive.current && yt.current === p) setState((s) => (s === 'loading' ? 'tap' : s)); }, 6000);
  }, [from, id, title, live, stop]);

  useEffect(() => { alive.current = true; if (start) begin(); return () => { alive.current = false; stop(); }; }, [begin, start, stop]);
  useEffect(() => { if (!open) return; const t = setInterval(() => { const p = yt.current; if (!p?.getCurrentTime) return; setAt(p.getCurrentTime() || 0); setLen(p.getDuration() || 0); }, 500); return () => clearInterval(t); }, [open]);
  useEffect(() => {
    const f = () => setWide(document.fullscreenElement === box.current), k = (e: KeyboardEvent) => { if (e.key === 'Escape') setWide(false); };
    document.addEventListener('fullscreenchange', f); addEventListener('keydown', k);
    return () => { document.removeEventListener('fullscreenchange', f); removeEventListener('keydown', k); };
  }, []);

  const toggle = () => { const p = yt.current; if (!p?.playVideo) return; if (state === 'playing') p.pauseVideo(); else { if (state === 'ended') p.seekTo(0, true); p.playVideo(); } };
  const seek = (s: number) => { yt.current?.seekTo?.(s, true); setAt(s); };
  const big = () => {
    if (document.fullscreenElement) return void document.exitFullscreen();
    if (wide) return setWide(false);
    // iPhones can't make a page element full screen, so it fills the window instead.
    const b = box.current!; if (b.requestFullscreen) b.requestFullscreen().catch(() => setWide(true)); else setWide(true);
  };
  return (
    <div className={`safe ${wide ? 'wide' : ''}`} ref={box} onContextMenu={(e) => e.preventDefault()}>
      <div className="view">
        <div className="hole" ref={hole} inert={state !== 'tap'} />
        {state === 'tap' && <><i className="lid" /><i className="lid low" /></>}
        {!open ? <button type="button" className="poster" onClick={begin}><span className="btn play"><PlayGlyph />{live ? 'Join live class' : 'Play'}<span className="sr"> {title}</span></span></button>
          : state === 'loading' ? <p className="wait" role="status">Opening the video</p>
          : state !== 'tap' && <button type="button" className="face" aria-label={state === 'playing' ? 'Pause' : 'Play'} tabIndex={-1} onClick={toggle} />}
      </div>
      {state === 'tap' && <p className="hint" role="status">Tap the middle of the video to start it.</p>}
      {error && <p className="msg bad" role="alert">{error}</p>}
      {open && <div className="ctl">
        <button type="button" onClick={toggle} disabled={state === 'loading' || state === 'tap'}>{state === 'playing' ? 'Pause' : state === 'ended' ? 'Play again' : 'Play'}</button>
        {!live && <button type="button" onClick={() => seek(Math.max(0, at - 10))}>Back 10s</button>}
        <input type="range" aria-label="Position in the video" aria-valuetext={clock(at)} min={0} max={Math.max(1, Math.floor(len))} value={Math.min(Math.floor(at), Math.max(1, Math.floor(len)))} onChange={(e) => seek(+e.target.value)} />
        <span className="t">{clock(at)}{!live && ` / ${clock(len)}`}</span>
        {live && <button type="button" onClick={() => { seek(len + 60); yt.current?.playVideo?.(); }}>Jump to live</button>}
        <button type="button" onClick={() => { const p = yt.current; if (!p?.mute) return; if (muted) p.unMute(); else p.mute(); setMuted(!muted); }}>{muted ? 'Sound on' : 'Mute'}</button>
        {!live && <select aria-label="Speed" value={speed} onChange={(e) => { const n = +e.target.value; setSpeed(n); yt.current?.setPlaybackRate?.(n); }}>{[0.75, 1, 1.25, 1.5, 2].map((n) => <option key={n} value={n}>{n}x</option>)}</select>}
        <button type="button" onClick={big}>{wide ? 'Exit full screen' : 'Full screen'}</button>
      </div>}
    </div>
  );
}
