import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1] as const;
const SHOWREEL = '/videos/reels/showreel.mp4';
const SHOWREEL_POSTER = '/videos/reels/showreel.webp';
const words = 'We turn ideas into visual experiences.'.split(' ');
const intro = 'We are a creative team passionate about bringing ideas to life through design, technology, marketing and storytelling.';

type Tile = { src: string; kind: 'pic' | 'vid'; x: number; y: number; w: number; d: number };
const pic = (src: string, x: number, y: number, w: number, d: number): Tile => ({ src, kind: 'pic', x, y, w, d });
const vid = (n: number, x: number, y: number, w: number, d: number): Tile => ({ src: `/videos/about/clip-${n}`, kind: 'vid', x, y, w, d });

/** [left %, top %, width vw, depth 0-1 (1 = nearest)]. Laid out to keep the centred headline clear. */
const DESK: Tile[] = [
  pic('/images/work/model/model-01.webp', 5, 11, 10, 0.6), vid(1, 19, 4, 13, 0.9), pic('/images/work/product/product-02.webp', 41, 3, 7, 0.3),
  vid(2, 58, 6, 12, 0.7), pic('/images/work/model/model-02.webp', 80, 9, 10, 0.9), pic('/images/work/product/product-03.webp', 91, 42, 7.5, 0.4),
  vid(3, 75, 70, 13, 0.8), pic('/images/work/model/model-03.webp', 60, 80, 9, 0.5), pic('/images/work/posters/poster-01.webp', 41, 84, 7.5, 0.35),
  vid(4, 15, 72, 13, 0.75), pic('/images/work/model/model-05.webp', 2.5, 44, 8, 0.4), pic('/images/work/product/product-04.webp', 31, 88, 6, 0.3),
];
const PHONE: Tile[] = [
  pic('/images/work/model/model-01.webp', 3, 6, 25, 0.6), vid(1, 33, 4, 40, 0.9), pic('/images/work/model/model-02.webp', 76, 8, 22, 0.8),
  vid(2, 4, 76, 42, 0.8), pic('/images/work/model/model-03.webp', 52, 79, 21, 0.5), vid(3, 72, 72, 26, 0.6),
];

/** Small deterministic "random" so drift values stay stable between renders. */
const rnd = (i: number, k: number) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

