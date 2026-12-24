import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, ChevronRight } from 'lucide-react';
import DeviceMockup, { BrowserFrame, PhoneFrame, PreviewLink } from '../components/work/DeviceMockup';
import EditorialGallery from '../components/work/EditorialGallery';
import { LiveButton, projectPath } from '../components/work/WebsiteShowcase';
import ServiceCTA from '../components/services/ServiceCTA';
import ComingSoon from './ComingSoon';
import useSeo, { breadcrumbSchema } from '../lib/useSeo';
import { websiteBySlug, websites, type ImageItem, type WebsiteItem } from '../data/portfolio';

const ease = [0.22, 1, 0.36, 1] as const;

function Block({ kicker, title, children, className = '' }: { kicker: string; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`section-pad ${className}`}>
      <div className="wrap">
        <span className="kicker">{kicker}</span>
        <h2 className="h-display mb-10 text-[9vw] leading-[1.04] md:mb-14 md:text-[5vw] lg:text-[3.6vw] min-[1440px]:text-[52px]">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Project({ w, prev, next }: { w: WebsiteItem; prev?: WebsiteItem; next?: WebsiteItem }) {
  const reduce = useReducedMotion();
  const path = projectPath(w.slug);
  const schema = useMemo(() => [breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Our Work', path: '/work' }, { name: w.name, path }])], [w, path]);
  useSeo({ title: `${w.name} Website | Our Work | Elite Vision Media`, description: w.description, path, schema, image: w.screenshot ?? '/images/services/web-design-laptop.webp' });
  const gallery: ImageItem[] = (w.gallery ?? []).map((g, i) => ({ id: `${w.slug}-g${i}`, title: g.alt, type: `${w.name} photography`, cats: [], src: g.src, shape: 'tall', placeholder: false }));

  return (
    <main>
      {/* 1-2. Hero with brand name and logo */}
      <section className="relative overflow-x-clip">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[560px] [background:radial-gradient(55%_65%_at_80%_20%,rgba(1,154,157,.14),transparent_70%)]" />
        <div className="wrap relative pb-14 pt-8 md:pb-20 md:pt-12 lg:pt-16">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-sm font-medium text-slate">
            <Link to="/" className="hover:text-teal">Home</Link><ChevronRight size={14} />
            <Link to="/work" className="hover:text-teal">Our Work</Link><ChevronRight size={14} />
            <span className="text-ink" aria-current="page">{w.name}</span>
          </nav>
          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[4vw]">
            <div>
              {w.logo && (
                <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="relative mb-6 h-16 w-44 rounded-2xl bg-white ring-1 ring-mist">
                  <img src={w.logo} alt={`${w.name} logo`} className="absolute inset-0 h-full w-full object-contain p-3" />
                </motion.div>
              )}
              <span className="kicker">Website design & development · {w.category}</span>
              <motion.h1 className="h-display text-[12vw] leading-[1] sm:text-[8vw] lg:text-[5vw] min-[1440px]:text-[72px]" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease }}>{w.name}</motion.h1>
              <motion.p className="mt-5 max-w-[46ch] text-base text-slate md:text-lg" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3, ease }}>{w.description}</motion.p>
              <div className="mt-8 flex flex-wrap gap-3">
                {w.url && <LiveButton url={w.url} />}
                <Link to="/contact" className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-ink/20 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal">Let's Talk <ArrowRight size={16} /></Link>
              </div>
              <Link to="/work?category=website-development" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate hover:text-teal"><ArrowLeft size={15} /> All website projects</Link>
            </div>
            <motion.div initial={reduce ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease }}>
              <DeviceMockup desktop={w.screenshot} mobile={w.mobileScreenshot} name={w.name} url={w.url} href={w.url} hrefLabel={`Visit the live ${w.name} website (opens in a new tab)`} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3-4. Overview and documented objectives */}
      <section className="bg-white section-pad">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-[5vw]">
          <div><span className="kicker">Project overview</span><h2 className="h-display text-[9vw] leading-[1.04] md:text-[5vw] lg:text-[3.6vw] min-[1440px]:text-[52px]">About the project</h2></div>
          <div className="space-y-8">
            <p className="text-lg leading-relaxed text-ink md:text-xl">{w.overview ?? w.description}</p>
            {w.objectives && w.objectives.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate">Project objectives</h3>
                <ul className="mt-3 space-y-2">{w.objectives.map((o) => <li key={o} className="flex gap-2.5 text-[15px] text-ink"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-teal" />{o}</li>)}</ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5-6. Desktop and mobile previews */}
      <Block kicker="Responsive design" title="Desktop & mobile views">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_300px] lg:gap-12">
          <div>
            <p className="mb-3 text-sm font-semibold text-slate">Desktop</p>
            <PreviewLink href={w.url} label={`Visit the live ${w.name} website (opens in a new tab)`} className="!rounded-[14px]"><BrowserFrame src={w.screenshot} alt={`${w.name} homepage, desktop`} url={w.url} /></PreviewLink>
          </div>
          <div className="mx-auto w-[220px] lg:w-full">
            <p className="mb-3 text-sm font-semibold text-slate">Mobile</p>
            <PreviewLink href={w.url} label={`Visit the live ${w.name} website on mobile (opens in a new tab)`} className="!rounded-[26px]"><PhoneFrame src={w.mobileScreenshot} alt={`${w.name} homepage, mobile`} /></PreviewLink>
          </div>
        </div>
      </Block>

      {/* 7. Features visible on the live site */}
      <Block kicker="Features & deliverables" title="What the website does" className="bg-paper">
        {w.features && w.features.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {w.features.map((f) => (
              <li key={f} className="flex items-start gap-3 rounded-[18px] bg-white p-5 ring-1 ring-line"><span className="grid h-7 w-7 flex-none place-items-center rounded-full bg-[#e6f4f4] text-teal-deep"><Check size={15} /></span><span className="text-[15px] font-medium text-ink">{f}</span></li>
            ))}
          </ul>
        ) : <p className="rounded-[18px] border-2 border-dashed border-line p-6 text-slate">Features and deliverables to be added.</p>}
      </Block>

      {/* 8. Project gallery */}
      <Block kicker="Project gallery" title="Visuals from the project" className="bg-white">
        {gallery.length > 0
          ? <EditorialGallery items={gallery} />
          : <p className="rounded-[18px] border-2 border-dashed border-line p-6 text-center text-slate">Project visuals coming soon.</p>}
      </Block>

      {/* More projects */}
      {(prev || next) && (
        <nav aria-label="More website projects" className="wrap grid gap-3 py-14 sm:grid-cols-2">
          {prev ? <Link to={projectPath(prev.slug)} className="group flex items-center gap-4 rounded-[22px] bg-white p-5 ring-1 ring-line hover:shadow-[0_20px_40px_-24px_rgba(1,154,157,.5)]"><ArrowLeft className="flex-none text-teal transition-transform group-hover:-translate-x-1" /><span><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate">Previous project</span><span className="font-display text-lg font-bold">{prev.name}</span></span></Link> : <span className="hidden sm:block" />}
          {next && <Link to={projectPath(next.slug)} className="group flex items-center justify-end gap-4 rounded-[22px] bg-white p-5 text-right ring-1 ring-line hover:shadow-[0_20px_40px_-24px_rgba(1,154,157,.5)]"><span><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate">Next project</span><span className="font-display text-lg font-bold">{next.name}</span></span><ArrowRight className="flex-none text-teal transition-transform group-hover:translate-x-1" /></Link>}
        </nav>
      )}

      {/* 9-10. Live site + CTA */}
      <ServiceCTA title="Want a website like this?" button="Let's Talk" text="Tell us about your brand and what your website needs to do. We'll design and build it with you." />
    </main>
  );
}

export default function WebsiteProjectPage() {
  const { slug } = useParams();
  const w = websiteBySlug(slug);
  if (!w) return <ComingSoon title="Project not found" notFound />;
  const i = websites.indexOf(w);
  return <Project key={w.slug} w={w} prev={websites[i - 1]} next={websites[i + 1]} />;
}
