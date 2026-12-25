import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, ImageIcon, Play } from 'lucide-react';
import Modal from '../components/work/Modal';
import { ClientLogo, Pending } from '../components/industries/ClientProject';
import ComingSoon from './ComingSoon';
import useSeo, { breadcrumbSchema } from '../lib/useSeo';
import { brandPath, directoryFor, galleryCategories, type ClientProject, type ProjectVisual } from '../data/industryClients';

const ease = [0.22, 1, 0.36, 1] as const;
const aspect = (v: ProjectVisual) => (v.shape === 'wide' ? 'aspect-video' : v.shape === 'square' ? 'aspect-square' : v.shape === 'tall' ? 'aspect-[4/5]' : v.shape === 'reel' ? 'aspect-[9/16]' : '');

function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-sm font-medium text-slate md:mb-10">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={14} />}
          {it.to ? <Link to={it.to} className="hover:text-teal">{it.label}</Link> : <span className="text-ink" aria-current="page">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

const up = (reduce: boolean | null, delay = 0) =>
  reduce ? { initial: false as const } : { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-8% 0px' }, transition: { duration: 0.8, delay, ease } };

function SectionTitle({ kicker, title, className = '' }: { kicker: string; title: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div {...up(reduce)} className={className}>
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-deep">{kicker}</span>
      <h2 className="mt-3 font-display text-[34px] font-bold leading-[1.05] tracking-[-0.025em] text-ink md:text-[44px] lg:text-[52px]">{title}</h2>
    </motion.div>
  );
}

/** Masonry gallery: each item keeps its own aspect ratio; images open in a lightbox, videos in a popup player. */
function Gallery({ items, label }: { items: ProjectVisual[]; label: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const cur = open !== null ? items[open] : null;
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length));
  const cols = items.length === 1 ? 'columns-1 max-w-[560px]' : items.length === 2 ? 'columns-1 min-[480px]:columns-2' : 'columns-1 min-[480px]:columns-2 lg:columns-3';
  return (
    <>
      <ul className={`${cols} gap-4 md:gap-6 [&>li]:mb-4 md:[&>li]:mb-6`}>
        {items.map((v, i) => (
          <motion.li key={v.src + i} className="break-inside-avoid" initial={reduce ? false : { opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.05, ease }}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`${v.video ? 'Play video' : 'View image'}: ${v.alt}`} className={`group relative block w-full overflow-hidden rounded-[22px] bg-mist shadow-[0_20px_50px_-34px_rgba(12,13,17,.45)] outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 ${aspect(v)}`}>
              <img src={v.src} alt="" loading="lazy" decoding="async" className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${aspect(v) ? 'h-full' : 'h-auto'}`} />
              <span aria-hidden className="absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/15" />
              {v.video && <span className="absolute inset-0 grid place-items-center"><span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-teal-deep shadow-lg transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"><Play size={22} fill="currentColor" className="ml-1" /></span></span>}
            </button>
          </motion.li>
        ))}
      </ul>
      <Modal open={!!cur} label={cur ? `${label}: ${cur.alt}` : ''} onClose={() => setOpen(null)} onKey={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
        {cur && (
          <div className="relative mx-auto w-fit">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={open} initial={reduce ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0, scale: 0.98 }} transition={{ duration: 0.25 }}>
                {cur.video
                  ? <video key={cur.video} src={cur.video} poster={cur.src} controls autoPlay playsInline preload="metadata" className="max-h-[85vh] max-w-[calc(100vw-2rem)] rounded-[18px] bg-black" />
                  : <img src={cur.src} alt={cur.alt} className="max-h-[85vh] max-w-[calc(100vw-2rem)] rounded-[18px] object-contain" />}
              </motion.div>
            </AnimatePresence>
            {items.length > 1 && (<>
              <button type="button" onClick={() => step(-1)} aria-label="Previous" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink hover:bg-teal hover:text-white"><ChevronLeft size={20} /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-ink hover:bg-teal hover:text-white"><ChevronRight size={20} /></button>
            </>)}
          </div>
        )}
      </Modal>
    </>
  );
}

/** Gallery with category tabs (shown only when the brand has more than one category). */
function CreativeWork({ groups, brandName }: { groups: [string, ProjectVisual[]][]; brandName: string }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const [g, items] = groups[Math.min(tab, groups.length - 1)];
  return (
    <>
      {groups.length > 1 && (
        <div role="tablist" aria-label="Work categories" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden">
          {groups.map(([name, list], i) => (
            <button key={name} type="button" role="tab" aria-selected={i === tab} onClick={() => setTab(i)}
              className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors duration-300 ${i === tab ? 'bg-ink text-white' : 'bg-white text-ink ring-1 ring-line hover:ring-teal'}`}>
              {name} <span className={`text-xs ${i === tab ? 'text-white/60' : 'text-slate'}`}>{list.length}</span>
            </button>
          ))}
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={g} role={groups.length > 1 ? 'tabpanel' : undefined} aria-label={g} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.3 }}>
          {groups.length === 1 && g !== 'Project visuals' && <h3 className="mb-6 font-display text-2xl font-bold tracking-[-0.015em]">{g}</h3>}
          <Gallery items={items} label={`${brandName} ${g}`} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}

