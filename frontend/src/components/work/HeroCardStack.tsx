import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { Pause, Play } from 'lucide-react';

/** `src` is the photo, or the poster when `video` is set. */
export type StackCard = { label: string; cat: string; src: string; video?: string; pos?: string };

const SHUFFLE_MS = 3000;
/** A video card stays at the front a little longer so the clip can play. */
const VIDEO_MS = 5000;
const soft = { type: 'spring', stiffness: 120, damping: 18, mass: 0.9 } as const;

/** Slot of card i when `front` is in the centre: -2..2 for five cards (0 = centre). */
const slotOf = (i: number, front: number, n: number) => {
  const mid = (n - 1) / 2;
  let s = (i - front) % n;
  if (s > mid) s -= n;
  if (s < -mid) s += n;
  return s;
};

/**
 * Work hero card stack (Motion only; animates transform and opacity only).
 * - Load: cards start stacked, then fan out one by one on a soft spring.
 * - Idle: each card floats very gently.
 * - Every 3 s the next card moves to the centre (5 s when the front card is a video).
 * - Only the front card's video plays (muted, looping, inline); the others show their poster.
 *   A video loads only the first time its card reaches the front. Pauses on hover, focus or touch, and with the pause button.
 * - Hover / keyboard focus / tap lifts and straightens a card and shows its category label.
 *   Click (or a second tap) opens that category.
 * - Scrolling down closes the fan slightly and fades it.
 * - Phones: smaller fan; tap or swipe sideways to change cards; vertical scrolling is never captured.
 * - Reduced motion: a still fan of posters, no video, shuffle, float or scroll effect.
 * - Everything stops while the stack is off screen.
 */
