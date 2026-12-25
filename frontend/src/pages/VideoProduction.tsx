import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useReducedMotion } from 'motion/react';
import { Play, Volume2, X } from 'lucide-react';
import ServiceSplitHero from '../components/services/ServiceSplitHero';
import ServiceOverview from '../components/services/ServiceOverview';
import ServiceFAQ from '../components/services/ServiceFAQ';
import ServiceCTA from '../components/services/ServiceCTA';
import RelatedServices from '../components/services/RelatedServices';
import CenteredHeading from '../components/CenteredHeading';
import ScrollServices, { type MediaRender } from '../components/services/ScrollServices';
import useSeo, { breadcrumbSchema, faqSchema, serviceSchema } from '../lib/useSeo';
import { vpCta, vpFaqs, vpFeatures, vpHero, vpMore, vpOverview, vpProcess, vpSeo } from '../data/videoProduction';

const ease = [0.22, 1, 0.36, 1] as const;

/** Cinematic scene backdrops (pure CSS, illustrative only). */
const scenes = {
  dusk: 'radial-gradient(40% 30% at 50% 62%, rgba(255,190,120,.55), transparent 70%), linear-gradient(180deg, #0c0d11 0%, #123b44 45%, #019A9D 62%, #0c0d11 63%, #07070a 100%)',
  studio: 'radial-gradient(30% 45% at 30% 35%, rgba(255,255,255,.35), transparent 70%), radial-gradient(50% 60% at 75% 70%, rgba(1,154,157,.55), transparent 65%), linear-gradient(140deg, #07070a, #1a1c25)',
  city: 'radial-gradient(6% 6% at 20% 30%, rgba(111,211,212,.9), transparent), radial-gradient(5% 5% at 70% 40%, rgba(255,200,140,.8), transparent), radial-gradient(7% 7% at 45% 65%, rgba(1,154,157,.9), transparent), radial-gradient(4% 4% at 85% 75%, rgba(255,255,255,.6), transparent), linear-gradient(180deg, #07070a, #0f2a30)',
  product: 'radial-gradient(35% 40% at 50% 50%, rgba(1,154,157,.8), transparent 70%), radial-gradient(60% 30% at 50% 100%, rgba(255,255,255,.12), transparent), #0c0d11',
  motion: 'conic-gradient(from 210deg at 60% 50%, #019A9D, #0c0d11 25%, #017F82 50%, #0c0d11 75%, #019A9D)',
};