const btnBase = 'group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold transition-all duration-300';

function BrandPortfolio({ industry, brand, related }: { industry: { slug: string; name: string }; brand: ClientProject; related: ClientProject[] }) {
  const reduce = useReducedMotion();
  const path = brandPath(industry.slug, brand.slug);
  const indPath = `/industries/${industry.slug}`;
  const cover = brand.cover ?? brand.visuals[0];
  const groups = useMemo(() => {
    const out: [string, ProjectVisual[]][] = galleryCategories.map((g) => [g, brand.visuals.filter((v) => v.category === g)] as [string, ProjectVisual[]]).filter(([, v]) => v.length > 0);
    const rest = brand.visuals.filter((v) => !v.category);
    if (rest.length) out.push(['Project visuals', rest]);
    return out;
  }, [brand]);
  const schema = useMemo(() => [breadcrumbSchema([
    { name: 'Home', path: '/' }, { name: 'Industries', path: '/industries' }, { name: industry.name, path: indPath }, { name: brand.name, path },
  ])], [industry, brand, path, indPath]);
  useSeo({ title: `${brand.name} | ${industry.name} Portfolio | Elite Vision Media`, description: brand.description ?? `${brand.name}: ${industry.name.toLowerCase()} work by Elite Vision Media, Coimbatore.`, path, schema, image: cover?.src ?? brand.logo ?? '/images/services/digital-marketing.webp' });

  const stagger: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
  const item: Variants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.75, ease } } };
  // Highlights: only facts from the data (services with their notes, and what the gallery holds).
  const highlights = [
    ...brand.services.map((sv) => ({ title: sv, text: brand.work?.[sv]?.text })),
    ...groups.filter(([g]) => !brand.services.some((sv) => sv === g)).map(([g, list]) => ({ title: g, text: `${list.length} ${list.some((v) => v.video) ? (list.length === 1 ? 'video' : 'videos') : list.length === 1 ? 'visual' : 'visuals'} in this portfolio.` })),
  ];

  return (
    <div className="bg-paper">
      {/* A. Hero */}
      <section className="relative overflow-x-clip">
        <div className="wrap relative pb-16 pt-6 md:pb-24 md:pt-10 lg:pt-14">
          <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Industries', to: '/industries' }, { label: industry.name, to: indPath }, { label: brand.name }]} />
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-[5vw]">
            <motion.div variants={stagger} initial={reduce ? false : 'hidden'} animate="show" className="min-w-0">
              <motion.div variants={item} className="flex items-center gap-4">
                <div className="w-[112px] shrink-0 md:w-[132px]"><ClientLogo client={brand} className="aspect-[3/2] !rounded-[16px] shadow-[0_14px_34px_-22px_rgba(12,13,17,.35)] !ring-line/70" /></div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold leading-tight text-ink md:text-xl">{brand.name}</p>
                  <p className="mt-1 text-sm font-medium text-slate">{brand.category ?? industry.name}</p>
                </div>
              </motion.div>
              <motion.span variants={item} className="mt-9 block text-xs font-semibold uppercase tracking-[0.16em] text-teal-deep">{industry.name} / Brand Portfolio</motion.span>
              <motion.h1 variants={item} className="mt-4 font-display text-[38px] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink sm:text-[48px] lg:text-[4vw] min-[1440px]:text-[60px]">{brand.heading ?? brand.name}</motion.h1>
              <motion.div variants={item}>
                {brand.intro ?? brand.description
                  ? <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-[#4a4e5a] md:text-lg">{brand.intro ?? brand.description}</p>
                  : <Pending className="mt-6 max-w-[48ch]">Project introduction to be added.</Pending>}
              </motion.div>
              <motion.div variants={item} className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a href="#creative-work" className={`${btnBase} bg-teal text-white hover:bg-teal-deep hover:shadow-[0_14px_30px_-14px_rgba(1,154,157,.8)]`}>Explore Our Work <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" /></a>
                <Link to="/contact" className={`${btnBase} border-[1.5px] border-ink/80 text-ink hover:bg-ink hover:text-white`}>Let's Talk <ArrowUpRight size={17} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
              </motion.div>
              <motion.div variants={item} className="mt-3">
                <Link to={indPath} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-slate transition-colors hover:text-teal-deep"><ArrowLeft size={16} className="transition-transform duration-300 group-hover:-translate-x-1" /> Back to {industry.name}</Link>
              </motion.div>
            </motion.div>

            <motion.div className="relative aspect-[4/5] max-h-[78vh] w-full overflow-hidden rounded-[28px] bg-ink shadow-[0_40px_80px_-50px_rgba(12,13,17,.6)] max-lg:aspect-[4/3] max-lg:max-h-none" initial={reduce ? false : { opacity: 0, clipPath: 'inset(8% 8% 8% 8% round 28px)' }} animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }} transition={{ duration: 1.1, delay: 0.25, ease }}>
              <motion.div className="h-full w-full" initial={reduce ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.6, delay: 0.25, ease }}>
              {cover
                ? cover.video
                  ? cover.shape === 'wide'
                    ? <video src={cover.video} poster={cover.src} autoPlay={!reduce} muted loop playsInline preload="metadata" aria-label={cover.alt} className="h-full w-full object-cover" />
                    : <>
                        {/* Portrait reel: show the whole frame, with a blurred poster filling the sides. */}
                        <img src={cover.src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                        <video src={cover.video} poster={cover.src} autoPlay={!reduce} muted loop playsInline preload="metadata" aria-label={cover.alt} className="relative h-full w-full object-contain" />
                      </>
                  : <img src={cover.src} alt={cover.alt} className="h-full w-full object-cover object-[50%_20%]" />
                : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-teal-deep via-teal to-[#4fd0d2] text-center">
                    <div className="px-6 text-white">
                      <ImageIcon className="mx-auto" size={34} strokeWidth={1.5} />
                      <p className="mt-3 font-display text-2xl font-bold">{brand.name}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/75">Project visuals coming soon</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* B. About the project */}
      <section className="bg-white">
        <div className="wrap section-pad grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[6vw]">
          <SectionTitle kicker="Project overview" title="About the Project" />
          <motion.div {...up(reduce, 0.1)} className="space-y-6 lg:pt-8">
            {brand.about ?? brand.intro ? <p className="text-[19px] leading-relaxed text-ink md:text-[21px]">{brand.about ?? brand.intro}</p> : <Pending>Project introduction to be added.</Pending>}
            {brand.description && <p className="text-[17px] leading-relaxed text-[#4a4e5a]">{brand.description}</p>}
            {brand.objectives && brand.objectives.length > 0 && (
              <ul className="space-y-3 border-t border-line pt-6">{brand.objectives.map((o) => <li key={o} className="flex gap-3 text-base text-ink"><span className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-teal" />{o}</li>)}</ul>
            )}
          </motion.div>
        </div>
      </section>

      {/* C. What we worked on: confirmed services only */}
      {brand.services.length > 0 && (
        <section className="wrap section-pad">
          <SectionTitle kicker="Services" title="What We Worked On" className="mb-10 md:mb-12" />
          <ul className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
            {brand.services.map((sv, i) => (
              <motion.li key={sv} {...up(reduce, i * 0.08)} className="group rounded-[24px] bg-white p-7 shadow-[0_18px_44px_-36px_rgba(12,13,17,.4)] ring-1 ring-line/70 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_28px_50px_-30px_rgba(1,154,157,.45)] hover:ring-teal/40 motion-reduce:hover:translate-y-0 md:p-8">
                <span className="text-sm font-semibold text-teal-deep">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-6 font-display text-[22px] font-bold tracking-[-0.015em]">{sv}</h3>
                {brand.work?.[sv]?.text && <p className="mt-3 text-base leading-relaxed text-[#4a4e5a]">{brand.work[sv]!.text}</p>}
              </motion.li>
            ))}
          </ul>
        </section>
      )}

      {/* D. Our creative work */}
      <section id="creative-work" className={`scroll-mt-28 ${brand.services.length > 0 ? 'pb-20 md:pb-28' : 'section-pad'}`}>
        <div className="wrap">
          <SectionTitle kicker="Portfolio" title="Our Creative Work" className="mb-8 md:mb-10" />
          {groups.length > 0 ? (
            <CreativeWork groups={groups} brandName={brand.name} />
          ) : (
            <div className="grid place-items-center rounded-[24px] border-2 border-dashed border-line bg-white/50 px-6 py-16 text-center text-slate">
              <ImageIcon size={28} strokeWidth={1.5} />
              <p className="mt-3 font-display text-xl font-bold text-ink">Project visuals coming soon</p>
            </div>
          )}
        </div>
      </section>

      {/* E. Project highlights: deliverables from the data only, no figures */}
      {highlights.length > 0 && (
        <section className="bg-white">
          <div className="wrap section-pad grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-[6vw]">
            <SectionTitle kicker="Deliverables" title="Project Highlights" />
            <ul className="divide-y divide-line border-y border-line lg:mt-8">
              {highlights.map((h, i) => (
                <motion.li key={h.title} {...up(reduce, i * 0.06)} className="flex gap-5 py-6">
                  <CheckCircle2 className="mt-0.5 h-6 w-6 flex-none text-teal" strokeWidth={1.8} aria-hidden />
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-[-0.01em]">{h.title}</h3>
                    {h.text && <p className="mt-1.5 text-base leading-relaxed text-[#4a4e5a]">{h.text}</p>}
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* F. Related projects in the same industry */}
      {related.length > 0 && (
        <section className="wrap section-pad">
          <div className="mb-10 flex flex-col justify-between gap-5 md:mb-12 md:flex-row md:items-end">
            <SectionTitle kicker={industry.name} title="Related Projects" />
            <motion.div {...up(reduce, 0.1)}><Link to={indPath} className="group inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-ink hover:text-teal-deep">All {industry.name} brands <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link></motion.div>
          </div>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r, i) => {
              const img = r.cover ?? r.visuals.find((v) => !v.video) ?? r.visuals[0];
              return (
                <motion.li key={r.slug} {...up(reduce, (i % 3) * 0.08)}>
                  <Link to={brandPath(industry.slug, r.slug)} aria-label={`View project: ${r.name}`} className="group block h-full overflow-hidden rounded-[24px] bg-white ring-1 ring-line/70 transition-shadow duration-500 hover:shadow-[0_28px_50px_-30px_rgba(1,154,157,.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#ececE8]">
                      {img
                        ? <img src={img.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                        : <div className="grid h-full place-items-center p-8"><ClientLogo client={r} className="aspect-[3/2] w-[60%] !ring-0 transition-transform duration-700 group-hover:scale-[1.05] motion-reduce:transition-none" /></div>}
                    </div>
                    <div className="flex items-end justify-between gap-4 p-6">
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-ink">{r.name}</h3>
                        <p className="mt-1 text-sm text-slate">{r.category ?? industry.name}</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-teal-deep">View Project <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                    </div>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </section>
      )}

      {/* G. Closing CTA */}
      <section className="wrap pb-16 md:pb-24">
        <motion.div {...up(reduce)} className="relative overflow-hidden rounded-[32px] bg-ink px-6 py-16 text-center text-paper md:px-12 md:py-24">
          <div aria-hidden className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_80%_at_50%_0%,rgba(1,154,157,.35),transparent_70%)]" />
          <h2 className="relative mx-auto max-w-[16ch] font-display text-[36px] font-bold leading-[1.05] tracking-[-0.025em] text-white md:text-[54px] min-[1440px]:text-[64px]">Let's Create Something <span className="text-teal">Remarkable.</span></h2>
          <p className="relative mx-auto mt-5 max-w-[50ch] text-[17px] leading-relaxed text-white/80 md:text-lg">Have a project in mind? Let's work together to build something meaningful for your brand.</p>
          <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/contact" className={`${btnBase} bg-teal text-white hover:bg-teal-deep`}>Start a Project <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" /></Link>
            <Link to="/contact" className={`${btnBase} border-[1.5px] border-white/40 text-white hover:border-white hover:bg-white hover:text-ink`}>Contact Us</Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default function BrandPortfolioPage() {
  const { slug, brand } = useParams();
  const ind = directoryFor(slug);
  const i = ind ? ind.clients.findIndex((c) => c.slug === brand) : -1;
  if (!ind || i < 0) return <ComingSoon title="Brand not found" notFound />;
  return <BrandPortfolio key={brand} industry={ind} brand={ind.clients[i]} related={ind.clients.filter((_, j) => j !== i)} />;
}
