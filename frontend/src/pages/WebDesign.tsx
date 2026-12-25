import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import DeviceMockup from '../components/work/DeviceMockup';
import ScrollServices from '../components/services/ScrollServices';
import { websiteBySlug } from '../data/portfolio';
import ServiceSplitHero from '../components/services/ServiceSplitHero';
import ServiceOverview from '../components/services/ServiceOverview';
import ProcessSection from '../components/services/ProcessSection';
import ServiceFAQ from '../components/services/ServiceFAQ';
import ServiceCTA from '../components/services/ServiceCTA';
import WhyChooseGrid from '../components/services/WhyChooseGrid';
import RelatedServices from '../components/services/RelatedServices';
import CenteredHeading from '../components/CenteredHeading';
import useSeo, { breadcrumbSchema, faqSchema, serviceSchema } from '../lib/useSeo';
import { wdCta, wdFaqs, wdFeatures, wdHero, wdOverview, wdPillars, wdProcess, wdSeo, wdWhy } from '../data/webDesign';

const ease = [0.22, 1, 0.36, 1] as const;

/** Browser window chrome with any page mock inside. */
function Browser({ children, url = 'yourbusiness.in', className = '' }: { children: React.ReactNode; url?: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[14px] bg-white shadow-[0_30px_60px_-25px_rgba(12,13,17,.45)] ring-1 ring-black/5 ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-mist px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#ff6159]" /><span className="h-2 w-2 rounded-full bg-[#ffbd2e]" /><span className="h-2 w-2 rounded-full bg-[#28c941]" />
        <span className="ml-2 truncate rounded-full bg-paper px-3 py-0.5 text-[10px] font-medium text-slate">{url}</span>
      </div>
      {children}
    </div>
  );
}

/** Abstract page layouts (no real sites). */
const layouts = {
  business: (
    <div className="space-y-2 p-3">
      <div className="flex justify-between"><span className="h-2 w-10 rounded bg-ink" /><span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-6 rounded bg-mist" />)}</span></div>
      <div className="grid grid-cols-[1.2fr_1fr] gap-2 pt-2">
        <div className="space-y-1.5 pt-2"><span className="block h-3 w-full rounded bg-ink" /><span className="block h-3 w-3/4 rounded bg-ink" /><span className="block h-1.5 w-5/6 rounded bg-mist" /><span className="block h-1.5 w-2/3 rounded bg-mist" /><span className="mt-2 block h-4 w-16 rounded-full bg-teal" /></div>
        <div className="aspect-square rounded-lg bg-[radial-gradient(60%_60%_at_60%_40%,#6fd3d4,#019A9D_60%,#017F82)]" />
      </div>
      <div className="grid grid-cols-3 gap-2 pt-1">{[0, 1, 2].map((i) => <span key={i} className="h-10 rounded-md bg-paper" />)}</div>
    </div>
  ),
  store: (
    <div className="space-y-2 p-3">
      <div className="flex justify-between"><span className="h-2 w-10 rounded bg-ink" /><span className="h-2 w-8 rounded bg-teal" /></div>
      <div className="h-12 rounded-lg bg-[linear-gradient(120deg,#0c0d11,#14303a)]" />
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-1"><span className={`block aspect-square rounded-md ${i % 2 ? 'bg-[#cfeaea]' : 'bg-mist'}`} /><span className="block h-1.5 w-3/4 rounded bg-mist" /><span className="block h-1.5 w-1/3 rounded bg-teal" /></div>
        ))}
      </div>
    </div>
  ),
  landing: (
    <div className="space-y-2 bg-ink p-3">
      <div className="flex justify-between"><span className="h-2 w-10 rounded bg-white" /><span className="h-2 w-8 rounded-full bg-teal" /></div>
      <div className="flex flex-col items-center gap-1.5 py-3"><span className="h-3 w-3/4 rounded bg-white" /><span className="h-3 w-1/2 rounded bg-white" /><span className="h-1.5 w-2/3 rounded bg-white/30" /><span className="mt-1 h-4 w-16 rounded-full bg-teal" /></div>
      <div className="grid grid-cols-2 gap-2">{[0, 1].map((i) => <span key={i} className="h-12 rounded-md bg-white/10" />)}</div>
    </div>
  ),
};

const dara = websiteBySlug('dara-fashions')!;
const thendral = websiteBySlug('thendral-foods')!;