function useViewport() {
  const [vp, setVp] = useState(() => ({ w: typeof window === 'undefined' ? 1440 : window.innerWidth, h: typeof window === 'undefined' ? 900 : window.innerHeight }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return vp;
}

function FloatTile({ t, i, p, mx, my, vp, push, clipsOn }: { t: Tile; i: number; p: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; vp: { w: number; h: number }; push: boolean; clipsOn: boolean }) {
  const wpx = (t.w / 100) * vp.w;
  const hpx = wpx * (t.kind === 'pic' ? 1.25 : 0.5625);
  const cx = (t.x / 100) * vp.w + wpx / 2;
  const cy = (t.y / 100) * vp.h + hpx / 2;

  // Scroll: gather into the centre, shrink, then fade.
  const t0 = 0.06 + (1 - t.d) * 0.06;
  const gx = useTransform(p, [t0, t0 + 0.34], [0, vp.w / 2 - cx]);
  const gy = useTransform(p, [t0, t0 + 0.34], [0, vp.h / 2 - cy]);
  const scale = useTransform(p, [t0, t0 + 0.34], [1, 0.45]);
  const rotate = useTransform(p, [t0, t0 + 0.34], [0, (rnd(i, 3) - 0.5) * 16]);
  const fade = 0.36 + (1 - t.d) * 0.04;
  const opacity = useTransform(p, [fade, fade + 0.08], [1, 0]);

  // Cursor: ease away when the pointer comes near (turned off once the gather starts).
  const reach = 320;
  const vec = (axis: 0 | 1) => ([x, y, prog]: number[]) => {
    if (!push) return 0;
    const dx = cx - x, dy = cy - y, dist = Math.hypot(dx, dy) || 1;
    const f = Math.max(0, 1 - dist / reach) * 70 * (0.4 + t.d) * Math.max(0, 1 - prog / 0.08);
    return ((axis ? dy : dx) / dist) * f;
  };
  const px = useSpring(useTransform([mx, my, p], vec(0)), { stiffness: 90, damping: 18 });
  const py = useSpring(useTransform([mx, my, p], vec(1)), { stiffness: 90, damping: 18 });

  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (clipsOn) { if (!v.src) v.src = `${t.src}.mp4`; v.play().catch(() => {}); } else v.pause();
  }, [clipsOn, t.src]);

  const amp = 0.5 + t.d;
  return (
    <motion.div className="absolute will-change-transform" style={{ left: `${t.x}%`, top: `${t.y}%`, width: `${t.w}vw`, zIndex: Math.round(t.d * 4), x: gx, y: gy, scale, rotate, opacity }}
      initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2, delay: 0.2 + rnd(i, 1) * 0.5, ease }}>
      <motion.div style={{ x: px, y: py }}>
        <motion.div
          animate={{ x: [0, (rnd(i, 4) - 0.5) * 28 * amp], y: [0, (rnd(i, 5) - 0.5) * 36 * amp], rotate: [0, (rnd(i, 6) - 0.5) * 4] }}
          transition={{ duration: 5 + rnd(i, 7) * 3, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <div className={`relative overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(12,13,17,.45)] ${t.kind === 'pic' ? 'aspect-[4/5] bg-mist' : 'aspect-video bg-ink'}`}>
            {t.kind === 'pic'
              ? <img src={t.src} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              : <video ref={ref} poster={`${t.src}.webp`} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SoundButton({ video, className = '' }: { video: React.RefObject<HTMLVideoElement>; className?: string }) {
  const [on, setOn] = useState(false);
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (!v.src) v.src = SHOWREEL;
    v.muted = on;
    setOn(!on);
    if (v.paused) v.play().catch(() => {});
  };
  return (
    <button type="button" onClick={toggle} aria-label={on ? 'Turn sound off' : 'Turn sound on'}
      className={`inline-flex h-11 items-center gap-2 rounded-full bg-teal px-4 text-[15px] font-semibold text-white transition-colors hover:bg-teal-deep ${className}`}>
      {on ? <VolumeX size={18} /> : <Volume2 size={18} />}{on ? 'Sound off' : 'Sound on'}
    </button>
  );
}

function Headline() {
  const reduce = useReducedMotion();
  return (
    <>
      <span className="kicker">About Elite Vision Media</span>
      <h1 className="h-display mx-auto max-w-[12ch] text-[clamp(42px,6vw,92px)] leading-[0.98]" aria-label="We turn ideas into visual experiences.">
        {words.map((w, i) => (
          <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
            <motion.span className={`inline-block ${w === 'visual' ? 'text-teal' : ''}`} initial={reduce ? false : { y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.95, delay: 0.1 + i * 0.07, ease }}>
              {w}&nbsp;
            </motion.span>
          </span>
        ))}
      </h1>
      <p className="mx-auto mt-5 max-w-[44ch] text-base leading-relaxed text-slate md:text-lg">{intro}</p>
    </>
  );
}

/** Reduce motion: headline, a still grid of photos, then the showreel as a normal video. */
function StillHero() {
  const video = useRef<HTMLVideoElement>(null);
  const stills = ['/images/work/model/model-01.webp', '/images/work/product/product-02.webp', '/images/work/model/model-02.webp', '/images/work/product/product-03.webp', '/images/work/model/model-03.webp', '/images/work/posters/poster-01.webp'];
  return (
    <section className="bg-paper pb-16 pt-12 text-center md:pb-24 md:pt-16">
      <div className="wrap"><Headline /></div>
      <div className="wrap mt-10 grid max-w-[1100px] grid-cols-3 gap-2.5 md:grid-cols-6">
        {stills.map((s) => <img key={s} src={s} alt="Photography by Elite Vision Media" loading="lazy" className="aspect-[4/5] w-full rounded-xl object-cover" />)}
      </div>
      <div className="wrap mt-7 max-w-[1100px]">
        <div className="relative aspect-video overflow-hidden rounded-[22px] bg-ink">
          <video ref={video} src={SHOWREEL} poster={SHOWREEL_POSTER} controls playsInline preload="none" aria-label="Elite Vision Media showreel" className="h-full w-full object-cover" />
        </div>
      </div>
    </section>
  );
}

/**
 * About hero + showreel. Photos and short showreel clips float around the centred headline,
 * drift slowly and ease away from the cursor. On scroll they gather into the centre and become
 * the showreel, which grows to fill the screen with a sound button.
 */
export default function AboutHero() {
  const reduce = useReducedMotion();
  const vp = useViewport();
  const phone = vp.w < 768;
  const outer = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { scrollYProgress: p } = useScroll({ target: outer, offset: ['start start', 'end end'] });

  const mx = useMotionValue(-9999), my = useMotionValue(-9999);
  const [push, setPush] = useState(false);
  useEffect(() => {
    if (phone || !window.matchMedia('(hover: hover)').matches) { setPush(false); return; }
    setPush(true);
    const on = (e: PointerEvent) => { mx.set(e.clientX); my.set(e.clientY); };
    window.addEventListener('pointermove', on);
    return () => window.removeEventListener('pointermove', on);
  }, [phone, mx, my]);

  // Clip tiles load after the page settles and play only while the hero is on screen.
  const [clipsOn, setClipsOn] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const el = outer.current;
    let ready = false, visible = true;
    const t = window.setTimeout(() => { ready = true; setClipsOn(visible); }, 1200);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (ready) setClipsOn(visible); if (!visible) video.current?.pause(); });
    if (el) io.observe(el);
    return () => { window.clearTimeout(t); io.disconnect(); };
  }, [reduce]);

  // The full showreel loads once the gather starts and plays once it is visible.
  useMotionValueEvent(p, 'change', (v) => {
    const el = video.current;
    if (!el) return;
    if (v > 0.25 && !el.src) el.src = SHOWREEL;
    if (v > 0.38) el.play().catch(() => {}); else if (!el.paused) el.pause();
  });

  const textOpacity = useTransform(p, [0.02, 0.18], [1, 0]);
  const textScale = useTransform(p, [0.02, 0.18], [1, 0.94]);
  const reelOpacity = useTransform(p, [0.32, 0.4], [0, 1]);
  const reelScale = useTransform(p, [0.32, 0.46], [0.2, 1]);
  const reelW = useTransform(p, [0.5, 0.9], ['24vw', '100vw']);
  const reelH = useTransform(p, [0.5, 0.9], ['13.5vw', '100vh']);
  const reelR = useTransform(p, [0.5, 0.9], [22, 0]);
  const ui = useTransform(p, [0.84, 0.9], [0, 1]);

  if (reduce) return <StillHero />;
  const tiles = phone ? PHONE : DESK;

  return (
    <section ref={outer} className="relative h-[360vh] bg-paper" aria-label="About Elite Vision Media">
      <div className="sticky top-0 h-screen overflow-hidden [background:radial-gradient(90%_70%_at_50%_45%,#ffffff_0%,#F4F4F1_60%,#ecede9_100%)]">
        <div aria-hidden className="absolute inset-0">
          {tiles.map((t, i) => <FloatTile key={`${t.src}-${i}`} t={t} i={i} p={p} mx={mx} my={my} vp={vp} push={push} clipsOn={clipsOn} />)}
        </div>

        <motion.div style={{ opacity: textOpacity, scale: textScale }} className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 text-center">
          <span aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-[62%] w-[min(980px,92vw)] -translate-x-1/2 -translate-y-1/2 [background:radial-gradient(closest-side,rgba(250,250,248,.96)_40%,rgba(244,244,241,.6)_70%,transparent)]" />
          <Headline />
        </motion.div>

        <motion.div className="absolute left-1/2 top-1/2 z-[6] overflow-hidden bg-black" style={{ x: '-50%', y: '-50%', width: reelW, height: reelH, borderRadius: reelR, opacity: reelOpacity, scale: reelScale }}>
          <video ref={video} poster={SHOWREEL_POSTER} muted loop playsInline preload="none" aria-label="Elite Vision Media showreel" className="h-full w-full object-cover" />
          <motion.span style={{ opacity: ui }} className="absolute left-4 top-20 inline-flex items-center gap-2 rounded-full bg-white/95 px-3.5 py-1.5 text-sm font-semibold text-ink md:left-6 md:top-auto md:bottom-6">
            <span className="h-2 w-2 rounded-full bg-teal" />EVM Showreel · Coimbatore
          </motion.span>
          {/* Left of the site's floating social buttons so the two never overlap. */}
          <motion.div style={{ opacity: ui }} className="absolute bottom-5 left-4 md:bottom-6 md:left-auto md:right-24">
            <SoundButton video={video} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