function PlayButton({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const s = size === 'lg' ? 'h-20 w-20 md:h-24 md:w-24' : 'h-14 w-14';
  return (
    <span className={`relative grid ${s} place-items-center rounded-full bg-teal text-white shadow-[0_0_0_10px_rgba(1,154,157,.18)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-110`}>
      <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-teal/40 [animation-duration:2.4s]" />
      <Play size={size === 'lg' ? 28 : 20} fill="currentColor" className="relative ml-1" />
    </span>
  );
}

/** Lightbox shown when a play button is pressed. No real footage yet, so it says so plainly. */
function Player({ open, title, onClose }: { open: boolean; title: string; onClose: () => void }) {
  const src = srcFor(title);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} preview`}
          className="fixed inset-0 z-[100] grid place-items-center bg-black/85 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            transition={{ duration: 0.5, ease }}
            onClick={(e) => e.stopPropagation()}
            className="relative aspect-video w-full max-w-[1100px] overflow-hidden rounded-[20px] text-white"
            style={{ background: scenes.studio }}
          >
            {src ? (
              <video key={title} src={`${src}.mp4`} poster={`${src}.webp`} controls autoPlay playsInline preload="none" className="absolute inset-0 h-full w-full bg-black object-contain" />
            ) : (<>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div className="px-6">
                <span className="kicker !text-teal">{title}</span>
                <p className="font-display text-2xl font-bold md:text-4xl">Showreel coming soon</p>
                <p className="mx-auto mt-3 max-w-[40ch] text-sm text-white/60 md:text-base">EVM's video work will play here once it is added to the site.</p>
              </div>
            </div>
            <div className="absolute inset-x-5 bottom-5 flex items-center gap-3 text-xs text-white/70">
              <Play size={14} fill="currentColor" />
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                <motion.div className="h-full bg-teal" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 8, ease: 'linear', repeat: Infinity }} />
              </div>
              <span>00:00</span>
            </div>
            </>)}
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close video" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/15 transition-colors hover:bg-white hover:text-ink">
              <X size={20} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Real EVM videos (public/videos/reels). Played full size, with sound, in the Player. */
const videoFor: Record<string, string> = {
  'EVM Showreel': 'brand-film',
  'EVM Brand Film': 'video-project-15',
  'Corporate Film': 'video-project-4',
  'Fashion Reel': 'reel-29',
  'Food & Product Reel': 'ecofresh',
  'Lifestyle Reel': 'edm-bar-06',
};

/**
 * Real video per service (path without extension; .mp4 + .webp poster). Each is EVM's own work for that kind of video.
 * No entry = no matching video yet, and the panel says so instead of showing an unrelated clip.
 */
const serviceVideo: Record<string, { src: string; vertical?: boolean; note: string }> = {
  corporate: { src: '/videos/industries/corporate/fanuc/video-01', note: 'FANUC corporate film' },
  promotional: { src: '/videos/reels/abiyam', vertical: true, note: 'Abiyam product ad' },
  'brand-films': { src: '/videos/reels/brand-film', note: 'EVM brand film' },
  explainer: { src: '/videos/industries/corporate/admaak/video-02', vertical: true, note: 'Admaak display case product explainer' },
  reels: { src: '/videos/reels/reel-29', vertical: true, note: 'Fashion reel' },
  motion: { src: '/videos/reels/showreel', note: 'EVM showreel with motion graphics' },
};
/** Path (no extension) for any title the Player can open: gallery labels or service ids. */
const srcFor = (t: string) => (videoFor[t] ? `/videos/reels/${videoFor[t]}` : serviceVideo[t]?.src);

const gallery: { label: string; type: string; cls: string; aspect: string; fit?: boolean }[] = [
  { label: 'Corporate Film', type: 'Corporate video', cls: 'md:col-span-2', aspect: 'aspect-video' },
  { label: 'Fashion Reel', type: 'Reels & Shorts', cls: 'md:row-span-2', aspect: 'aspect-[9/16] md:aspect-auto md:h-full' },
  { label: 'Food & Product Reel', type: 'Product video', cls: '', aspect: 'aspect-[4/3]', fit: true },
  { label: 'Lifestyle Reel', type: 'Reels & Shorts', cls: '', aspect: 'aspect-[4/3]', fit: true },
];

/** Real video tile: lightweight poster, muted preview only while hovered, click to play with sound. */
function VideoThumb({ label, type, aspect, fit, onPlay }: { label: string; type: string; aspect: string; fit?: boolean; onPlay: () => void }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(false);
  const f = videoFor[label];
  return (
    <button type="button" onClick={onPlay} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} aria-label={`Play ${label}`} className={`group relative block w-full overflow-hidden rounded-[20px] bg-black text-left ${aspect}`}>
      {/* Vertical reels in a landscape tile: show the whole frame (so on-screen titles aren't cut) over a blurred copy. */}
      {fit && <img src={`/videos/reels/${f}.webp`} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl brightness-[.6]" />}
      <img src={`/videos/reels/${f}.webp`} alt="" loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full ${fit ? 'object-contain' : 'object-cover'} transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]`} />
      {hover && !reduce && <video src={`/videos/reels/${f}.mp4`} muted autoPlay loop playsInline preload="none" className={`absolute inset-0 h-full w-full ${fit ? 'object-contain' : 'object-cover'}`} />}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
      <span className="absolute left-4 top-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/85">
        <span className="rec-dot h-2 w-2 rounded-full bg-[#ff4d4d]" /> {type}
      </span>
      <span className="absolute inset-0 grid place-items-center"><PlayButton size="sm" /></span>
      <span className="absolute bottom-5 left-4 right-4 font-display text-lg font-bold tracking-[-0.015em] text-white md:text-xl">{label}</span>
    </button>
  );
}

