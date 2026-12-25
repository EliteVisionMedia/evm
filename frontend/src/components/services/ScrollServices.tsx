import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import CenteredHeading from '../CenteredHeading';
import { detailByFeature, detailPath } from '../../data/serviceDetails';
import type { Feature } from '../../data/digitalMarketing';

const ease = [0.22, 1, 0.36, 1] as const;
const STEP_SVH = 55; // scroll distance per service, in % of screen height

type Tone = 'dark' | 'light';
export type MediaRender = (f: Feature, o: { active: boolean; compact: boolean }) => ReactNode;

const T = {
  dark: {
    section: 'bg-ink text-paper', h2: 'text-paper', sub: 'text-white/80', text: 'text-white/85', faint: 'text-white/55',
    panel: 'bg-white/[0.05] ring-1 ring-white/10', itemOn: 'bg-white/[0.08]', itemHover: 'hover:bg-white/[0.04]',
    labelOn: 'text-white', labelOff: 'text-white/70 group-hover:text-white', iconOff: 'bg-white/[0.06] text-teal',
    track: 'bg-white/[0.06]', link: 'text-teal', acc: 'divide-white/10 bg-white/[0.04] ring-1 ring-white/10', chev: 'text-white/70',
  },
  light: {
    section: 'bg-paper text-ink', h2: 'text-ink', sub: 'text-ink/75', text: 'text-ink/80', faint: 'text-ink/50',
    panel: 'bg-white ring-1 ring-mist shadow-[0_30px_60px_-40px_rgba(1,127,130,.35)]', itemOn: 'bg-white shadow-[0_10px_30px_-18px_rgba(1,127,130,.45)]', itemHover: 'hover:bg-white/70',
    labelOn: 'text-ink', labelOff: 'text-ink/65 group-hover:text-ink', iconOff: 'bg-[#e6f4f4] text-teal-deep',
    track: 'bg-ink/[0.06]', link: 'text-teal-deep', acc: 'divide-mist bg-white ring-1 ring-mist', chev: 'text-ink/60',
  },
} as const;

/** True when the scroll-pinned desktop layout should be used (wide, tall enough, motion allowed). */
function usePinnable() {
  const reduce = useReducedMotion();
  const q = '(min-width: 1024px) and (min-height: 680px)';
  const [ok, setOk] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setOk(m.matches);
    on(); m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return ok && !reduce;
}

/** Description, checklist and "Learn more" for one service, with an optional media slot beside it. */
function Body({ f, tone, media, active, compact }: { f: Feature; tone: Tone; media?: MediaRender; active: boolean; compact: boolean }) {
  const t = T[tone];
  const detail = detailByFeature(f.id);
  const m = media?.(f, { active, compact });
  return (
    <div className={m ? (compact ? 'grid h-full grid-cols-[minmax(0,1fr)_auto] items-start gap-6 xl:gap-8' : 'grid gap-6 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-start xl:gap-8') : ''}>
      <div>
        <p className={`max-w-[62ch] text-base leading-[1.65] ${t.text} ${compact ? '' : 'md:text-lg'}`}>{f.text}</p>
        <span className={`${compact ? 'mt-[clamp(10px,2svh,24px)]' : 'mt-6'} block text-sm font-semibold uppercase tracking-[0.1em] ${t.link}`}>{f.listTitle}</span>
        <ul className={`mt-3 grid ${compact ? `gap-[clamp(4px,0.9svh,10px)] ${m ? '' : 'gap-x-8 xl:grid-cols-2'}` : `gap-2.5 sm:grid-cols-2 ${m ? 'xl:grid-cols-1' : ''}`}`}>
          {f.items.map((it) => (
            <li key={it} className={`flex items-start gap-2.5 text-base ${t.text}`}><Check size={18} className="mt-0.5 flex-none text-teal" strokeWidth={2.5} />{it}</li>
          ))}
        </ul>
        {detail && (
          <Link to={detailPath(detail)} className={`group/l ${compact ? 'mt-[clamp(12px,2.4svh,28px)]' : 'mt-7'} inline-flex items-center gap-2 text-base font-semibold ${t.link}`}>
            Learn more <span className="sr-only">about {f.title}</span><ArrowRight size={17} className="transition-transform duration-300 group-hover/l:translate-x-1" />
          </Link>
        )}
      </div>
      {m}
    </div>
  );
}

