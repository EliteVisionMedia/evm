import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, Code2, Megaphone, Play, Send, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';

const ease = [0.22, 1, 0.36, 1] as const;

const tiles = [
  { icon: Megaphone, label: 'Digital Marketing', to: '/services/digital-marketing' },
  { icon: Code2, label: 'Web Design & Development', to: '/services/web-design-development' },
  { icon: Play, label: 'Video Editing', to: '/services/video-production' },
];

/** Shared hero motion values: mouse position (-0.5..0.5) and how far the screen-expand has run (0..1). */
type Fx = { mx: MotionValue<number>; my: MotionValue<number>; fade: MotionValue<number> } | null;
const FxCtx = createContext<Fx>(null);

const useMedia = (q: string) => {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
};

/** Moves a layer with the mouse; nearer layers (larger `px`) move more. Fades out as the screen expands unless `keep`. */
function Depth({ px, keep, children, className = '', style }: { px: number; keep?: boolean; children: ReactNode; className?: string; style?: { zIndex?: number } }) {
  const fx = useContext(FxCtx);
  const zero = useSpring(0);
  const x = useTransform(fx?.mx ?? zero, (v) => v * px);
  const y = useTransform(fx?.my ?? zero, (v) => v * px * 0.7);
  const one = useSpring(1);
  return <motion.div className={className} style={{ ...style, x, y, opacity: keep ? 1 : fx?.fade ?? one }}>{children}</motion.div>;
}

/**
 * Independent float loop + subtle hover lift with 3D depth.
 * `duration` is the full up-down cycle; `delay` offsets the phase so cards never move in sync.
 */
function Floating({ children, duration, delay = 0, amp = 8, depth = 30, rotate = 0, tilt = 0, hoverScale = 1.03, px = 20, keep, className = '' }: { children: ReactNode; duration: number; delay?: number; amp?: number; depth?: number; rotate?: number; tilt?: number; hoverScale?: number; px?: number; keep?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <Depth px={px} keep={keep} className={`absolute ${className}`} style={{ zIndex: depth }}>
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.4 + delay, ease }}
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -amp], rotate: [-rotate, rotate], rotateY: [-tilt, tilt] }}
        transition={{ duration: duration / 2, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay }}
        whileHover={reduce ? undefined : { scale: hoverScale, transition: { duration: 0.35, ease: 'easeOut' } }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
    </Depth>
  );
}

/** Screen corners inside laptop.webp, as % of the image, so the showreel poster sits exactly on the screen. */
const SCREEN = 'polygon(22.2% 16.8%, 94.1% 5.1%, 92.8% 84.8%, 14.8% 87%)';

function Visual({ zoom, screenIn }: { zoom?: { ref: React.RefObject<HTMLDivElement>; style: object }; screenIn?: MotionValue<number> }) {
  return (
    <motion.div ref={zoom?.ref} style={zoom?.style} className="relative order-4 mx-auto aspect-[1/0.78] max-md:mt-6 w-full max-w-[760px] [container-type:inline-size] [perspective:1600px] lg:-mr-[5vw] lg:ml-[-4vw] lg:w-[calc(100%+9vw)] lg:max-w-none min-[1440px]:-mr-[72px]" aria-label="Illustration: EVM website on a laptop with sample marketing results" role="img">
      {/* decorative shapes */}
      <Depth px={8} className="absolute inset-0">
      <div aria-hidden className="absolute left-[27%] top-[0%] h-[44%] w-[30%] rounded-full bg-teal/90 [clip-path:inset(0_0_50%_0)] scale-y-[2] origin-top" />
      <div aria-hidden className="absolute -right-[6%] top-[40%] h-[42%] w-[22%] rounded-full bg-gradient-to-br from-[#4fd0d2] to-teal-deep" />
      <svg aria-hidden viewBox="0 0 100 86" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
        <path d="M40 10 C 62 -2, 92 0, 99 14 S 96 40, 82 52" stroke="#019A9D" strokeOpacity=".45" strokeWidth=".22" />
      </svg>
      <motion.span aria-hidden className="absolute right-[10%] top-[1%] text-teal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>
        <Send className="h-[5.5cqw] w-[5.5cqw] rotate-[10deg] fill-teal" strokeWidth={1.4} />
      </motion.span>
      </Depth>

      {/* laptop: its screen turns into the showreel poster as the expand starts */}
      <Floating duration={6} amp={6} tilt={1.5} hoverScale={1.01} depth={0} px={10} keep className="left-[16%] top-[13%] w-[84%]">
        <img src="/images/home/hero/laptop.webp" alt="" draggable={false} className="block h-auto w-full select-none" />
        {screenIn && (
          <motion.img src="/videos/home/evm-showreel.webp" alt="" aria-hidden draggable={false} style={{ opacity: screenIn, clipPath: SCREEN }} className="absolute inset-0 h-full w-full object-cover" />
        )}
      </Floating>

      {/* Meta Ads */}
      <Floating duration={4.5} delay={0.2} rotate={1.2} depth={60} px={30} className="left-[11%] top-[8%] w-[18%]">
        <img src="/images/home/hero/meta.webp" alt="" draggable={false} className="block h-auto w-full select-none" />
      </Floating>

      {/* Google Ads */}
      <Floating duration={5.5} delay={0.9} rotate={0.6} depth={45} px={24} className="left-[7%] top-[38%] w-[20%]">
        <img src="/images/home/hero/google.webp" alt="" draggable={false} className="block h-auto w-full select-none" />
      </Floating>

      {/* Video preview */}
      <Floating duration={4} delay={0.35} hoverScale={1.05} depth={80} px={38} className="left-[12%] top-[64%] w-[30%]">
        <img src="/images/home/hero/video.webp" alt="" draggable={false} className="block h-auto w-full select-none" />
      </Floating>

      {/* Campaign Growth */}
      <Floating duration={5} delay={1.3} rotate={0.5} depth={70} px={34} className="left-[66%] top-[58%] w-[30%]">
        <img src="/images/home/hero/campaign.webp" alt="" draggable={false} className="block h-auto w-full select-none" />
      </Floating>
    </motion.div>
  );
}