/** Real client website (Dara Fashions) in desktop + phone frames that scroll gently on their own. */
function HeroVisual() {
  return (
    <div className="relative">
      <div className="relative">
        <div className="relative"><DeviceMockup desktop={dara.screenshot} mobile={dara.mobileScreenshot} name={dara.name} url={dara.url?.replace(/^https?:\/\//, '').replace(/\/$/, '')} href={`/our-work/${dara.slug}`} hrefLabel={`See the ${dara.name} website project`} /></div>
      </div>
      <p className="mt-3 px-3 text-base text-ink/75">Client website: <Link to={`/our-work/${dara.slug}`} className="font-semibold text-teal-deep hover:underline">{dara.name}</Link>, designed and built by EVM.</p>
    </div>
  );
}

/** A real screenshot inside a browser frame; scrolls down the page on hover/focus (still with reduced motion). */
function ShotBrowser({ src, url, alt }: { src: string; url: string; alt: string }) {
  return (
    <Browser url={url}>
      <div className="relative aspect-[4/3] overflow-hidden bg-white">
        <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-x-0 top-0 w-full transition-transform duration-[4000ms] ease-in-out group-hover:-translate-y-[calc(100%-100cqw*0.75)] group-focus-visible:-translate-y-[calc(100%-100cqw*0.75)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0" />
      </div>
    </Browser>
  );
}

/**
 * What we build. Online stores: real EVM client websites (Dara Fashions, Thendral Foods).
 * Business websites and landing pages: labelled concept illustrations (no real example on the site yet).
 */
function Showcase() {
  const host = (u?: string) => (u ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const items: { title: string; sub: string; real?: { slug: string; name: string; src: string; url: string }; key?: keyof typeof layouts; url?: string }[] = [
    { title: 'Online stores', sub: dara.name, real: { slug: dara.slug, name: dara.name, src: dara.screenshot!, url: host(dara.url) } },
    { title: 'Online stores', sub: thendral.name, real: { slug: thendral.slug, name: thendral.name, src: thendral.screenshot!, url: host(thendral.url) } },
    { title: 'Business websites', sub: 'Concept layout', key: 'business', url: 'company.in' },
    { title: 'Landing pages', sub: 'Concept layout', key: 'landing', url: 'launch.in' },
  ];
  return (
    <section className="bg-ink text-paper">
      <div className="wrap section-pad">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div>
            <span className="kicker !text-teal">What we build</span>
            <h2 className="h-display text-[9vw] leading-[1.05] md:text-[5vw] lg:text-[3.6vw] min-[1440px]:text-[52px]">From first page to full store.</h2>
          </div>
          <p className="max-w-[42ch] text-base text-white/80">The two online stores are real websites EVM designed and built. Business website and landing page cards are concept layouts. <span className="sample-tag !text-white/60">Illustrations, not client work</span></p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {items.map((it, i) => {
            const card = (
              <>
                <div className="relative overflow-hidden rounded-[16px] bg-[radial-gradient(70%_70%_at_50%_0%,rgba(1,154,157,.5),transparent_70%)] p-[7%] [container-type:inline-size]">
                  <div className="transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-1">
                    {it.real ? <ShotBrowser src={it.real.src} url={it.real.url} alt={`${it.real.name} website homepage, designed and built by EVM`} /> : <Browser url={it.url}>{layouts[it.key!]}</Browser>}
                  </div>
                </div>
                <div className="mt-5 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-[-0.01em]">{it.title}</h3>
                    <p className={`mt-1 text-base ${it.real ? 'text-teal' : 'text-white/70'}`}>{it.real ? `Client website · ${it.sub}` : <>{it.sub} <span className="sample-tag !text-white/60">Illustration</span></>}</p>
                  </div>
                  {it.real && <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white/10 transition-all duration-500 group-hover:rotate-45 group-hover:bg-teal"><ArrowUpRight size={18} /></span>}
                </div>
              </>
            );
            const cls = 'group block h-full rounded-[22px] bg-white/[0.05] p-4 ring-1 ring-white/10 transition-colors duration-500 hover:bg-white/[0.09] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal md:p-5';
            return (
              <motion.div key={it.sub + i}
                initial={{ opacity: 0, y: 50, clipPath: 'inset(15% 0% 0% 0% round 22px)' }}
                whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 22px)' }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 0.9, delay: i * 0.1, ease }}>
                {it.real ? <Link to={`/our-work/${it.real.slug}`} className={cls} aria-label={`${it.real.name}: see the website project`}>{card}</Link> : <div className={cls}>{card}</div>}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/** Which part of the real Dara Fashions homepage illustrates each point (fraction down the desktop screenshot). */
const pillarViews: { at?: number; label: string }[] = [
  { at: 0.745, label: '"Why Choose DARA?" section' },
  { at: 0, label: 'Homepage hero' },
  { at: 0.118, label: 'Menu and "Shop by Category"' },
  { at: 0.6, label: 'Featured products with wishlist and cart' },
  { label: 'The same site on a phone' },
];

/** The five points light up one by one on scroll; the preview pans to the matching part of a real client site. */
function Pillars() {
  const reduce = useReducedMotion();
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 70%', 'end 45%'] });
  const n = wdPillars.items.length;
  const [act, setAct] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setAct(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));
  const view = pillarViews[act];
  const phone = view.at === undefined;
  return (
    <section className="wrap section-pad">
      <CenteredHeading kicker="Why it matters" title={wdPillars.title} sub={wdPillars.sub} />
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-[5vw]">
        <div className="lg:sticky lg:top-[calc(var(--nav-h,96px)+32px)]">
          <div role="img" aria-label={`${dara.name} website: ${view.label}`} className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[28px] bg-[#e6f4f4] p-[6%]">
            <motion.div layout transition={{ duration: reduce ? 0 : 0.6, ease }} className={`relative overflow-hidden bg-white shadow-[0_30px_60px_-25px_rgba(1,127,130,.45)] ring-1 ring-black/5 ${phone ? 'aspect-[9/17] h-full rounded-[26px] border-[6px] border-ink' : 'aspect-[16/10] w-full rounded-[14px]'}`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.img key={phone ? 'm' : 'd'} src={phone ? dara.mobileScreenshot : dara.screenshot} alt="" initial={{ opacity: 0 }} animate={{ opacity: 1, y: phone ? '0%' : `-${(view.at ?? 0) * 100}%` }} exit={{ opacity: 0 }}
                  transition={{ opacity: { duration: 0.25 }, y: { duration: reduce ? 0 : 0.9, ease } }} className="absolute inset-x-0 top-0 w-full" />
              </AnimatePresence>
            </motion.div>
            <AnimatePresence mode="wait">
              <motion.span key={act} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}
                className="absolute bottom-3 left-3 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white shadow-lg md:bottom-4 md:left-4 md:text-sm">{view.label}</motion.span>
            </AnimatePresence>
          </div>
          <p className="mt-3 text-base text-ink/75">Shown: <Link to={`/our-work/${dara.slug}`} className="font-semibold text-teal-deep hover:underline">{dara.name}</Link>, a client website by EVM.</p>
        </div>
        <ol ref={list} className="divide-y divide-mist">
          {wdPillars.items.map((p, i) => {
            const on = i === act;
            return (
              <li key={p.title} className="relative flex gap-5 py-6">
                <span aria-hidden className={`absolute left-0 top-0 h-[2px] bg-teal transition-all duration-500 ${on ? 'w-full' : 'w-0'}`} />
                <span className={`grid h-9 w-9 flex-none place-items-center rounded-full font-display text-sm font-bold transition-colors duration-500 ${on ? 'bg-teal text-white' : 'bg-[#e6f4f4] text-teal-deep'}`}>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className={`font-display text-xl font-bold tracking-[-0.01em] transition-colors duration-500 ${on ? 'text-teal-deep' : 'text-ink'}`}>{p.title}</h3>
                  <p className={`mt-1 text-base transition-colors duration-500 ${on ? 'text-ink/85' : 'text-ink/65'}`}>{p.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const schema = [
  serviceSchema('Website Design & Development', wdSeo.description, wdSeo.path, wdFeatures.map((f) => f.title)),
  breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }, { name: 'Web Design & Development', path: wdSeo.path }]),
  faqSchema(wdFaqs),
];

export default function WebDesign() {
  useSeo({ ...wdSeo, schema });
  return (
    <main>
      <ServiceSplitHero
        {...wdHero}
        crumb="Web Design & Development"
        visual={<HeroVisual />}
        primary={{ label: 'Start Your Project', to: '/contact' }}
        secondary={{ label: 'View Our Work', to: '/work' }}
      />
      <ServiceOverview {...wdOverview} />
      <ScrollServices
        tone="light"
        kicker="What we offer"
        title="Our website design & development services."
        sub="Comprehensive website solutions designed around your business requirements."
        features={wdFeatures}
      />
      <Showcase />
      <Pillars />
      <ProcessSection {...wdProcess} />
      <WhyChooseGrid {...wdWhy} actions={[{ label: 'Start Your Project', to: '/contact' }, { label: 'View Our Work', to: '/work' }]} />
      <ServiceFAQ title="Questions about website design." faqs={wdFaqs} />
      <RelatedServices current="web-design-development" />
      <ServiceCTA title={wdCta.title} text={wdCta.text} button="Start Your Project" secondary="Contact EVM" />
    </main>
  );
}
