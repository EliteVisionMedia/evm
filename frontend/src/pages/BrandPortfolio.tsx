import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, ImageIcon, Play } from 'lucide-react';
import Modal from '../components/work/Modal';
import PillLink from '../components/services/PillLink';
import { ClientLogo, Pending } from '../components/industries/ClientProject';
import ComingSoon from './ComingSoon';
import useSeo, { breadcrumbSchema } from '../lib/useSeo';
import { brandPath, directoryFor, galleryCategories, type ClientProject, type ProjectVisual } from '../data/industryClients';

const ease = [0.22, 1, 0.36, 1] as const;
const aspect = (v: ProjectVisual) => (v.shape === 'wide' ? 'aspect-video' : v.shape === 'square' ? 'aspect-square' : v.shape === 'tall' ? 'aspect-[4/5]' : v.shape === 'reel' ? 'aspect-[9/16]' : '');

function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap items-center gap-1.5 text-sm font-medium text-slate">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-1.5">
          {i > 0 && <ChevronRight size={14} />}
          {it.to ? <Link to={it.to} className="hover:text-teal">{it.label}</Link> : <span className="text-ink" aria-current="page">{it.label}</span>}
        </span>
      ))}
    </nav>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8 md:mb-10">
      <span className="kicker">{kicker}</span>
      <h2 className="h-display text-[8.5vw] leading-[1.04] md:text-[4.4vw] lg:text-[3.2vw] min-[1440px]:text-[46px]">{title}</h2>
    </div>
  );
}