function Gallery({ onPlay }: { onPlay: (t: string) => void }) {
  return (
    <section className="wrap section-pad">
      <div className="mb-8 flex flex-col justify-between gap-3 md:mb-10 md:flex-row md:items-end">
        <h2 className="h-display text-[9vw] leading-[1.05] md:text-[5vw] lg:text-[3.6vw] min-[1440px]:text-[52px]">Formats we produce.</h2>
        <p className="max-w-[38ch] text-base text-ink/80">Real work shot and edited by EVM. Hover to preview, click to watch with sound.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        {gallery.map((g, i) => (
          <motion.div
            key={g.label}
            className={g.cls}
            initial={{ opacity: 0, clipPath: 'inset(18% 8% 0% 8% round 20px)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 1, delay: i * 0.1, ease }}
          >
            <VideoThumb label={g.label} type={g.type} aspect={g.aspect} fit={g.fit} onPlay={() => onPlay(g.label)} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/** Timeline: horizontal on desktop with a playhead that runs along as you scroll; vertical on mobile. */
function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const reduce = useReducedMotion();
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 28 });
  const n = vpProcess.steps.length;
  const [reached, setReached] = useState(reduce ? n : 0);
  useMotionValueEvent(p, 'change', (v) => { if (!reduce) setReached(Math.floor(v * (n - 1) + 0.05) + 1); });
  return (
    <section className="wrap section-pad">
      <CenteredHeading kicker="Our process" title={vpProcess.title} sub={vpProcess.sub} />
      <div ref={ref} className="relative">
        {/* Grey track, with the teal line drawn over it as the visitor scrolls (full at once with reduced motion). */}
        <span aria-hidden className="absolute left-[19px] top-0 h-full w-[2px] bg-mist md:left-0 md:top-[19px] md:h-[2px] md:w-full" />
        <motion.span aria-hidden style={{ scaleX: reduce ? 1 : p }} className="absolute left-0 top-[19px] hidden h-[2px] w-full origin-left bg-teal md:block" />
        <motion.span aria-hidden style={{ scaleY: reduce ? 1 : p }} className="absolute left-[19px] top-0 h-full w-[2px] origin-top bg-teal md:hidden" />
        <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
          {vpProcess.steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ duration: 0.7, delay: i * 0.12, ease }}
              className="group relative pl-14 md:pl-0"
            >
              <span className={`absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full font-display text-sm font-bold text-white ring-8 ring-paper transition-colors duration-500 group-hover:bg-teal md:relative ${i < reached ? 'bg-teal' : 'bg-ink'}`}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="rounded-[20px] md:mt-8">
                <h3 className="font-display text-2xl font-bold tracking-[-0.015em]">{s.title}</h3>
                <p className="mt-2 text-base leading-[1.7] text-ink/80">{s.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}


/** Video slot for the shared services section: the service's real video, or a clear "no video yet" note. */
function vpMedia(onPlay: (t: string) => void, reduce: boolean | null): MediaRender {
  return (f, { active, compact }) => {
    const v = serviceVideo[f.id];
    if (!v) return <div className={`grid aspect-video place-items-center rounded-[18px] border border-dashed border-white/20 px-6 text-center text-base text-white/70 ${compact ? 'w-[24vw] xl:w-[min(30vw,460px)]' : 'w-full xl:w-[380px] min-[1440px]:w-[440px]'}`}>Project visuals coming soon</div>;
    return (
      <button type="button" onClick={() => onPlay(f.id)} aria-label={`Play ${v.note} with sound`}
        className={`group relative overflow-hidden rounded-[18px] bg-black ring-1 ring-white/10 ${compact ? (v.vertical ? 'aspect-[9/16] h-[min(52svh,460px)]' : 'aspect-video w-[24vw] xl:w-[min(30vw,460px)]') : v.vertical ? 'mx-auto aspect-[9/16] w-[min(100%,260px)] xl:w-[230px] min-[1440px]:w-[260px]' : 'aspect-video w-full xl:w-[380px] min-[1440px]:w-[440px]'}`}>
        <img src={`${v.src}.webp`} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        {active && !reduce && <video key={v.src} src={`${v.src}.mp4`} muted autoPlay loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />}
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <span className="absolute inset-0 grid place-items-center"><PlayButton size="sm" /></span>
        <span className="absolute inset-x-3 bottom-3 text-left text-sm font-semibold text-white">{v.note}</span>
      </button>
    );
  };
}

function Services({ onPlay }: { onPlay: (t: string) => void }) {
  const reduce = useReducedMotion();
  return <ScrollServices tone="dark" features={vpFeatures} kicker="What we offer" title="Our video production services." sub="Creative video solutions for businesses, brands and digital platforms." media={vpMedia(onPlay, reduce)} />;
}

function More() {
  return (
    <section className="bg-ink text-paper">
      <div className="wrap section-pad">
        <div className="mb-10 grid gap-4 md:mb-14 lg:grid-cols-2 lg:items-end">
          <div>
            <span className="kicker !text-teal">Our approach</span>
            <h2 className="h-display text-[9vw] leading-[1.05] md:text-[5vw] lg:text-[3.6vw] min-[1440px]:text-[52px]">{vpMore.title}</h2>
          </div>
          <p className="max-w-[40ch] text-base text-white/80 md:text-lg lg:justify-self-end">{vpMore.sub}</p>
        </div>
        <div className="grid gap-px overflow-hidden rounded-[22px] bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {vpMore.items.map((m, i) => (
            <motion.div
              key={m.title}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.1 }}
              className="group relative bg-ink p-6 transition-colors duration-500 hover:bg-[#10262a] md:p-8"
            >
              <span className="font-display text-sm font-bold text-teal">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-8 font-display text-xl font-bold tracking-[-0.01em] md:text-2xl">{m.title}</h3>
              <p className="mt-2 text-base text-white/80">{m.text}</p>
              <span aria-hidden className="absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-teal transition-transform duration-500 group-hover:scale-x-100" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const schema = [
  serviceSchema('Video Production', vpSeo.description, vpSeo.path, vpFeatures.map((f) => f.title)),
  breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Video Production', path: vpSeo.path }]),
  faqSchema(vpFaqs),
];

export default function VideoProduction() {
  useSeo({ ...vpSeo, schema });
  const [playing, setPlaying] = useState<string | null>(null);
  return (
    <main>
      <ServiceSplitHero
        {...vpHero}
        dark
        crumb="Video Production"
        bgVideo={{ src: '/videos/reels/video-project-4.mp4', poster: '/videos/reels/video-project-4.webp' }}
        overlay={
          <button type="button" onClick={() => setPlaying('Corporate Film')} aria-label="Play this film with sound" className="absolute bottom-6 left-5 grid h-14 w-14 md:left-auto place-items-center rounded-full bg-teal text-white shadow-lg transition-transform hover:scale-110 md:bottom-10 md:right-28 md:h-16 md:w-16">
            <Volume2 size={22} />
          </button>
        }
        primary={{ label: 'Start Your Video Project', to: '/contact' }}
        secondary={{ label: 'Explore Our Work', to: '/work' }}
      />
      <Gallery onPlay={setPlaying} />
      <ServiceOverview {...vpOverview} />
      <Services onPlay={setPlaying} />
      <Timeline />
      <More />
      <ServiceFAQ title="Questions about video production." faqs={vpFaqs} />
      <RelatedServices current="video-production" />
      <ServiceCTA title={vpCta.title} text={vpCta.text} button="Start Your Video Project" secondary="Contact EVM" />
      <Player open={!!playing} title={playing ?? ''} onClose={() => setPlaying(null)} />
    </main>
  );
}
