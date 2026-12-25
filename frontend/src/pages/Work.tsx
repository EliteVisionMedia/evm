import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowRight, Play } from 'lucide-react';
import Modal from '../components/work/Modal';
import ReelGrid from '../components/work/ReelGrid';
import ReelCarousel from '../components/work/ReelCarousel';
import HeroCardStack from '../components/work/HeroCardStack';
import { workHeroCards } from '../data/workHero';
import { industryDirectory } from '../data/industryClients';
import EditorialGallery from '../components/work/EditorialGallery';
import WebsiteShowcase from '../components/work/WebsiteShowcase';
import ServiceCTA from '../components/services/ServiceCTA';
import useSeo, { breadcrumbSchema } from '../lib/useSeo';
import { catFromSlug, photos, slugFromCat, stats, videos, websites, type Category } from '../data/portfolio';

const ease = [0.22, 1, 0.36, 1] as const;

const seo = {
  title: 'Our Work | Video, Photography, Design & Websites | Elite Vision Media',
  description: 'Explore the Elite Vision Media portfolio: reels, model and product photography and websites from our Coimbatore studio.',
  path: '/work',
  schema: [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Our Work', path: '/work' }])],
};

/** Keeps --work-nav-h equal to the navbar's real height, so the hero can fill exactly one screen. */
const SHOWREEL = '/videos/reels/showreel.mp4';
const SHOWREEL_POSTER = '/videos/reels/showreel.webp';

/** "Watch showreel": opens the full showreel, with sound, in a popup (close button or Esc). */
function ShowreelLink({ onOpen, className = '' }: { onOpen: () => void; className?: string }) {
  return (
    <button type="button" onClick={onOpen} className={`group inline-flex items-center gap-2 text-[14px] font-semibold text-ink transition-colors hover:text-teal-deep sm:px-1 sm:text-[15px] ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-white shadow-[0_0_0_5px_rgba(1,154,157,.15)] transition-transform group-hover:scale-110 sm:h-9 sm:w-9"><Play size={14} fill="currentColor" className="ml-0.5" /></span>
      Watch showreel
    </button>
  );
}

function useNavHeight() {
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const set = () => document.documentElement.style.setProperty('--work-nav-h', `${header.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(header);
    return () => { ro.disconnect(); document.documentElement.style.removeProperty('--work-nav-h'); };
  }, []);
}

/**
 * Work hero: fills the first screen (100svh minus the navbar), leaving the filter tabs (66px) on its
 * bottom edge. Two columns on desktop, text above a smaller fan on phones. Type and cards scale with
 * both screen width and height (clamp + svh), so short laptop screens shrink instead of cutting off.
 */
function Hero({ onPick, onView }: { onPick: (c: Category) => void; onView: () => void }) {
  useNavHeight();
  const words = 'Work that speaks louder than words.'.split(' ');
  const shown = stats.filter((s) => s.verified);
  const [reel, setReel] = useState(false);
  const closeReel = useCallback(() => setReel(false), []);
  return (
    <section className="flex min-h-[calc(100svh-var(--work-nav-h,80px)-66px)] overflow-x-clip">
      <div className="wrap grid flex-1 content-center items-center gap-[clamp(14px,3svh,40px)] py-[clamp(14px,3svh,48px)] lg:py-[clamp(10px,2svh,48px)] lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-[clamp(20px,2.5vw,48px)] min-[1600px]:ml-[calc((100%-1440px)/2)] min-[1600px]:mr-[max(40px,calc((100%-1440px)/2-180px))] min-[1600px]:max-w-none">
        <div data-float-avoid className="max-lg:text-left">
          <motion.div className="flex items-center justify-between gap-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
            <span className="kicker">Our work</span>
            {/* Phones: on the kicker line, so it adds no height and the tabs stay on the first screen. */}
            <ShowreelLink onOpen={() => setReel(true)} className="mb-4 sm:hidden" />
          </motion.div>
          <h1 className="h-display text-[clamp(36px,10.5vw,64px)] md:max-w-[13ch] lg:max-w-[6.9em] leading-[0.98] md:text-[clamp(56px,8vw,76px)] lg:text-[clamp(48px,min(5.6vw,10svh),88px)]">
            {words.map((w, i) => (
              <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
                <motion.span className={`inline-block ${i === 3 ? 'text-teal' : ''}`} initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease }}>{w}&nbsp;</motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="mt-[clamp(10px,2.4svh,28px)] max-w-[46ch] text-[clamp(15px,1.1vw+0.4svh,19px)] leading-relaxed text-slate" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.45, ease }}>
            Every image, video, website and brand identity we've crafted, all in one place. Browse our complete showcase below.
          </motion.p>
          {/* Stats render only once each figure is marked verified in data/portfolio.ts. */}
          {shown.length > 0 && (
            <div className="mt-6 flex gap-8 md:gap-12">
              {shown.map((s) => (
                <div key={s.label}><p className="h-display text-4xl md:text-5xl">{s.value}</p><p className="mt-1 text-sm text-slate">{s.label}</p></div>
              ))}
            </div>
          )}
          <motion.div className="mt-[clamp(16px,3svh,36px)] flex flex-wrap gap-2 min-[380px]:gap-2.5 sm:gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.6, ease }}>
            <button type="button" onClick={onView} className="group/b relative inline-flex min-h-[48px] items-center gap-2 overflow-hidden rounded-full bg-ink px-4 text-[13.5px] font-semibold text-white min-[380px]:px-5 min-[380px]:text-[14px] sm:px-6 sm:text-[15px]">
              <span className="absolute inset-0 origin-left scale-x-0 bg-teal-deep transition-transform duration-500 group-hover/b:scale-x-100" />
              <span className="relative">View our work</span><ArrowDown size={16} className="relative transition-transform group-hover/b:translate-y-0.5" />
            </button>
            <Link to="/contact" className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 px-4 text-[13.5px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal min-[380px]:px-5 min-[380px]:text-[14px] sm:px-6 sm:text-[15px]">
              Start a project <ArrowRight size={16} />
            </Link>
            <ShowreelLink onOpen={() => setReel(true)} className="hidden min-h-[48px] sm:inline-flex" />
          </motion.div>
        </div>
        {/* Left column is exactly as wide as the headline (it wraps at 13ch), so the fan gets the rest.
            Right gutter keeps the fan clear of the floating social buttons; screens 1600px+ also let
            the fan use part of the empty page margin, so large screens get bigger cards. */}
        <div className="lg:pr-[max(0px,calc(120px-min(5vw,72px)))] lg:[container-type:inline-size]">
          <HeroCardStack cards={workHeroCards} onPick={(c) => { onPick(c as Category); onView(); }} />
        </div>
      </div>
      <Modal open={reel} label="Elite Vision Media showreel" onClose={closeReel}>
        <video src={SHOWREEL} poster={SHOWREEL_POSTER} controls autoPlay playsInline preload="none" className="mx-auto block aspect-video w-[min(calc(100vw-2rem),1200px,calc(85vh*16/9))] rounded-[18px] bg-black" />
      </Modal>
    </section>
  );
}

/** Soft teal glow behind the centred reel. */
const reelGlow = <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[min(70vw,640px)] -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-teal/35 blur-[90px]" />;

function CategoryBar({ active, onPick }: { active: Category; onPick: (c: Category) => void }) {
  // Stick directly under the navbar, following its real on-screen position as it slides
  // in and out, so there is never a gap (or overlap) above the bar on any screen size.
  const bar = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  // Keep the chosen tab in view when the row is wider than the screen.
  useEffect(() => {
    const r = row.current, b = r?.querySelector<HTMLElement>(`[data-tab="${active}"]`);
    if (r && b) r.scrollTo({ left: Math.max(0, b.offsetLeft - 20), behavior: 'smooth' });
  }, [active]);
  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      const header = document.querySelector('header');
      const top = header ? Math.max(0, Math.round(header.getBoundingClientRect().bottom)) : 0;
      if (top !== last && bar.current) {
        bar.current.style.top = `${top}px`;
        // Stacked project cards pin just below this bar (see WebsiteShowcase).
        document.documentElement.style.setProperty('--work-bar-bottom', `${top + bar.current.offsetHeight}px`);
        last = top;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); document.documentElement.style.removeProperty('--work-bar-bottom'); };
  }, []);
  return (
    <div
      ref={bar}
      data-float-avoid
      className="sticky top-0 z-30 border-y border-mist bg-paper shadow-[0_8px_24px_-16px_rgba(0,0,0,.35)]"
    >
      {/* One row on every screen; on phones it swipes sideways and snaps to each tab. */}
      <div ref={row} role="tablist" aria-label="Filter work by category" className="wrap flex snap-x snap-mandatory scroll-px-5 flex-nowrap gap-2 overflow-x-auto overscroll-x-contain py-3 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden max-md:[mask-image:linear-gradient(90deg,#000_88%,transparent)]">
        {TABS.map(({ cat: c, label }) => (
          <button key={c} type="button" role="tab" aria-selected={active === c} data-tab={c} onClick={() => onPick(c)}
            className={`relative min-h-[40px] shrink-0 snap-start whitespace-nowrap rounded-full px-4 text-[14px] font-medium transition-colors duration-300 ${active === c ? 'text-white' : 'bg-white text-slate ring-1 ring-inset ring-mist hover:text-teal-deep hover:ring-teal/40'}`}>
            {active === c && <motion.span layoutId="work-cat" className="absolute inset-0 rounded-full bg-teal" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Head({ kicker, title, sub, dark, tight }: { kicker: string; title: string; sub?: string; dark?: boolean; tight?: boolean }) {
  return (
    <div className={`wrap ${tight ? 'mb-8 md:mb-8 lg:mb-6' : 'mb-10 md:mb-14'} flex flex-col justify-between gap-4 md:flex-row md:items-end`}>
      <div>
        <span className={`kicker ${dark ? '!text-teal' : ''}`}>{kicker}</span>
        <h2 className="h-display text-[10vw] leading-[1] md:text-[6vw] lg:text-[4.6vw] min-[1440px]:text-[68px]">{title}</h2>
      </div>
      {sub && <p className={`max-w-[38ch] ${dark ? 'text-white/60' : 'text-slate'}`}>{sub}</p>}
    </div>
  );
}

/** The five filter tabs. Older, finer categories (from saved links and the navbar) fold into one of these. */
const TABS: { cat: Category; label: string }[] = [
  { cat: 'All Work', label: 'All Work' },
  { cat: 'Website Design & Development', label: 'Websites' },
  { cat: 'Video Production', label: 'Video' },
  { cat: 'Photography', label: 'Photography' },
  { cat: 'Branding & Creative Design', label: 'Branding' },
];
const toTab = (c: Category): Category => {
  if (c === 'Reels & Short Videos') return 'Video Production';
  if (c === 'Model Photoshoots' || c === 'Product Shoots') return 'Photography';
  if (c === 'Social Media Creatives') return 'All Work';
  return c;
};
/** Which sections each tab shows. Video = reels + films; Photography = model + product shoots. */
const sectionsFor = (c: Category) => {
  const all = c === 'All Work';
  return {
    websites: all || c === 'Website Design & Development',
    reels: all || c === 'Video Production',
    films: all || c === 'Video Production',
    photos: all || c === 'Photography',
    design: all || c === 'Branding & Creative Design',
  };
};

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.4 } };

export default function Work() {
  useSeo(seo);
  const [params, setParams] = useSearchParams();
  const rawCat = catFromSlug(params.get('category'));
  const urlCat = rawCat && toTab(rawCat);
  const [cat, setCat] = useState<Category>(urlCat ?? 'All Work');
  const top = useRef<HTMLDivElement>(null);
  // Navbar links (/work?category=...) switch the filter and bring the gallery into view.
  // A plain /work link (no category) always means All Work, even if a filter was chosen earlier.
  useEffect(() => {
    if (!urlCat) { setCat('All Work'); return; }
    setCat(urlCat);
    const t = setTimeout(() => { const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70; window.scrollTo({ top: y, behavior: 'smooth' }); }, 250);
    return () => clearTimeout(t);
  }, [urlCat]);
  const show = sectionsFor(cat);
  // Our reels, then every vertical reel from the industry client pages (each titled with its own brand).
  const reels = useMemo(() => {
    const own = videos.filter((v) => v.cats.includes('Reels & Short Videos'));
    const seen = new Set(own.map((v) => v.video));
    const fromIndustries = industryDirectory.flatMap((d) => d.clients.flatMap((cl) => {
      const list = cl.visuals.filter((x) => x.shape === 'reel' && x.video && !seen.has(x.video));
      return list.map((x, i) => { seen.add(x.video); return { id: `ind-${cl.slug}-${i}`, title: list.length > 1 ? `${cl.name} ${i + 1}` : cl.name, type: 'Reel', cats: ['Reels & Short Videos' as Category], poster: x.src, video: x.video, placeholder: false }; });
    }));
    return [...own, ...fromIndustries];
  }, []);
  const films = useMemo(() => videos.filter((v) => v.cats.includes('Video Production')), []);
  // Photography: model + product shoots (filtered by the sub-category when one is picked). Design: posters & creative work.
  const pics = useMemo(() => photos.filter((p) => p.cats.includes('Photography')), []);
  const designs = useMemo(() => photos.filter((p) => p.cats.includes('Branding & Creative Design')), []);
  const anything = show.websites || show.reels || show.films || (show.photos && pics.length > 0) || show.design;

  const pick = (c: Category) => {
    c = toTab(c);
    setCat(c);
    const slug = slugFromCat(c);
    setParams(slug ? { category: slug } : {}, { replace: true, preventScrollReset: true });
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: 'smooth' });
  };

  return (
    <main>
      <Hero onPick={pick} onView={() => { const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70; window.scrollTo({ top: y, behavior: 'smooth' }); }} />
      <div ref={top} id="work-gallery" className="scroll-mt-20" />
      <CategoryBar active={cat} onPick={pick} />
      <AnimatePresence mode="popLayout" initial={false}>
        {show.websites && (
          <motion.section key="web" {...fade} id="websites" className="pb-16 pt-8 md:pb-24 md:pt-10 lg:pt-6">
            <Head tight kicker="Website design & development" title="Digital experiences built for brands." sub="From engaging storefronts to business websites, we design digital experiences that bring brands closer to their customers." />
            <div className="wrap"><WebsiteShowcase items={websites} /></div>
          </motion.section>
        )}
        {(show.reels || show.films) && (
          <motion.section key={`dark-${show.reels}-${show.films}`} {...fade} id="videos" className="bg-ink pb-16 pt-[clamp(28px,5svh,96px)] text-paper md:pb-24">
            {show.reels && (
              <div id="reels" className="scroll-mt-[calc(var(--work-bar-bottom,140px)+8px)]">
                <ReelCarousel items={reels} glow={reelGlow} head={<Head dark tight kicker="Reels & short videos" title="Made for the scroll." sub="Short-form vertical reels shot and edited by EVM. Tap any reel to play it with sound." />} />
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
            <Head kicker="Photography" title="Frames worth keeping." sub="Model photoshoots and product photography, shot by EVM." />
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