/** Thin progress line along the bottom of a list item: fills while that service is on screen. */
function StepLine({ progress, i, n, tone }: { progress: MotionValue<number>; i: number; n: number; tone: Tone }) {
  const fill = useTransform(progress, (v) => Math.min(1, Math.max(0, v * n - i)));
  return (
    <span aria-hidden className={`absolute inset-x-3.5 bottom-0 h-[2px] overflow-hidden rounded-full ${T[tone].track}`}>
      <motion.span style={{ scaleX: fill }} className="absolute inset-0 origin-left bg-teal" />
    </span>
  );
}

interface Props { features: Feature[]; kicker: string; title: string; sub: string; tone?: Tone; media?: MediaRender }

/**
 * Desktop: pins below the navbar; scrolling steps through each service (reverse when scrolling up), ~55% of a
 * screen each, then releases. No snapping, scrolling never blocked. Clicking / arrow keys on the list scroll to
 * that service. Phones, short screens and reduced motion: an accordion. A URL hash (#id) opens that service.
 */
function Pinned({ features, kicker, title, sub, tone = 'dark', media, startId }: Props & { startId: string | null }) {
  const t = T[tone];
  const N = features.length;
  const wrap = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [nav, setNav] = useState(96);
  useEffect(() => {
    const read = () => setNav(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 96);
    read();
    const ro = new ResizeObserver(read);
    const h = document.querySelector('header');
    if (h) ro.observe(h);
    return () => ro.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: wrap, offset: [`start ${nav}px`, 'end end'] });
  const { scrollYProgress: enter } = useScroll({ target: wrap, offset: ['start 70%', `start ${nav}px`] });
  const headSize = useTransform(enter, [0, 1], ['clamp(36px,4.2vw,60px)', 'clamp(28px,2.4vw,40px)']);
  const [idx, setIdx] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setIdx(Math.min(N - 1, Math.max(0, Math.floor(v * N)))));

  const goTo = useCallback((i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - nav;
    const dist = el.offsetHeight - (window.innerHeight - nav);
    window.scrollTo({ top: top + dist * ((i + 0.5) / N), behavior: 'smooth' });
  }, [nav, N]);
  useEffect(() => {
    if (!startId) return;
    const i = features.findIndex((f) => f.id === startId);
    if (i < 0) return;
    const tm = window.setTimeout(() => goTo(i), 300);
    return () => window.clearTimeout(tm);
  }, [startId, goTo, features]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const j = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? Math.min(N - 1, i + 1) : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? Math.max(0, i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    goTo(j);
    tabs.current[j]?.focus({ preventScroll: true });
  };
  const cur = features[idx];
  return (
    <div ref={wrap} data-pin-nav style={{ height: `calc(100svh - ${nav}px + ${N * STEP_SVH}svh)` }} className="relative">
      <div style={{ top: nav, height: `calc(100svh - ${nav}px)` }} className="sticky flex flex-col overflow-hidden">
        <div className="wrap flex min-h-0 w-full flex-1 flex-col py-[clamp(16px,3svh,40px)]">
          <div className="mb-[clamp(14px,2.6svh,32px)] flex items-end justify-between gap-6">
            <div>
              <span className="kicker">{kicker}</span>
              <motion.h2 style={{ fontSize: headSize }} className={`h-display leading-[1.02] ${t.h2}`}>{title}</motion.h2>
            </div>
            <p className={`hidden max-w-[34ch] text-base xl:block ${t.sub}`}>{sub}</p>
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(230px,280px)_minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(250px,320px)_minmax(0,1fr)] xl:gap-12">
            <div role="tablist" aria-orientation="vertical" aria-label={title} className="flex flex-col justify-center gap-1">
              {features.map((f, i) => {
                const on = i === idx;
                return (
                  <button key={f.id} id={`tab-${f.id}`} ref={(el) => { tabs.current[i] = el; }} role="tab" aria-selected={on} aria-controls="svc-panel" tabIndex={on ? 0 : -1}
                    onClick={() => goTo(i)} onKeyDown={(e) => onKey(e, i)}
                    className={`group relative flex items-center gap-3.5 overflow-hidden rounded-[14px] px-3.5 py-[clamp(6px,1.1svh,12px)] text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${on ? t.itemOn : t.itemHover}`}>
                    <StepLine progress={scrollYProgress} i={i} n={N} tone={tone} />
                    <span className={`grid h-10 w-10 flex-none place-items-center rounded-xl transition-colors duration-300 ${on ? 'bg-teal text-white' : t.iconOff}`}><f.icon size={19} /></span>
                    <span className={`font-display text-[17px] font-bold leading-tight tracking-[-0.01em] transition-colors ${on ? t.labelOn : t.labelOff}`}>{f.title}</span>
                  </button>
                );
              })}
            </div>
            <div id="svc-panel" data-float-avoid role="tabpanel" aria-labelledby={`tab-${cur.id}`} className={`min-h-0 overflow-hidden rounded-[24px] p-[clamp(20px,3svh,40px)] ${t.panel}`}>
              <AnimatePresence mode="wait">
                <motion.div key={cur.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease }} className="flex h-full flex-col">
                  <span className={`font-display text-sm font-bold ${t.faint}`}>{String(idx + 1).padStart(2, '0')} / {String(N).padStart(2, '0')}</span>
                  <h3 className="mt-1.5 font-display text-[clamp(24px,2.2vw,34px)] font-bold leading-tight tracking-[-0.015em]">{cur.title}</h3>
                  <div className="mt-[clamp(10px,2svh,20px)] min-h-0 flex-1"><Body f={cur} tone={tone} media={media} active compact /></div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Accordion({ features, kicker, title, sub, tone = 'dark', media, startId }: Props & { startId: string | null }) {
  const t = T[tone];
  const [open, setOpen] = useState<string | null>(startId ?? features[0].id);
  useEffect(() => { if (startId) setOpen(startId); }, [startId]);
  return (
    <div className={`wrap section-pad ${tone === 'dark' ? '[&_h2]:text-paper [&_h2+p]:!text-white/80' : '[&_h2+p]:!text-ink/75'}`}>
      <CenteredHeading kicker={kicker} title={title} sub={sub} />
      <div className={`mx-auto max-w-[1000px] divide-y overflow-hidden rounded-[22px] ${t.acc}`}>
        {features.map((f) => {
          const on = open === f.id;
          return (
            <div key={f.id} id={`m-${f.id}`} className="scroll-mt-24">
              <h3>
                <button type="button" aria-expanded={on} aria-controls={`acc-${f.id}`} onClick={() => setOpen(on ? null : f.id)}
                  className="flex w-full items-center gap-3.5 px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal sm:px-6">
                  <span className={`grid h-10 w-10 flex-none place-items-center rounded-xl ${on ? 'bg-teal text-white' : t.iconOff}`}><f.icon size={19} /></span>
                  <span className="flex-1 font-display text-lg font-bold leading-tight">{f.title}</span>
                  <ChevronDown size={20} className={`flex-none transition-transform duration-300 ${t.chev} ${on ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div id={`acc-${f.id}`} role="region" aria-label={f.title} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden">
                    <div className="px-4 pb-6 sm:px-6"><Body f={f} tone={tone} media={media} active={on} compact={false} /></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ScrollServices(props: Props) {
  const pin = usePinnable();
  const { hash } = useLocation();
  const id = hash.slice(1);
  const startId = props.features.some((f) => f.id === id) ? id : null;
  useEffect(() => {
    if (!startId || pin) return;
    const tm = window.setTimeout(() => document.getElementById(`m-${startId}`)?.scrollIntoView({ behavior: 'smooth' }), 250);
    return () => window.clearTimeout(tm);
  }, [startId, pin]);
  return (
    <section id="services" className={T[props.tone ?? 'dark'].section}>
      {pin ? <Pinned {...props} startId={startId} /> : <Accordion {...props} startId={startId} />}
    </section>
  );
}