/** Responsive masonry gallery: keeps each item's own aspect ratio; images open in a lightbox, videos play with controls. */
function Gallery({ items, label }: { items: ProjectVisual[]; label: string }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const cur = open !== null ? items[open] : null;
  const step = (d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length));
  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 md:gap-5 [&>li]:mb-3 md:[&>li]:mb-5">
        {items.map((v, i) => (
          <motion.li key={v.src + i} className="break-inside-avoid" initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-5% 0px' }} transition={{ duration: 0.7, delay: (i % 3) * 0.06, ease }}>
            <button type="button" onClick={() => setOpen(i)} aria-label={`${v.video ? 'Play' : 'View'}: ${v.alt}`} className={`group relative block w-full overflow-hidden rounded-[18px] bg-mist ${aspect(v)}`}>
              <img src={v.src} alt="" loading="lazy" decoding="async" className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] ${aspect(v) ? 'h-full' : 'h-auto'}`} />
              {v.video && <span className="absolute inset-0 grid place-items-center"><span className="grid h-14 w-14 place-items-center rounded-full bg-teal text-white shadow-[0_0_0_8px_rgba(1,154,157,.25)]"><Play size={20} fill="currentColor" className="ml-0.5" /></span></span>}
            </button>
          </motion.li>
        ))}
      </ul>
      <Modal open={!!cur} label={cur ? `${label}: ${cur.alt}` : ''} onClose={() => setOpen(null)} onKey={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}>
        {cur && (
          <div className="relative mx-auto w-fit">
            {cur.video
              ? <video key={cur.video} src={cur.video} poster={cur.src} controls autoPlay playsInline preload="metadata" className="max-h-[85vh] max-w-[calc(100vw-2rem)] rounded-[18px] bg-black" />
              : <img src={cur.src} alt={cur.alt} className="max-h-[85vh] max-w-[calc(100vw-2rem)] rounded-[18px] object-contain" />}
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

function BrandPortfolio({ industry, brand, prev, next }: { industry: { slug: string; name: string }; brand: ClientProject; prev?: ClientProject; next?: ClientProject }) {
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

  return (
    <>
      {/* A. Brand hero */}
      <section className="relative overflow-x-clip">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[520px] [background:radial-gradient(55%_65%_at_80%_20%,rgba(1,154,157,.14),transparent_70%)]" />
        <div className="wrap relative pb-14 pt-8 md:pb-20 md:pt-12 lg:pt-16">
          <Crumbs items={[{ label: 'Home', to: '/' }, { label: 'Industries', to: '/industries' }, { label: industry.name, to: indPath }, { label: brand.name }]} />
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-[4vw]">
            <div>
              <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="w-[200px] md:w-[240px]">
                <ClientLogo client={brand} className="aspect-[3/2]" />
              </motion.div>
              <p className="mt-4 font-display text-lg font-bold text-ink">{brand.name}{brand.category && <span className="ml-2 text-sm font-medium text-slate">· {brand.category}</span>}</p>
              <motion.span className="kicker mt-5 block" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>{industry.name} / Brand Portfolio</motion.span>
              <motion.h1 className="h-display text-[11vw] leading-[1.02] sm:text-[8vw] lg:text-[4.6vw] min-[1440px]:text-[58px]" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1, ease }}>{brand.heading ?? brand.name}</motion.h1>
              <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35, ease }}>
                {brand.intro ?? brand.description
                  ? <p className="mt-5 max-w-[50ch] text-base text-slate md:text-lg">{brand.intro ?? brand.description}</p>
                  : <Pending className="mt-5 max-w-[48ch]">Project introduction to be added.</Pending>}
              </motion.div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#creative-work" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white transition-colors hover:bg-teal">Explore Our Work <ArrowRight size={16} /></a>
                <PillLink to="/contact">Let's Talk</PillLink>
              </div>
              <div className="mt-4">
                <Link to={indPath} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-ink/20 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal"><ArrowLeft size={16} /> Back to {industry.name}</Link>
              </div>
            </div>
            <motion.div className="relative aspect-[4/3] w-full overflow-hidden rounded-[28px] bg-ink lg:aspect-[5/4]" initial={reduce ? false : { opacity: 0, clipPath: 'inset(10% 10% 10% 10% round 28px)' }} animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }} transition={{ duration: 1.1, delay: 0.2, ease }}>
              {cover
                ? cover.video
                  ? cover.shape === 'wide'
                    ? <video src={cover.video} poster={cover.src} autoPlay={!reduce} muted loop playsInline preload="metadata" aria-label={cover.alt} className="h-full w-full object-cover" />
                    : <>
                        {/* Portrait reel: show the whole frame, with a blurred poster filling the sides. */}
                        <img src={cover.src} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
                        <video src={cover.video} poster={cover.src} autoPlay={!reduce} muted loop playsInline preload="metadata" aria-label={cover.alt} className="relative h-full w-full object-contain" />
                      </>
                  : <img src={cover.src} alt={cover.alt} className="h-full w-full object-cover object-[50%_15%]" />
                : (
                  <div className="grid h-full w-full place-items-center bg-gradient-to-br from-teal-deep via-teal to-[#4fd0d2] text-center">
                    <div className="px-6 text-white">
                      <ImageIcon className="mx-auto" size={34} strokeWidth={1.5} />
                      <p className="mt-3 font-display text-2xl font-bold">{brand.name}</p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/75">Cover image or video to be added</p>
                    </div>
                  </div>
                )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* B. About the project */}
      <section className="bg-white">
        <div className="wrap section-pad grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-[5vw]">
          <SectionTitle kicker="Project overview" title="About the Project" />
          <div className="space-y-6">
            {brand.about ?? brand.intro ? <p className="text-lg leading-relaxed text-ink">{brand.about ?? brand.intro}</p> : <Pending>Project introduction to be added.</Pending>}
            {brand.description && <p className="text-[15px] leading-relaxed text-slate">{brand.description}</p>}
            {brand.objectives && brand.objectives.length > 0 && (
              <ul className="space-y-2">{brand.objectives.map((o) => <li key={o} className="flex gap-2.5 text-[15px] text-ink"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-teal" />{o}</li>)}</ul>
            )}
          </div>
        </div>
      </section>

      {/* C. What we worked on: confirmed services only (hidden until confirmed) */}
      {brand.services.length > 0 && (
      <section className="wrap section-pad">
        <SectionTitle kicker="Services" title="What We Worked On" />
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {brand.services.map((sv) => (
              <li key={sv} className="rounded-[22px] bg-white p-6 ring-1 ring-line">
                <h3 className="font-display text-xl font-bold tracking-[-0.015em]">{sv}</h3>
                {brand.work?.[sv]?.text && <p className="mt-2 text-[15px] leading-relaxed text-slate">{brand.work[sv]!.text}</p>}
              </li>
            ))}
          </ul>
      </section>
      )}

      {/* D. Our creative work, grouped; only groups with assets */}
      <section id="creative-work" className="scroll-mt-24 bg-paper">
        <div className="wrap pb-20 md:pb-28">
          <SectionTitle kicker="Portfolio" title="Our Creative Work" />
          {groups.length > 0 ? (
            <div className="space-y-12 md:space-y-16">
              {groups.map(([g, items]) => (
                <div key={g}>
                  {groups.length > 1 || g !== 'Project visuals' ? <h3 className="mb-5 font-display text-2xl font-bold tracking-[-0.015em]">{g}</h3> : null}
                  <Gallery items={items} label={`${brand.name} ${g}`} />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid place-items-center rounded-[22px] border-2 border-dashed border-line px-6 py-16 text-center text-slate">
              <ImageIcon size={28} strokeWidth={1.5} />
              <p className="mt-3 font-display text-xl font-bold text-ink">Project visuals coming soon</p>
            </div>
          )}
        </div>
      </section>

      {/* F. Previous / next brand */}
      <nav aria-label="More brands" className="wrap grid gap-3 pb-16 sm:grid-cols-2 md:pb-20">
        {prev ? (
          <Link to={brandPath(industry.slug, prev.slug)} className="group flex items-center gap-4 rounded-[22px] bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(1,154,157,.5)]">
            <ArrowLeft className="flex-none text-teal transition-transform group-hover:-translate-x-1" />
            <span><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate">Previous brand</span><span className="font-display text-lg font-bold">{prev.name}</span></span>
          </Link>
        ) : <span className="hidden sm:block" />}
        {next && (
          <Link to={brandPath(industry.slug, next.slug)} className="group flex items-center justify-end gap-4 rounded-[22px] bg-white p-5 text-right ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-24px_rgba(1,154,157,.5)]">
            <span><span className="block text-xs font-semibold uppercase tracking-[0.12em] text-slate">Next brand</span><span className="font-display text-lg font-bold">{next.name}</span></span>
            <ArrowRight className="flex-none text-teal transition-transform group-hover:translate-x-1" />
          </Link>
        )}
      </nav>

      {/* E. Closing CTA */}
      <section className="bg-ink text-paper">
        <div className="wrap section-pad text-center">
          <h2 className="h-display mx-auto max-w-[18ch] text-[10vw] leading-[1.04] text-paper md:text-[5vw] min-[1440px]:text-[64px]">Have a Similar Project in Mind?</h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-base text-paper/70 md:text-lg">Let's create something meaningful for your brand. Talk to our team about your next digital or creative project.</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <PillLink to="/contact">Let's Talk</PillLink>
            <Link to="/work" className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/30 px-6 text-[15px] font-semibold text-white transition-colors hover:border-teal hover:bg-teal">Explore More Work <ArrowUpRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default function BrandPortfolioPage() {
  const { slug, brand } = useParams();
  const ind = directoryFor(slug);
  const i = ind ? ind.clients.findIndex((c) => c.slug === brand) : -1;
  if (!ind || i < 0) return <ComingSoon title="Brand not found" notFound />;
  return <BrandPortfolio key={brand} industry={ind} brand={ind.clients[i]} prev={ind.clients[i - 1]} next={ind.clients[i + 1]} />;
}
