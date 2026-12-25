import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import Modal from './Modal';
import type { VideoItem } from '../../data/portfolio';

/**
 * Reels carousel. The active reel sits in the centre at full brightness with its neighbours
 * visible on both sides (scaled down, ~70% brightness).
 * Move with the previous/next buttons, by swiping or dragging, with the arrow keys (once the carousel
 * has focus) or by clicking a side reel or a progress segment. Clicking the active reel opens it with sound.
 * The active reel plays automatically (muted) while the carousel is on screen. When it ends, or after
 * 12 seconds, the next reel moves to the centre and plays; after the last it returns to the first.
 * Auto-advance holds while the mouse is over the reels or for 8 s after a touch.
 *
 * Card size comes from --reel-w: phones show ~1.3 reels; larger screens size the reel from the
 * screen height so the heading, reels, titles and controls fit on one screen (e.g. 1366x768).
 */
export default function ReelCarousel({ items, head, glow }: { items: VideoItem[]; head?: ReactNode; glow?: ReactNode }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  // Auto-play: hold while the mouse is over the reels or the user has just touched them.
  const [hover, setHover] = useState(false);
  const [held, setHeld] = useState(false);
  const heldTimer = useRef<number>();
  const touchHold = () => { setHeld(true); window.clearTimeout(heldTimer.current); heldTimer.current = window.setTimeout(() => setHeld(false), 8000); };
  useEffect(() => () => window.clearTimeout(heldTimer.current), []);
  const root = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const x = useMotionValue(0);
  const drag = useRef<{ x0: number; base: number; moved: boolean; id: number } | null>(null);
  const n = items.length;

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(n - 1, i))), [n]);

  // Offset that puts reel i in the centre of the viewport.
  const target = useCallback((i: number) => {
    const v = viewport.current, li = track.current?.children[i] as HTMLElement | undefined;
    return v && li ? v.clientWidth / 2 - (li.offsetLeft + li.offsetWidth / 2) : 0;
  }, []);

  useLayoutEffect(() => {
    const t = target(index);
    if (reduce) x.set(t);
    else { const a = animate(x, t, { type: 'spring', stiffness: 260, damping: 32 }); return () => a.stop(); }
  }, [index, reduce, target, x]);

  useEffect(() => {
    const on = () => x.set(target(index));
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, [index, target, x]);

  // Previews run only while the carousel is actually on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio > 0.35), { threshold: [0, 0.35, 0.6] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (open !== null) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(n - 1); }
  };

  // Swipe / drag. Vertical page scrolling still works (touch-action: pan-y).
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x0: e.clientX, base: x.get(), moved: false, id: e.pointerId };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > 8) { d.moved = true; viewport.current?.setPointerCapture(d.id); }
    if (d.moved) x.set(d.base + dx * (index === 0 && dx > 0 || index === n - 1 && dx < 0 ? 0.3 : 1));
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    const dx = e.clientX - d.x0;
    const w = (track.current?.children[0] as HTMLElement | undefined)?.offsetWidth ?? 300;
    const steps = Math.abs(dx) > 40 ? Math.max(1, Math.round(Math.abs(dx) / w)) * -Math.sign(dx) : 0;
    if (steps) go(index + steps);
    else animate(x, target(index), { type: 'spring', stiffness: 260, damping: 32 });
    // Swallow the click that follows a drag.
    const stop = (ev: Event) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 0);
  };

  const current = open !== null ? items[open] : null;
  const modalKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : Math.min(n - 1, o + 1)));
    if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : Math.max(0, o - 1)));
  }, [n]);

  const ctrl = 'grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/20 text-white transition-[background-color,border-color,opacity] duration-300 hover:border-teal hover:bg-teal disabled:pointer-events-none disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal';

  return (
    <div
      ref={root}
      className="relative flex flex-col [--reel-w:min(70vw,calc((100svh-270px)*9/16))] md:[--reel-w:calc(clamp(340px,100svh-365px,720px)*9/16)]"
    >
      <div data-float-avoid>{head}</div>
      <div
        ref={viewport}
        role="region"
        aria-roledescription="carousel"
        aria-label="Reels. Use the left and right arrow keys to move between reels."
        tabIndex={0}
        onKeyDown={onKey}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') touchHold(); down(e); }}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        data-float-avoid
        className="relative cursor-grab touch-pan-y select-none overflow-hidden py-2 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal/60"
      >
        {glow}
        <motion.ul ref={track} style={{ x }} className="relative flex w-max gap-3 md:gap-6">
          {items.map((v, i) => {
            const on = i === index;
            return (
              <li
                key={v.id}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}${v.title.trim() ? `: ${v.title.trim()}` : ''}`}
                aria-current={on || undefined}
                className="w-[var(--reel-w)] shrink-0"
              >
                <div className={`origin-center transition-[transform,filter] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${on ? 'scale-100 brightness-100' : 'scale-[.86] brightness-[.7]'}`}>
                  <button
                    type="button"
                    tabIndex={on ? 0 : -1}
                    onClick={() => (on ? setOpen(i) : go(i))}
                    aria-label={on ? `Play ${v.title.trim() || v.type} with sound` : `Show reel ${i + 1}`}
                    className={`group relative block aspect-[9/16] w-full overflow-hidden rounded-[18px] bg-[#07080b] ring-1 transition-shadow duration-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal md:rounded-[22px] ${on ? 'shadow-[0_30px_70px_-24px_rgba(1,154,157,.6)] ring-teal/50' : 'ring-white/10'}`}
                  >
                    {v.poster && <img src={v.poster} alt="" draggable={false} loading={i < 4 ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
                    {v.video && <ActivePreview src={v.video} play={on && inView && open === null && !reduce} onDone={() => { if (hover || held) return false; setIndex((k) => (k + 1) % n); return true; }} />}
                    <span className={`absolute inset-0 grid place-items-center transition-opacity duration-500 ${on ? 'opacity-100 group-hover:opacity-0' : 'opacity-0'}`}>
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-teal text-white shadow-[0_0_0_8px_rgba(1,154,157,.25)] md:h-16 md:w-16"><Play size={22} fill="currentColor" className="ml-0.5" /></span>
                    </span>
                  </button>
                  <div className={`mt-3 min-h-[44px] text-center transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-60'}`}>
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">{v.type}</span>
                    {v.title.trim() && <span className="mt-1 block truncate font-display text-base font-bold leading-tight text-white md:text-lg">{v.title.trim()}</span>}
                  </div>
                </div>
              </li>
            );
          })}
        </motion.ul>
      </div>

      <div className="wrap mt-[clamp(10px,2svh,24px)] flex items-center justify-center gap-4 md:gap-6">
        <button type="button" className={ctrl} onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous reel"><ChevronLeft size={22} /></button>
        <div className="flex min-w-0 flex-col items-center gap-2">
          {n > 12 ? (
            // Many reels: one progress track (click anywhere on it to jump) instead of a segment per reel.
            <div role="slider" tabIndex={-1} aria-label="Reel position" aria-valuemin={1} aria-valuemax={n} aria-valuenow={index + 1}
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); go(Math.min(n - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * n)))); }}
              className="grid h-6 w-[min(320px,46vw)] cursor-pointer place-items-center">
              <span className="relative block h-[4px] w-full overflow-hidden rounded-full bg-white/20">
                <span className="absolute inset-y-0 left-0 rounded-full bg-teal transition-[width] duration-500" style={{ width: `${((index + 1) / n) * 100}%` }} />
              </span>
            </div>
          ) : (
          <div className="flex items-center gap-1.5" role="group" aria-label="Choose a reel">
            {items.map((v, i) => (
              <button key={v.id} type="button" onClick={() => go(i)} aria-label={`Go to reel ${i + 1}`} aria-current={i === index || undefined} className="group grid h-6 place-items-center">
                <span className={`block h-[4px] rounded-full transition-all duration-500 ${i === index ? 'w-10 bg-teal md:w-12' : i < index ? 'w-5 bg-teal/45 group-hover:bg-teal/70 md:w-7' : 'w-5 bg-white/20 group-hover:bg-white/40 md:w-7'}`} />
              </button>
            ))}
          </div>
          )}
          <span className="font-display text-sm font-bold tabular-nums text-white/70" aria-live="polite">
            <span className="text-white">{String(index + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
          </span>
        </div>
        <button type="button" className={ctrl} onClick={() => go(index + 1)} disabled={index === n - 1} aria-label="Next reel"><ChevronRight size={22} /></button>
      </div>

      <Modal open={!!current} label={current ? `${current.title.trim() || current.type} video player` : ''} onClose={() => setOpen(null)} onKey={modalKey}>
        {current?.video && (
          <div className="mx-auto w-fit overflow-hidden rounded-[18px] bg-black">
            <video key={current.id} src={current.video} poster={current.poster} controls autoPlay playsInline preload="none"
              className="block aspect-[9/16] h-auto w-[min(calc(100vw-2rem),calc(85vh*9/16))]" />
          </div>
        )}
      </Modal>
    </div>
  );
}

/** Muted preview for the active reel only. Loads on first use; pauses (and rewinds) when it stops being active. */
/** Longest a reel plays before the carousel moves on (long reels would otherwise hold for over a minute). */
const MAX_PLAY_S = 12;

function ActivePreview({ src, play, onDone }: { src: string; play: boolean; onDone: () => boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [used, setUsed] = useState(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { if (play) setUsed(true); }, [play]);
  useEffect(() => {
    const v = ref.current;
    if (!v || !used) return;
    if (play) v.play().catch(() => {});
    else { v.pause(); v.currentTime = 0; }
  }, [play, used]);
  // Move on; if auto-advance is on hold, start this reel again instead of stopping.
  const finish = (v: HTMLVideoElement) => {
    if (!play) return;
    if (!onDone()) { v.currentTime = 0; v.play().catch(() => {}); }
  };
  return (
    <video
      ref={ref}
      src={used ? src : undefined}
      muted
      loop={false}
      onEnded={(e) => finish(e.currentTarget)}
      onTimeUpdate={(e) => { if (play && e.currentTarget.currentTime >= MAX_PLAY_S) finish(e.currentTarget); }}
      playsInline
      preload="none"
      aria-hidden
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${playing && play ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
