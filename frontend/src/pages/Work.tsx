import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import ReelGrid from '../components/work/ReelGrid';
import EditorialGallery from '../components/work/EditorialGallery';
import WebsiteShowcase from '../components/work/WebsiteShowcase';
import ServiceCTA from '../components/services/ServiceCTA';
import useSeo, { breadcrumbSchema } from '../lib/useSeo';
import { catFromSlug, categories, photos, sectionFor, slugFromCat, stats, videos, websites, type Category, type VideoItem } from '../data/portfolio';

const ease = [0.22, 1, 0.36, 1] as const;

const seo = {
  title: 'Our Work | Video, Photography, Design & Websites | Elite Vision Media',
  description: 'Explore the Elite Vision Media portfolio: reels, model and product photography and websites from our Coimbatore studio.',
  path: '/work',
  schema: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Our Work', path: '/work' }])],
};

/** Fanned stack of real EVM reel posters; drifts with the pointer and spreads apart on scroll. */
function PosterFan() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const spread = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.25]);
  const posters = videos.filter((v) => !v.wide && v.poster).slice(0, 5);
  const mid = (posters.length - 1) / 2;
  useEffect(() => {
    if (reduce) return;
    const move = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [reduce, mx, my]);
  return (
    <div ref={ref} aria-hidden className="relative mx-auto hidden h-[560px] w-full max-w-[560px] [perspective:1400px] lg:block">
      <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: useTransform(sx, [-0.5, 0.5], [10, -10]), rotateX: useTransform(sy, [-0.5, 0.5], [-8, 8]) }}>
        {posters.map((v, i) => {
          const o = i - mid;
          return (
            <motion.div key={v.id} className="absolute left-1/2 top-1/2 w-[34%]"
              initial={reduce ? false : { opacity: 0, y: '-30%', rotate: 0 }}
              animate={{ opacity: 1, y: '-50%', rotate: o * 7 }}
              transition={{ duration: 1.1, delay: 0.3 + i * 0.08, ease }}
              style={{ x: useTransform(spread, (s) => `${-50 + o * 30 * s}%`), y: '-50%', zIndex: 10 - Math.abs(Math.round(o)), translateZ: -Math.abs(o) * 60 }}>
              <div className="aspect-[9/16] overflow-hidden rounded-[20px] bg-ink shadow-[0_40px_70px_-30px_rgba(12,13,17,.6)] ring-1 ring-black/5">
                <img src={v.poster} alt="" className="h-full w-full object-cover" />
              </div>
            </motion.div>
          );
        })}
      </motion.div>
      <div className="absolute bottom-[17%] left-1/2 h-10 w-2/3 -translate-x-1/2 rounded-[50%] bg-ink/20 blur-2xl" />
    </div>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const words = 'Work that speaks louder than words.'.split(' ');
  const shown = stats.filter((s) => s.verified);
  return (
    <section className="wrap grid items-center gap-10 overflow-x-clip pb-12 pt-10 md:pb-16 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:pt-14">
      <div>
      <motion.span className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>Our work</motion.span>
      <h1 className="h-display max-w-[14ch] text-[13vw] leading-[0.98] md:text-[9vw] lg:text-[5.6vw] min-[1440px]:text-[84px]">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
            <motion.span className={`inline-block ${i === 3 ? 'text-teal' : ''}`} initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease }}>{w}&nbsp;</motion.span>
          </span>
        ))}
      </h1>
      <div className="mt-8 grid gap-8">
        <motion.p className="max-w-[46ch] text-base text-slate md:text-lg" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5, ease }}>
          Every image, video, website and brand identity we've crafted, all in one place. Browse our complete showcase below.
        </motion.p>
        {/* Stats render only once each figure is marked verified in data/portfolio.ts. */}
        {shown.length > 0 && (
          <div className="flex gap-8 md:gap-12">
            {shown.map((s) => (
              <div key={s.label}><p className="h-display text-4xl md:text-5xl">{s.value}</p><p className="mt-1 text-sm text-slate">{s.label}</p></div>
            ))}
          </div>
        )}
      </div>
      <motion.a
        href="#work-gallery"
        aria-label="Scroll to the work"
        className="mt-10 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-slate transition-colors hover:text-teal md:mt-12"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.6 }}
      >
        <span className="relative grid h-11 w-7 justify-center rounded-full border border-ink/25 pt-2">
          <motion.span className="h-2 w-1 rounded-full bg-teal" animate={reduce ? undefined : { y: [0, 12, 0], opacity: [1, 0.2, 1] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }} />
        </span>
        Scroll to explore <ArrowDown size={14} />
      </motion.a>
      </div>
      <PosterFan />
    </section>
  );
}

