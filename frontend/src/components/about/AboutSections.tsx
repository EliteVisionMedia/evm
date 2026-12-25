import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, useMotionValue, type MotionValue } from 'motion/react';
import { ArrowRight, Phone } from 'lucide-react';
import Reveal from '../Reveal';
import { aboutValues, capabilities, whoWeAre } from '../../data/about';
import { contact, processSteps } from '../../data/site';

const head = 'h-display text-[clamp(38px,5vw,68px)] leading-[1]';

/* 3. Who we are: team photo beside the story. */
export function WhoWeAre() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%']);
  return (
    <section className="section-pad bg-paper">
      <div ref={ref} className="wrap grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <Reveal className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-mist">
          <motion.img style={{ y }} src="/images/about/values-team.webp" alt="The Elite Vision Media team at work" loading="lazy" className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover" />
        </Reveal>
        <div>
          <Reveal><span className="kicker">Who we are</span><h2 className={head}>{whoWeAre.title}</h2></Reveal>
          <Reveal delay={0.08}><p className="mt-7 font-display text-[clamp(20px,2vw,25px)] font-bold leading-[1.4] tracking-[-0.01em]">{whoWeAre.lead}</p></Reveal>
          {whoWeAre.paragraphs.map((t, i) => (
            <Reveal key={i} delay={0.12 + i * 0.05}><p className="mt-5 max-w-[60ch] text-base leading-[1.75] text-slate md:text-[17px]">{t}</p></Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 4. Our work: columns drift at different speeds; tiles tilt gently on hover. */
const COLS = [
  { speed: -12, items: ['/images/work/model/model-04.webp', '/images/work/product/product-05.webp', '/images/work/posters/poster-01.webp', '/images/work/model/model-03.webp'] },
  { speed: 10, items: ['/images/work/product/product-06.webp', '/images/work/model/model-05.webp', '/images/work/posters/poster-02.webp', '/images/work/product/product-07.webp'] },
  { speed: -22, items: ['/images/work/model/model-08.webp', '/images/work/posters/poster-03.webp', '/images/work/product/product-08.webp', '/images/work/model/model-06.webp'] },
];
const altFor = (src: string) => (src.includes('/model/') ? 'Model photoshoot by EVM' : src.includes('/posters/') ? 'Poster designed by EVM' : 'Product shoot by EVM');

function TiltTile({ src }: { src: string }) {
  const [tf, setTf] = useState('');
  const can = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;
  return (
    <div
      onPointerMove={can ? (e) => { const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; setTf(`perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale(1.02)`); } : undefined}
      onPointerLeave={() => setTf('')}
      style={{ transform: tf }}
      className="overflow-hidden rounded-[18px] bg-mist transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] hover:shadow-[0_30px_60px_-30px_rgba(12,13,17,.5)]"
    >
      <img src={src} alt={altFor(src)} loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
    </div>
  );
}

function DriftCol({ items, speed, p, className = '' }: { items: string[]; speed: number; p: MotionValue<number>; className?: string }) {
  const y = useTransform(p, [0, 1], ['0%', `${speed}%`]);
  return <motion.div style={{ y }} className={`flex flex-col gap-3 will-change-transform md:gap-5 ${className}`}>{items.map((s) => <TiltTile key={s} src={s} />)}</motion.div>;
}

export function OurWork() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const still = useMotionValue(0);
  const p = reduce ? still : scrollYProgress;
  return (
    <section className="bg-paper pb-16 md:pb-24 lg:pb-[7vw]">
      <div className="wrap">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div><span className="kicker">Our work</span><h2 className={head}>Frames worth keeping.</h2></div>
          <p className="max-w-[38ch] text-slate">Model photoshoots, product photography and campaign artwork, shot and designed by EVM.</p>
        </Reveal>
        <div ref={ref} className="grid grid-cols-2 gap-3 md:gap-5 lg:h-[120vh] lg:grid-cols-3 lg:overflow-hidden">
          <DriftCol items={COLS[0].items} speed={COLS[0].speed} p={p} />
          <DriftCol items={COLS[1].items} speed={COLS[1].speed} p={p} className="mt-10 lg:-mt-[18vh]" />
          <DriftCol items={COLS[2].items} speed={COLS[2].speed} p={p} className="hidden lg:flex" />
        </div>
        <div className="mt-10 text-center">
          <Link to="/work" className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 px-6 font-semibold text-ink transition-colors hover:border-teal hover:text-teal">See all our work <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}

/* 5. Four crafts: hovering a row shows a preview that follows the cursor; phones show the image in the row. */
export function Crafts() {
  const [img, setImg] = useState<string | null>(null);
  const [hoverable, setHoverable] = useState(false);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28 }), sy = useSpring(y, { stiffness: 260, damping: 28 });
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (min-width: 768px)');
    setHoverable(mq.matches);
    if (!mq.matches) return;
    const move = (e: PointerEvent) => { x.set(e.clientX + 190); y.set(e.clientY); };
    // Scrolling doesn't fire pointerleave, so hide the preview once the cursor is off the rows.
    const scroll = () => { if (!list.current?.querySelector('a:hover')) setImg(null); };
    window.addEventListener('pointermove', move);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('scroll', scroll); };
  }, [x, y]);
  return (
    <section className="section-pad bg-ink text-paper">
      <div className="wrap">
        <Reveal className="mb-10 md:mb-14"><span className="kicker !text-teal">What we do</span><h2 className={head}>Four crafts, one studio.</h2></Reveal>
        <div ref={list} className="border-t border-white/15" onPointerLeave={() => setImg(null)}>
          {capabilities.map((c, i) => (
            <Link key={c.title} to={c.to} onPointerEnter={hoverable ? () => setImg(c.image) : undefined}
              className="group grid gap-3 border-b border-white/15 py-7 md:grid-cols-[64px_1fr_auto] md:items-center md:gap-6 md:py-9">
              <span className="font-display font-bold text-teal">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-display text-[clamp(26px,3.4vw,48px)] font-bold leading-[1.05] tracking-[-0.03em] transition-[transform,color] duration-500 group-hover:translate-x-3 group-hover:text-teal">{c.title}</h3>
              <p className="max-w-[36ch] text-white/75">{c.text}</p>
              <img src={c.image} alt={c.alt} loading="lazy" className="mt-2 aspect-[16/10] w-full rounded-2xl object-cover md:hidden" />
            </Link>
          ))}
        </div>
      </div>
      {hoverable && (
        <motion.div aria-hidden style={{ left: sx, top: sy }} className="pointer-events-none fixed z-40 aspect-[4/5] w-[300px] -translate-x-1/2 -translate-y-1/2">
          <AnimatePresence>
            {img && (
              <motion.img key={img} src={img} alt="" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}
                className="absolute inset-0 h-full w-full rounded-[18px] object-cover shadow-[0_40px_80px_-30px_rgba(0,0,0,.7)]" />
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

/* 6. Values: 2x2 grid; each line fills from grey to ink as you scroll. */
function FillWord({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const color = useTransform(p, [i / n, (i + 1) / n], ['rgba(12,13,17,0.18)', 'rgba(12,13,17,1)']);
  return <motion.span style={{ color }}>{w} </motion.span>;
}
function ValueCard({ title, short }: { title: string; short: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 35%'] });
  const words = short.split(' ');
  return (
    <div ref={ref} className="bg-paper px-8 py-10 md:px-10 md:py-11">
      <h3 className="text-[15px] font-extrabold uppercase tracking-[0.12em] text-teal-deep">{title}</h3>
      <p className="mt-4 font-display text-[clamp(24px,2.6vw,36px)] font-bold leading-[1.2] tracking-[-0.02em]">
        {reduce ? short : words.map((w, i) => <FillWord key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
      </p>
    </div>
  );
}
export function Values() {
  return (
    <section className="section-pad bg-paper">
      <div className="wrap">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div><span className="kicker">Our values</span><h2 className={head}>What we stand for.</h2></div>
          <p className="max-w-[30ch] text-slate">We fuel bold ideas, driving them forward with sharp strategy.</p>
        </Reveal>
        <div className="grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 md:grid-cols-2">
          {aboutValues.map((v) => <ValueCard key={v.title} title={v.title} short={v.short} />)}
        </div>
      </div>
    </section>
  );
}

/* 7. Process: pinned on desktop, one step at a time. Phones and reduce motion list all four. */
function ProcessIntro({ active, p }: { active?: number; p?: MotionValue<number> }) {
  return (
    <div>
      <span className="kicker !text-teal">Our creative process</span>
      <h2 className="h-display max-w-[11ch] text-[clamp(38px,5vw,64px)] leading-[0.98]">Discover. Strategy. Create. Deliver.</h2>
      <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-white/75">We start with the business problem, not with a list of platforms or tools.</p>
      {p && <div aria-hidden className="mt-9 flex gap-2.5">{processSteps.map((_, i) => <Bar key={i} i={i} p={p} active={active === i} />)}</div>}
    </div>
  );
}
function Bar({ i, p }: { i: number; p: MotionValue<number>; active: boolean }) {
  const n = processSteps.length;
  const scaleX = useTransform(p, [i / n, (i + 1) / n], [0, 1]);
  return <span className="relative h-[3px] w-[70px] overflow-hidden rounded bg-white/20"><motion.span style={{ scaleX }} className="absolute inset-0 origin-left bg-teal" /></span>;
}
function Step({ s, big }: { s: (typeof processSteps)[number]; big?: boolean }) {
  return (
    <div>
      <span className={`block font-display font-extrabold leading-[0.9] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_#019A9D] ${big ? 'text-[clamp(90px,13vw,180px)]' : 'text-[72px]'}`}>{s.number}</span>
      <h3 className="mt-3 font-display text-[clamp(32px,4vw,56px)] font-bold tracking-[-0.03em]">{s.title}</h3>
      <p className="mt-3 max-w-[34ch] text-lg text-white/80">{s.description}</p>
    </div>
  );
}
export function Process() {
  const reduce = useReducedMotion();
  const [pin, setPin] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 600px)');
    const on = () => setPin(mq.matches && !reduce);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [reduce]);
  if (!pin) {
    return (
      <section className="section-pad bg-ink text-paper">
        <div className="wrap grid gap-12">
          <ProcessIntro />
          <div className="grid gap-10 md:grid-cols-2">{processSteps.map((s) => <Reveal key={s.number}><Step s={s} /></Reveal>)}</div>
        </div>
      </section>
    );
  }
  return <PinnedProcess />;
}
function PinnedProcess() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.min(processSteps.length - 1, Math.floor(v * processSteps.length))));
  return (
    <section ref={ref} className="relative bg-ink text-paper" style={{ height: `${100 + processSteps.length * 70}vh` }}>
      <div className="sticky top-0 flex h-screen items-center">
        <div className="wrap grid w-full items-center gap-20 lg:grid-cols-[1fr_1.2fr]">
          <ProcessIntro active={active} p={scrollYProgress} />
          <div className="relative min-h-[340px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0 flex flex-col justify-center">
                <Step s={processSteps[active]} big />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 9. Start a project. Phone and WhatsApp come from the site-wide contact details. */
export function StartProject() {
  return (
    <section className="section-pad bg-paper text-center">
      <div className="wrap">
        <Reveal>
          <span className="kicker">Start a project</span>
          <h2 className="h-display mx-auto max-w-[16ch] text-[clamp(40px,6vw,84px)] leading-[0.98]">Let’s create something meaningful together.</h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-lg text-slate">Have an idea, a project or a vision for your brand? Let’s bring it to life.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-ink px-7 font-semibold text-white transition-[background,transform] hover:-translate-y-0.5 hover:bg-teal-deep">Start a project <ArrowRight size={17} /></Link>
            <a href={contact.whatsappWithText("Hi EVM, I'd like to start a project.")} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full bg-teal px-7 font-semibold text-white transition-transform hover:-translate-y-0.5">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-[18px] w-[18px]"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.9-2.8-1.2-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3Z" /></svg>WhatsApp us
            </a>
            <a href={contact.phoneHref} className="inline-flex min-h-[54px] items-center gap-2.5 rounded-full border-[1.5px] border-ink/25 px-7 font-semibold text-ink transition-[border-color,transform] hover:-translate-y-0.5 hover:border-teal"><Phone size={18} />Call {contact.phoneDisplay}</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
