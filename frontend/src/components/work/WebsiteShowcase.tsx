import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import DeviceMockup from './DeviceMockup';
import type { WebsiteItem } from '../../data/portfolio';

const ease = [0.22, 1, 0.36, 1] as const;

export const projectPath = (slug: string) => `/our-work/${slug}`;

export function LiveButton({ url, dark }: { url: string; dark?: boolean }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`group/b relative inline-flex min-h-[48px] items-center gap-2.5 overflow-hidden rounded-full px-6 py-3 text-[15px] font-semibold text-white ${dark ? 'bg-teal' : 'bg-teal'}`}>
      <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-500 group-hover/b:scale-x-100" />
      <span className="relative">View Live Website</span><ArrowUpRight size={17} className="relative transition-transform group-hover/b:rotate-45" />
    </a>
  );
}

/**
 * One website project. Every card uses the same grid (mockup 1.5fr, text 1fr) and alternates sides,
 * so they read as a matching set. The text column has a fixed description area so cards line up.
 */
export function WebsiteProjectCard({ w, i, animate = true }: { w: WebsiteItem; i: number; animate?: boolean }) {
  const reduce = useReducedMotion();
  const off = reduce || !animate;
  return (
    <motion.article
      initial={off ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease }}
      className={`grid h-full items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-[4vw] ${i % 2 ? 'lg:grid-cols-[1fr_1.5fr] lg:[&>*:first-child]:order-2' : ''}`}
    >
      <DeviceMockup interactive desktop={w.screenshot} mobile={w.mobileScreenshot} name={w.name} url={w.url} href={projectPath(w.slug)} hrefLabel={`Explore the ${w.name} project`} />
      <div>
        <div className="flex items-center gap-3">
          <span className="whitespace-nowrap font-display text-sm font-bold text-teal">Project {String(i + 1).padStart(2, '0')}</span>
          <span className="h-px w-8 bg-teal/40" />
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-slate">{w.category}</span>
        </div>
        <h3 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] md:text-[44px] md:leading-[1.05]">{w.name}</h3>
        <p className="mt-4 max-w-[42ch] text-slate md:text-lg lg:line-clamp-5 lg:min-h-[8.5em]">{w.description}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {w.url && <LiveButton url={w.url} />}
          <Link to={projectPath(w.slug)} className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal">
            Explore Project <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

const cardCls = 'overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(12,13,17,.45)] ring-1 ring-mist md:p-10 lg:px-12 lg:py-10';

/**
 * Desktop: each card pins under the category bar and the next one slides up over it, while the
 * one underneath shrinks and dims a little. Cards are sized to fit the screen, so nothing is cut off.
 * Phones, short screens and reduced motion get a plain list.
 */
function useStack() {
  const reduce = useReducedMotion();
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px) and (min-height: 700px)');
    const on = () => setOk(mq.matches && !reduce);
    on(); mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [reduce]);
  return ok;
}

function StackCard({ w, i, n, p }: { w: WebsiteItem; i: number; n: number; p: MotionValue<number> }) {
  const start = i / n, end = (i + 1) / n;
  const last = i === n - 1;
  const scale = useTransform(p, [start, end], [1, last ? 1 : 0.94]);
  const dim = useTransform(p, [start, end], [0, last ? 0 : 0.35]);
  return (
    <div className="sticky" style={{ top: `calc(var(--work-bar-bottom, 140px) + ${20 + i * 14}px)`, zIndex: i + 1 }}>
      <motion.div style={{ scale }} className={`relative origin-top ${cardCls} h-[calc(100vh-190px)] max-h-[720px]`}>
        <WebsiteProjectCard w={w} i={i} animate={false} />
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-ink" />
      </motion.div>
    </div>
  );
}

function Stack({ items }: { items: WebsiteItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <div ref={ref} className="flex flex-col gap-[30vh]">
      {items.map((w, i) => <StackCard key={w.slug} w={w} i={i} n={items.length} p={scrollYProgress} />)}
    </div>
  );
}

export default function WebsiteShowcase({ items }: { items: WebsiteItem[] }) {
  const stack = useStack();
  if (stack && items.length > 1) return <Stack items={items} />;
  return (
    <div className="space-y-8 md:space-y-12">
      {items.map((w, i) => <div key={w.slug} className={cardCls}><WebsiteProjectCard w={w} i={i} /></div>)}
    </div>
  );
}