export default function HeroCardStack({ cards, onPick }: { cards: StackCard[]; onPick: (cat: string) => void }) {
  const reduce = !!useReducedMotion();
  const n = cards.length;
  const box = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(Math.floor((n - 1) / 2));
  const [lift, setLift] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [inView, setInView] = useState(true);
  const [spread, setSpread] = useState(36);
  const [loaded, setLoaded] = useState(reduce);
  const touch = useRef(false);
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const holdTimer = useRef<number>();

  // Phones fan the cards closer together so the stack stays inside the screen.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const mid = window.matchMedia('(min-width: 1024px) and (max-width: 1279px)');
    const on = () => setSpread(mq.matches ? 44 : mid.matches ? 34 : 38);
    on(); mq.addEventListener('change', on); mid.addEventListener('change', on);
    return () => { mq.removeEventListener('change', on); mid.removeEventListener('change', on); };
  }, []);

  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => setLoaded(true), 2000);
    return () => window.clearTimeout(t);
  }, [reduce]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-shuffle: one step at a time, so each front card gets its own dwell time.
  useEffect(() => {
    if (reduce || paused || hold || lift !== null || !inView || !loaded) return;
    const t = window.setTimeout(() => setFront((f) => (f + 1) % n), cards[front]?.video ? VIDEO_MS : SHUFFLE_MS);
    return () => window.clearTimeout(t);
  }, [reduce, paused, hold, lift, inView, loaded, n, front, cards]);

  // Wider decks fan tighter so the overall width stays the same (tuned for five cards).
  const mid = (n - 1) / 2;
  const step = (spread * 2) / Math.max(1, mid);
  const tilt = 10 / Math.max(1, mid);

  // Gentle tilt toward the mouse (desktop only, only while on screen).
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [8, -8]), rotateX = useTransform(sy, [-0.5, 0.5], [-6, 6]);
  useEffect(() => {
    if (reduce || !inView || !window.matchMedia('(hover: hover)').matches) return;
    const move = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduce, inView, mx, my]);

  // Scroll: close the fan a little and fade it.
  const { scrollY } = useScroll();
  const close = useTransform(scrollY, [0, 520], [0, 1], { clamp: true });
  const still = useMotionValue(0);
  const closing = reduce ? still : close;
  const fade = useTransform(closing, [0, 1], [1, 0.3]);
  const shrink = useTransform(closing, [0, 1], [1, 0.94]);

  const holdFor = (ms: number) => {
    setHold(true);
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setHold(false), ms);
  };
  useEffect(() => () => window.clearTimeout(holdTimer.current), []);

  // Touch swipe: horizontal only; vertical movement is left to the page (touch-action: pan-y).
  const onDown = (e: React.PointerEvent) => {
    touch.current = e.pointerType !== 'mouse';
    if (touch.current) { swipe.current = { x: e.clientX, y: e.clientY, moved: false }; holdFor(6000); }
  };
  const onUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      s.moved = true;
      setLift(null);
      setFront((f) => (f + (dx < 0 ? 1 : -1) + n) % n);
    }
  };

  return (
    <motion.div
      ref={box}
      data-float-avoid
      style={{ opacity: fade, scale: shrink }}
      onPointerDown={onDown}
      onPointerUp={onUp}
      onPointerCancel={() => { swipe.current = null; }}
      onMouseLeave={() => setLift(null)}
      className="relative mx-auto h-[calc(var(--stack-h)+var(--pause-strip))] w-full [--pause-strip:30px] max-md:max-w-[calc(var(--stack-h)*1.45)] [@media(max-height:700px)_and_(max-width:767px)]:max-w-none [@media(max-height:700px)_and_(max-width:767px)]:[--pause-strip:0px] md:[--pause-strip:0px] lg:max-w-[calc(var(--stack-h)*1.3)] lg:[--pause-strip:28px] touch-pan-y [--stack-h:clamp(150px,min(31svh,calc(80vw-32px)),380px)] [perspective:1400px] [@media(max-height:700px)_and_(max-width:767px)]:[--stack-h:120px] md:[--stack-h:clamp(320px,37svh,520px)] lg:[--stack-h:clamp(300px,min(calc(100svh-var(--work-nav-h,96px)-66px-2*clamp(10px,2svh,48px)-var(--pause-strip)-8px),70svh,82cqw),780px)]"
    >
      <motion.div className="pointer-events-none absolute inset-x-0 top-0 h-[var(--stack-h)] [transform-style:preserve-3d]" style={{ rotateY, rotateX }}>
        {cards.map((c, i) => (
          <Card
            key={c.label}
            c={c}
            i={i}
            slot={slotOf(i, front, n)}
            lifted={lift === i}
            dimmed={lift !== null && lift !== i}
            spread={step}
            tilt={tilt}
            playing={i === front && inView && !paused && !reduce}
            close={closing}
            reduce={reduce}
            loaded={loaded}
            float={inView && !reduce}
            onEnter={() => { if (!touch.current) setLift(i); }}
            onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setLift(i); }}
            onBlur={() => setLift(null)}
            onClick={() => {
              if (swipe.current?.moved) { swipe.current = null; return; }
              swipe.current = null;
              if (touch.current && lift !== i) { setFront(i); setLift(i); holdFor(6000); return; }
              onPick(c.cat);
            }}
          />
        ))}
      </motion.div>
      <div aria-hidden className="absolute bottom-[calc(12%+var(--pause-strip))] left-1/2 h-10 w-2/3 -translate-x-1/2 rounded-[50%] bg-ink/20 blur-2xl" />
      {/* Bottom-right. Where the fan fills the width (phones, desktop) the button gets its own strip under the
          fan; on tablets and short phones the box is wider than the fan, so it sits beside it. Either way
          no card (lifted or not) or label can cover it. */}
      {!reduce && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Play the card shuffle' : 'Pause the card shuffle'}
          className="absolute bottom-0 right-0 z-30 grid h-7 w-7 md:h-8 md:w-8 place-items-center rounded-full border border-ink/15 bg-white/90 text-ink shadow-sm transition-colors hover:border-teal hover:text-teal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal "
        >
          {paused ? <Play size={13} fill="currentColor" className="ml-0.5" /> : <Pause size={13} fill="currentColor" />}
        </button>
      )}
    </motion.div>
  );
}