/** One headline line sliding up from behind a mask. */
function Line({ d, reduce, children }: { d: number; reduce: boolean | null; children: ReactNode }) {
  return (
    <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
      <motion.span className="block" initial={reduce ? false : { y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, delay: d, ease }}>
        {children}
      </motion.span>
    </span>
  );
}

const fadeUp = (delay: number, reduce: boolean | null) =>
  reduce ? { initial: false as const } : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } };

export default function Hero() {
  const reduce = useReducedMotion();
  const fine = useMedia('(min-width: 1024px) and (pointer: fine)');
  const tall = useMedia('(min-width: 1024px) and (min-height: 680px)');
  const mouse = fine && !reduce;
  const pin = tall && !reduce;

  const outer = useRef<HTMLElement>(null);
  const vis = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [nav, setNav] = useState(96);
  const [shift, setShift] = useState({ x: 0, y: 0, s: 3 });
  const [muted, setMuted] = useState(true);
  const [live, setLive] = useState(false);

  // mouse depth
  const rawX = useSpring(0, { stiffness: 60, damping: 18 });
  const rawY = useSpring(0, { stiffness: 60, damping: 18 });
  const still = useSpring(0);
  const full = useSpring(1);

  // short pinned scroll: 0 = hero, 1 = showreel fills the screen
  const { scrollYProgress } = useScroll({ target: outer, offset: [`start ${nav}px`, 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 200, damping: 34, mass: 0.3 });
  const fade = useTransform(p, [0, 0.3], [1, 0]);
  const cardFade = useTransform(p, [0, 0.14], [1, 0]);
  const textY = useTransform(p, [0, 0.35], [0, -50]);
  const screenIn = useTransform(p, [0.05, 0.3], [0, 1]);
  const scale = useTransform(p, [0, 0.75], [1, shift.s]);
  const zx = useTransform(p, [0, 0.75], [0, shift.x]);
  const zy = useTransform(p, [0, 0.75], [0, shift.y]);
  const reelIn = useTransform(p, [0.55, 0.8], [0, 1]);

  // Measure where the laptop screen sits so the zoom lands it in the middle of the stage.
  useEffect(() => {
    if (!pin) return;
    const measure = () => {
      const h = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 96;
      setNav(h);
      const el = vis.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const w = el.offsetWidth, hh = el.offsetHeight; // untransformed size
      const left = r.left - (r.width - w) / 2, top = el.parentElement!.getBoundingClientRect().top + el.offsetTop;
      const cx = left + w * 0.645, cy = top + hh * 0.46;
      const stageTop = el.closest('[data-stage]')!.getBoundingClientRect().top;
      const stageH = window.innerHeight - h;
      const screenW = w * 0.84 * 0.74;
      setShift({ x: window.innerWidth / 2 - cx, y: stageTop + stageH / 2 - cy, s: Math.max(2.4, (window.innerWidth / screenW) * 1.15) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [pin]);

  // Play the showreel only while it is on screen.
  useMotionValueEvent(p, 'change', (v) => setLive(v > 0.45));
  useEffect(() => {
    const v = video.current; if (!v) return;
    if (live) v.play().catch(() => {}); else v.pause();
  }, [live]);

  const content = (
    <div className={`wrap relative grid w-full items-center gap-10 pb-12 pt-2 max-md:flex max-md:flex-col max-md:items-stretch max-md:gap-0 md:pb-20 md:pt-6 md:pt-10 lg:grid-cols-[1fr_1fr] lg:gap-0 ${pin ? 'lg:py-0' : 'lg:pb-[5vw] lg:pt-[4vw]'}`}>
      <motion.div className="relative z-10 min-w-0 max-md:contents" style={pin ? { opacity: fade, y: textY } : undefined}>
        <h1 id="hero-heading" className="order-1 mt-4 font-display text-[40px] md:mt-7 md:text-[8vw] font-extrabold leading-[1.05] tracking-[-0.035em] lg:mt-0 lg:whitespace-nowrap lg:text-[4.7vw] min-[1440px]:text-[68px]">
          <Line d={0.1} reduce={reduce}>Digital Experiences</Line>
          <Line d={0.24} reduce={reduce}>That <span className="text-teal">Drive Growth.</span></Line>
        </h1>

          <motion.p {...fadeUp(0.3, reduce)} className="order-2 mt-5 max-w-[56ch] text-[17px] md:mt-7 leading-relaxed text-[#4a4e5a] md:text-[19px]">
            We design, build, and grow digital experiences that help businesses stand out, connect with customers, and achieve real results.
          </motion.p>

          <motion.ul {...fadeUp(0.42, reduce)} className="mt-9 grid grid-cols-4 max-md:hidden gap-2 sm:gap-5 lg:max-w-[620px]" aria-label="Our services">
            {tiles.map(({ icon: Icon, label, to }) => (
              <li key={label}>
                <Link to={to} className="group flex flex-col items-center gap-2.5 text-center text-[12px] font-medium leading-tight text-ink sm:text-[15px]">
                  <span className="grid aspect-[1.35/1] w-full max-w-[104px] place-items-center rounded-2xl bg-[#e6f4f4]/80 shadow-[0_10px_24px_-18px_rgba(1,154,157,.6)] text-teal-deep transition-all duration-300 group-hover:-translate-y-1 group-hover:bg-teal group-hover:text-white group-hover:shadow-[0_14px_28px_-14px_rgba(1,154,157,.7)]">
                    <Icon className="h-6 w-6 sm:h-8 sm:w-8" strokeWidth={1.8} />
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </motion.ul>

          {/* phones: one row of small chips */}
          <motion.ul {...fadeUp(0.42, reduce)} className="order-3 -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden" aria-label="Our services">
            {tiles.map(({ icon: Icon, label, to }) => (
              <li key={label} className="shrink-0">
                <Link to={to} className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[#e6f4f4] px-3.5 text-[13.5px] font-medium text-ink active:bg-teal active:text-white">
                  <Icon className="h-4 w-4 text-teal-deep" strokeWidth={2} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </motion.ul>

          <motion.div {...fadeUp(0.55, reduce)} className="order-5 mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/contact" className="group inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-teal px-8 text-[16px] font-semibold text-white transition-colors duration-300 hover:bg-teal-deep">
              Let's Talk <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link to="/work" className="group inline-flex min-h-[54px] items-center justify-center gap-2.5 whitespace-nowrap rounded-full border-[1.5px] border-teal px-8 text-[16px] font-semibold text-ink transition-colors duration-300 hover:bg-teal hover:text-white">
              Explore Our Work <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </motion.div>
      </motion.div>

      <Visual zoom={pin ? { ref: vis, style: { scale, x: zx, y: zy, transformOrigin: '64.5% 46%' } } : undefined} screenIn={pin ? screenIn : undefined} />
    </div>
  );

  return (
    <FxCtx.Provider value={{ mx: mouse ? rawX : still, my: mouse ? rawY : still, fade: pin ? cardFade : full }}>
      <section
        ref={outer}
        aria-labelledby="hero-heading"
        data-pin-nav={pin ? '' : undefined}
        className={`relative bg-[#f7f9f9] ${pin ? 'h-[calc(100svh+70svh)]' : 'overflow-hidden'}`}
        onPointerMove={mouse ? (e) => { rawX.set(e.clientX / window.innerWidth - 0.5); rawY.set(e.clientY / window.innerHeight - 0.5); } : undefined}
        onPointerLeave={mouse ? () => { rawX.set(0); rawY.set(0); } : undefined}
      >
        <div data-stage className={pin ? 'sticky flex items-center overflow-hidden' : 'relative'} style={pin ? { top: "var(--nav-h, 96px)", height: "calc(100svh - var(--nav-h, 96px))" } : undefined}>
          {/* soft background wash and curves */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_80%_30%,rgba(1,154,157,.10),transparent_70%)]" />
          <svg aria-hidden viewBox="0 0 1440 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-[120px] w-full" fill="none">
            <path d="M0 180 C 300 40, 700 40, 1440 160" stroke="#019A9D" strokeOpacity=".12" />
            <path d="M400 200 C 700 80, 1100 60, 1440 120" stroke="#019A9D" strokeOpacity=".10" />
          </svg>

          {content}

          {pin && (
            <motion.div className="absolute inset-0 z-20 bg-white" style={{ opacity: reelIn, pointerEvents: live ? 'auto' : 'none' }}>
              <video ref={video} src="/videos/home/evm-showreel.mp4" poster="/videos/home/evm-showreel.webp" muted={muted} loop playsInline preload="none" aria-label="Elite Vision Media showreel" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
                aria-pressed={!muted}
                tabIndex={live ? 0 : -1}
                className="absolute bottom-6 left-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-ink px-5 text-base font-semibold text-white shadow-lg transition-colors hover:bg-teal-deep"
              >
                {muted ? <VolumeX size={18} /> : <Volume2 size={18} />} {muted ? 'Sound on' : 'Sound off'}
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </FxCtx.Provider>
  );
}
