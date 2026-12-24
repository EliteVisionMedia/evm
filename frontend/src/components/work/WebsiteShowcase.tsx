import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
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

/** One website project: large desktop + phone mockup beside brand info and actions. */
export function WebsiteProjectCard({ w, i }: { w: WebsiteItem; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease }}
      className={`grid items-center gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-[5vw] ${i % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}
    >
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(8% 8% 8% 8% round 28px)', opacity: 0 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1 }}
        viewport={{ once: true, margin: '0px 0px -12% 0px' }}
        transition={{ duration: 1.1, ease }}
      >
        <DeviceMockup desktop={w.screenshot} mobile={w.mobileScreenshot} name={w.name} url={w.url} href={projectPath(w.slug)} hrefLabel={`Explore the ${w.name} project`} />
      </motion.div>
      <div>
        <div className="flex items-center gap-3">
          <span className="whitespace-nowrap font-display text-sm font-bold text-teal">Project {String(i + 1).padStart(2, '0')}</span>
          <span className="h-px w-8 bg-teal/40" />
          <span className="text-xs font-semibold uppercase tracking-[0.1em] text-slate">{w.category}</span>
        </div>
        <h3 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] md:text-[44px] md:leading-[1.05]">{w.name}</h3>
        <p className="mt-4 max-w-[42ch] text-slate md:text-lg">{w.description}</p>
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

/** One project in a white card; slides up and settles as it scrolls into view. */
function ProjectCard({ w, i }: { w: WebsiteItem; i: number }) {
  return (
    <div className="overflow-hidden rounded-[32px] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(12,13,17,.45)] ring-1 ring-mist md:p-10 lg:p-12">
      <WebsiteProjectCard w={w} i={i} />
    </div>
  );
}

export default function WebsiteShowcase({ items }: { items: WebsiteItem[] }) {
  return (
    <div className="space-y-8 md:space-y-12">
      {items.map((w, i) => <ProjectCard key={w.slug} w={w} i={i} />)}
    </div>
  );
}
