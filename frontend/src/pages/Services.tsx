import { Motif } from '../components/services/ServiceCard';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { dmFeatures } from '../data/digitalMarketing';
import { wdFeatures } from '../data/webDesign';
import { vpFeatures } from '../data/videoProduction';
import ServiceCTA from '../components/services/ServiceCTA';
import { Link } from 'react-router-dom';
import { industries, industryPath } from '../data/industries';
import { servicePages, type ServicePage } from '../data/services';

const ease = [0.22, 1, 0.36, 1] as const;

/** 3-4 services taken from each service page's own list. */
const subServices: Record<string, string[]> = {
  'digital-marketing': dmFeatures.slice(0, 4).map((f) => f.title),
  'web-design-development': wdFeatures.slice(0, 4).map((f) => f.title),
  'video-production': vpFeatures.slice(0, 4).map((f) => f.title),
};

/** Row media. Placeholder visuals until the real picks are approved. */
function RowMedia({ s }: { s: ServicePage }) {
  return (
    <div className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]" style={{ background: s.art }}>
      <Motif slug={s.slug} />
    </div>
  );
}

function ServiceRow({ s, i }: { s: ServicePage; i: number }) {
  const reduce = useReducedMotion();
  const flip = i % 2 === 1;
  const from = reduce ? {} : { opacity: 0, y: 40 };
  return (
    <motion.article
      initial={from}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease }}
      className="group grid items-center gap-6 border-t border-line py-8 first:border-t-0 first:pt-0 md:gap-10 md:py-12 lg:grid-cols-2 lg:gap-16 lg:py-14"
    >
      <Link to={s.path} aria-label={s.title} tabIndex={-1} className={`relative block aspect-[16/10] overflow-hidden rounded-[22px] ${flip ? 'lg:order-2' : ''}`}>
        <RowMedia s={s} />
      </Link>
      <div className="min-w-0">
        <span className="font-display text-sm font-bold tracking-[0.12em] text-teal-deep">{s.number}</span>
        <h2 className="mt-2 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink md:text-[40px] lg:text-[44px]">
          <Link to={s.path} className="hover:text-teal-deep">{s.title}</Link>
        </h2>
        <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ink/80 md:text-lg">{s.summary}</p>
        <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {subServices[s.slug].map((t) => (
            <li key={t} className="flex items-start gap-2.5 text-base text-ink/85">
              <span aria-hidden className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-teal" />{t}
            </li>
          ))}
        </ul>
        <Link to={s.path} className="mt-8 inline-flex items-center gap-2 text-base font-semibold text-teal-deep">
          Explore Service
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#e6f4f4] transition-all duration-300 group-hover:rotate-45 group-hover:bg-teal-deep group-hover:text-white"><ArrowUpRight size={16} /></span>
        </Link>
      </div>
    </motion.article>
  );
}

function IndustryLinks({ only }: { only?: string[] }) {
  const list = industries.filter((i) => !only || only.includes(i.slug));
  return (
    <section className="wrap pb-12 md:pb-16">
      <div className="flex flex-col gap-4 rounded-[22px] border border-mist bg-white p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div><span className="kicker !mb-1">Industries</span><p className="font-display text-xl font-bold tracking-[-0.01em]">See how we apply this for your industry.</p></div>
        <div className="flex flex-wrap gap-2">
          {list.map((i) => <Link key={i.slug} to={industryPath(i.slug)} className="rounded-full border border-mist px-4 py-2 text-sm font-semibold transition-colors hover:border-teal hover:text-teal-deep">{i.name} →</Link>)}
          <Link to="/industries" className="rounded-full bg-teal px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-deep">All industries →</Link>
        </div>
      </div>
    </section>
  );
}

export default function Services() {
  return (
    <>
      <section className="wrap pb-6 pt-8 md:pb-10 md:pt-12">
        <div className="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-16">
          <div>
            <motion.span className="kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>What we do</motion.span>
            <motion.h1 className="h-display text-[44px] leading-[1.02] md:text-[64px] lg:text-[72px]" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.05, ease }}>Our Services</motion.h1>
          </div>
          <motion.p className="max-w-[60ch] text-base leading-relaxed text-ink/80 md:text-lg" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease }}>
            At Elite Vision Media, we bring marketing, web development and video production together to help businesses
            build a stronger digital presence. Creative thinking, strategic marketing and digital experiences designed to move your business forward.
          </motion.p>
        </div>
      </section>

      <section className="wrap pb-16 md:pb-24">
        {servicePages.map((s, i) => <ServiceRow key={s.slug} s={s} i={i} />)}
      </section>

      <IndustryLinks />
      <ServiceCTA />
    </>
  );
}