function Card({ c, i, slot, lifted, dimmed, spread, tilt, playing, close, reduce, loaded, float, onEnter, onFocus, onBlur, onClick }: {
  c: StackCard; i: number; slot: number; lifted: boolean; dimmed: boolean; spread: number; tilt: number; playing: boolean; close: MotionValue<number>;
  reduce: boolean; loaded: boolean; float: boolean;
  onEnter: () => void; onFocus: (e: React.FocusEvent<HTMLButtonElement>) => void; onBlur: () => void; onClick: () => void;
}) {
  // Slot as a motion value so the scroll "close" offset follows the card smoothly as it changes place.
  const slotMV = useMotionValue(slot);
  useEffect(() => {
    if (reduce) { slotMV.set(slot); return; }
    const a = animate(slotMV, slot, soft);
    return () => a.stop();
  }, [slot, reduce, slotMV]);
  const closeX = useTransform([close, slotMV] as MotionValue<number>[], ([k, s]: number[]) => `${-s * spread * 0.35 * k}%`);

  const a = Math.abs(slot);
  return (
    <motion.div
      className="absolute left-1/2 top-1/2 w-[calc(var(--stack-h)*0.43)]"
      style={{ zIndex: lifted ? 20 : 10 - Math.round(a) }}
      initial={reduce ? false : { x: '-50%', y: '-50%', rotate: 0, scale: 0.92, opacity: 0, z: 0 }}
      animate={{
        x: `${-50 + slot * (lifted ? spread + 4 : spread)}%`,
        y: lifted ? '-56%' : '-50%',
        rotate: lifted ? 0 : slot * tilt,
        // Front card a touch larger than the rest.
        scale: lifted ? 1.1 : slot === 0 ? (dimmed ? 1 : 1.06) : dimmed ? 0.96 : 1,
        // Kept above 0: cards behind the 3D wrapper's plane would stop receiving clicks.
        z: lifted ? 150 : 90 - a * 22,
        opacity: 1,
      }}
      // Load: one by one from left to right, starting once the page-change wipe has cleared. Afterwards: immediate, same soft spring.
      transition={reduce ? { duration: 0 } : { ...soft, delay: loaded ? 0 : 0.6 + i * 0.14 }}
    >
      <motion.div style={{ x: closeX }}>
        <motion.div
          animate={float ? { y: [0, -5, 0] } : { y: 0 }}
          transition={float ? { duration: 3.8 + i * 0.45, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 } : { duration: 0.4 }}
        >
          <button
            type="button"
            aria-label={`See ${c.label.toLowerCase()}`}
            onMouseEnter={onEnter}
            onFocus={onFocus}
            onBlur={onBlur}
            onClick={onClick}
            className="pointer-events-auto relative block w-full rounded-[clamp(12px,1.4vw,20px)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal"
          >
            <span className="relative block aspect-[9/16] overflow-hidden rounded-[inherit] bg-ink shadow-[0_30px_60px_-30px_rgba(12,13,17,.55)] ring-1 ring-black/5">
              <img src={c.src} alt="" draggable={false} loading={a <= 1 ? 'eager' : 'lazy'} decoding="async" className={`h-full w-full object-cover ${c.pos ?? ''}`} />
              {c.video && !reduce && <CardVideo src={c.video} poster={c.src} playing={playing} pos={c.pos} />}
              <span aria-hidden className={`absolute inset-0 bg-ink transition-opacity duration-300 ${dimmed ? 'opacity-[.08]' : 'opacity-0'}`} />
            </span>
            <AnimatePresence>
              {lifted && (
                <motion.span
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.25 }}
                  className="absolute -bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 text-[12px] font-semibold text-white shadow-lg"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-teal" />{c.label}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Front-card clip: requested the first time its card is in front, then paused (and kept) when it moves back. */
function CardVideo({ src, poster, playing, pos }: { src: string; poster: string; playing: boolean; pos?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [used, setUsed] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => { if (playing) setUsed(true); }, [playing]);
  useEffect(() => {
    const v = ref.current;
    if (!v || !used) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, used]);
  return (
    <video
      ref={ref}
      src={used ? src : undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      onPlaying={() => setShown(true)}
      onPause={() => setShown(false)}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${pos ?? ''} ${shown && playing ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