/** Scale/dim each reel by its distance from the screen centre: the centre reel is large and bright, the rest recede. */
function focusCards(root: HTMLElement | null) {
  if (!root) return;
  const mid = window.innerWidth / 2;
  root.querySelectorAll<HTMLElement>('li').forEach((li) => {
    const r = li.getBoundingClientRect();
    const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (r.width * 1.6));
    li.style.transform = `scale(${1.08 - d * 0.3})`;
    li.style.opacity = String(1 - d * 0.6);
    li.style.zIndex = String(Math.round((1 - d) * 10));
  });
}

/**
 * Focus carousel for reels. Desktop: the section pins and scrolling moves the row sideways.
 * Touch / small screens: swipe row that snaps each reel to the centre. Both enlarge the centre reel.
 */
function ReelRail({ items, head }: { items: VideoItem[]; head?: ReactNode }) {
  const reduce = useReducedMotion();
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const swipe = useRef<HTMLDivElement>(null);
  const [dist, setDist] = useState(0);
  const [pin, setPin] = useState(false);
  useEffect(() => {
    const measure = () => {
      const on = window.innerWidth >= 1024 && !reduce;
      setPin(on);
      setDist(on && track.current ? Math.max(0, track.current.scrollWidth - window.innerWidth) : 0);
      if (!reduce) focusCards(on ? track.current : swipe.current);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [reduce, items.length, pin]);
  // Side padding lets the first and last reel reach the centre.
  const pad = 'px-[calc(50vw-clamp(200px,min(21vw,calc((100vh-440px)*9/16)),320px)/2)]';
  const glow = <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[70%] w-[min(60vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-teal/35 blur-[90px]" />;
  if (!pin) return (
    <div className="relative">
      {head}
      {glow}
      <div ref={swipe} onScroll={() => !reduce && focusCards(swipe.current)}
        className={`relative snap-x snap-mandatory overflow-x-auto py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&_li]:snap-center ${pad}`}>
        <ReelGrid items={items} variant="reel" rail />
      </div>
    </div>
  );
  return <PinnedRail items={items} head={head} dist={dist} pad={pad} glow={glow} outer={outer} track={track} reduce={!!reduce} />;
}

/** Pinned desktop rail. Separate component so the scroll tracker binds to the section once it exists. */
function PinnedRail({ items, head, dist, pad, glow, outer, track, reduce }: { items: VideoItem[]; head?: ReactNode; dist: number; pad: string; glow: ReactNode; outer: RefObject<HTMLDivElement>; track: RefObject<HTMLDivElement>; reduce: boolean }) {
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  // Short hold at both ends: the first reel sits centred when the section pins, the last one when it releases.
  const x = useTransform(scrollYProgress, [0.08, 0.92], [0, -dist]);
  const bar = useTransform(scrollYProgress, [0.08, 0.92], ['0%', '100%']);
  useEffect(() => (reduce ? undefined : x.on('change', () => requestAnimationFrame(() => focusCards(track.current)))), [x, reduce, track]);
  return (
    <div ref={outer} style={{ height: `calc(100vh + ${dist * 1.25}px)` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-32">
        <div className="[&>div]:!mb-6">{head}</div>
        {glow}
        <motion.div ref={track} style={{ x }} className={`relative w-max ${pad}`}>
          <ReelGrid items={items} variant="reel" rail />
        </motion.div>
        <div className="relative mx-auto mt-10 h-[2px] w-[240px] overflow-hidden rounded bg-white/10"><motion.div style={{ width: bar }} className="h-full bg-teal" /></div>
      </div>
    </div>
  );
}

function CategoryBar({ active, onPick }: { active: Category; onPick: (c: Category) => void }) {
  // Stick directly under the navbar, following its real on-screen position as it slides
  // in and out, so there is never a gap (or overlap) above the bar on any screen size.
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const header = document.querySelector('header');
      const top = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
      if (top !== last && bar.current) { bar.current.style.top = `${top}px`; last = top; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      ref={bar}
      className="sticky top-0 z-30 border-y border-mist bg-paper shadow-[0_8px_24px_-16px_rgba(0,0,0,.35)]"
    >
      <div role="tablist" aria-label="Filter work by category" className="wrap flex gap-2 overflow-x-auto py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <button key={c} type="button" role="tab" aria-selected={active === c} onClick={() => onPick(c)}
            className={`relative min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors duration-300 ${active === c ? 'text-white' : 'bg-white text-slate ring-1 ring-inset ring-mist hover:text-teal-deep hover:ring-teal/40'}`}>
            {active === c && <motion.span layoutId="work-cat" className="absolute inset-0 rounded-full bg-teal" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Head({ kicker, title, sub, dark }: { kicker: string; title: string; sub?: string; dark?: boolean }) {
  return (
    <div className="wrap mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
      <div>
        <span className={`kicker ${dark ? '!text-teal' : ''}`}>{kicker}</span>
        <h2 className="h-display text-[10vw] leading-[1] md:text-[6vw] lg:text-[4.6vw] min-[1440px]:text-[68px]">{title}</h2>
      </div>
      {sub && <p className={`max-w-[38ch] ${dark ? 'text-white/60' : 'text-slate'}`}>{sub}</p>}
    </div>
  );
}

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.4 } };

export default function Work() {
  useSeo(seo);
  const [params, setParams] = useSearchParams();
  const urlCat = catFromSlug(params.get('category'));
  const [cat, setCat] = useState<Category>(urlCat ?? 'All Work');
  const top = useRef<HTMLDivElement>(null);
  // Navbar links (/work?category=...) switch the filter and bring the gallery into view.
  useEffect(() => {
    if (!urlCat) return;
    setCat(urlCat);
    const t = setTimeout(() => { const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70; window.scrollTo({ top: y, behavior: 'smooth' }); }, 250);
    return () => clearTimeout(t);
  }, [urlCat]);
  const show = sectionFor(cat);
  const reels = useMemo(() => videos.filter((v) => v.cats.includes('Reels & Short Videos')), []);
  const films = useMemo(() => videos.filter((v) => v.cats.includes('Video Production')), []);
  // Photography: model + product shoots (filtered by the sub-category when one is picked). Design: posters & creative work.
  const pics = useMemo(() => photos.filter((p) => (cat === 'All Work' || cat === 'Photography' ? p.cats.includes('Photography') : p.cats.includes(cat))), [cat]);
  const designs = useMemo(() => photos.filter((p) => p.cats.includes('Branding & Creative Design')), []);
  const anything = show.websites || show.reels || show.films || (show.photos && pics.length > 0) || show.design;

  const pick = (c: Category) => {
    setCat(c);
    const slug = slugFromCat(c);
    setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true });
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <main>
      <Hero />
      <div ref={top} id="work-gallery" className="scroll-mt-20" />
      <CategoryBar active={cat} onPick={pick} />
      <AnimatePresence mode="popLayout" initial={false}>
        {show.websites && (
          <motion.section key="web" {...fade} id="websites" className="section-pad">
            <Head kicker="Website design & development" title="Digital experiences built for brands." sub="From engaging storefronts to business websites, we design digital experiences that bring brands closer to their customers." />
            <div className="wrap"><WebsiteShowcase items={websites} /></div>
          </motion.section>
        )}
        {(show.reels || show.films) && (
          <motion.section key={`dark-${show.reels}-${show.films}`} {...fade} id="videos" className="bg-ink py-16 text-paper md:py-24">
            {show.reels && (
              <div id="reels">
                <ReelRail items={reels} head={<Head dark kicker="Reels & short videos" title="Made for the scroll." sub="Short-form vertical reels shot and edited by EVM. Tap any reel to play it with sound." />} />
              </div>
            )}
            {show.films && (
              <div id="video-production" className={show.reels ? 'mt-20 border-t border-white/10 pt-16 md:mt-28 md:pt-24' : ''}>
                <Head dark kicker="Video production" title="Stories told through motion." sub="Showreels and corporate films produced by EVM. Click to watch with sound." />
                <div className="wrap"><ReelGrid items={films} variant="film" /></div>
              </div>
            )}
          </motion.section>
        )}
        {show.photos && pics.length > 0 && (
          <motion.section key={`photos-${cat}`} {...fade} id="photography" className="section-pad">
            <Head kicker={cat === 'All Work' ? 'Photography' : cat} title="Frames worth keeping." sub="Model photoshoots and product photography, shot by EVM." />
            <div className="wrap"><EditorialGallery items={pics} /></div>
          </motion.section>
        )}
        {show.design && designs.length > 0 && (
          <motion.section key="design" {...fade} id="branding" className="bg-white section-pad">
            <Head kicker="Branding & creative design" title="Designed to be noticed." sub="Posters and campaign artwork created by EVM." />
            <div className="wrap"><EditorialGallery items={designs} /></div>
          </motion.section>
        )}
        {!anything && (
          <motion.section key={`empty-${cat}`} {...fade} className="section-pad">
            <div className="wrap text-center">
              <span className="kicker">{cat}</span>
              <h2 className="h-display mx-auto max-w-[18ch] text-[9vw] leading-[1.02] md:text-[5vw] lg:text-[56px]">New work coming soon.</h2>
              <p className="mx-auto mt-4 max-w-[46ch] text-slate">We're preparing our latest {cat.toLowerCase()} projects for this page. Want to see examples now? Get in touch.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link to="/contact" className="inline-flex min-h-[44px] items-center rounded-full bg-teal px-6 font-semibold text-white transition-colors hover:bg-teal-deep">Ask for samples</Link>
                <button type="button" onClick={() => pick('All Work')} className="inline-flex min-h-[44px] items-center rounded-full border border-ink/20 px-6 font-semibold text-ink transition-colors hover:border-teal hover:text-teal">View all work</button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      <div className="pt-16 md:pt-24">
        <ServiceCTA title="Have a project in mind? Let's make it next." button="Start Your Project" secondary="Contact EVM" />
      </div>
    </main>
  );
}
