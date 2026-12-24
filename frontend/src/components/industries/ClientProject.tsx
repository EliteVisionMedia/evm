import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ImageIcon } from 'lucide-react';
import { brandPath, type ClientProject as Client } from '../../data/industryClients';

const ease = [0.22, 1, 0.36, 1] as const;

/** Original logo, never distorted. Falls back to a labelled placeholder. */
export function ClientLogo({ client, className = '' }: { client: Client; className?: string }) {
  return (
    <div className={`relative grid place-items-center overflow-hidden rounded-[18px] bg-white ring-1 ring-line ${className}`}>
      {client.logo
        ? <img src={client.logo} alt={`${client.name} logo`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain p-[12%]" />
        : (
          <div className="flex flex-col items-center gap-1 p-4 text-center">
            <span className="font-display text-lg font-bold leading-tight text-ink/70">{client.name}</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate/70">Logo pending</span>
          </div>
        )}
    </div>
  );
}

/** Small dashed box used wherever confirmed content is still missing. */
export function Pending({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border-2 border-dashed border-line p-4 text-sm text-slate ${className}`}>{children}</div>;
}

/** Level 1: one brand's work summary, linking to its brand portfolio page. */
export function BrandCard({ client, industrySlug, industryName, i = 0 }: { client: Client; industrySlug: string; industryName: string; i?: number }) {
  const reduce = useReducedMotion();
  const thumbs = client.visuals.slice(0, 3);
  const to = brandPath(industrySlug, client.slug);
  return (
    <motion.article
      className="group flex h-full flex-col rounded-[26px] bg-white p-4 shadow-[0_24px_60px_-40px_rgba(12,13,17,.35)] ring-1 ring-line transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(1,154,157,.45)] md:p-6"
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.8, delay: (i % 2) * 0.08, ease }}
    >
      <div className="flex items-center gap-4">
        <Link to={to} aria-label={`${client.name} portfolio`} className="w-[44%] max-w-[180px] flex-none">
          <ClientLogo client={client} className="aspect-[3/2]" />
        </Link>
        <div className="min-w-0">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-teal">{industryName}</span>
          <h3 className="mt-1 font-display text-xl font-bold leading-tight tracking-[-0.015em] text-ink md:text-2xl">
            <Link to={to} className="hover:text-teal-deep">{client.name}</Link>
          </h3>
        </div>
      </div>

      <div className="mt-5">
        {client.description
          ? <p className="text-[15px] leading-relaxed text-slate">{client.description}</p>
          : <Pending>Work summary to be added.</Pending>}
      </div>

      {client.services.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">{client.services.map((s) => <li key={s} className="rounded-full bg-[#e6f4f4] px-3 py-1.5 text-[12px] font-medium text-teal-deep">{s}</li>)}</ul>
      )}

      <ul className="mt-5 grid grid-cols-3 gap-2.5" aria-label="Project thumbnails">
        {thumbs.length > 0
          ? thumbs.map((v) => (
            <li key={v.src} className="aspect-square overflow-hidden rounded-xl bg-mist">
              <img src={v.src} alt={v.alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
            </li>
          ))
          : [0, 1, 2].map((k) => (
            <li key={k} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line text-slate/50">
              <span className="flex flex-col items-center gap-1 text-center text-[10px] font-medium"><ImageIcon size={16} />Thumbnail</span>
            </li>
          ))}
      </ul>

      <div className="min-h-6 flex-1" />
      <Link to={to} className="inline-flex items-center justify-between gap-2 rounded-full border border-ink/15 px-5 py-3 text-sm font-semibold text-ink transition-colors duration-300 hover:border-teal hover:bg-teal hover:text-white">
        View Brand Projects <ArrowUpRight size={16} />
      </Link>
    </motion.article>
  );
}

/** Level 1 section: every brand in the industry, all visible at once. */
export function ClientsSection({ name, slug, clients }: { name: string; slug: string; clients: Client[] }) {
  return (
    <section className="bg-paper">
      <div className="wrap section-pad">
        <span className="kicker">Our clients &amp; projects</span>
        <h2 className="h-display max-w-[20ch] text-[9vw] leading-[1.04] md:text-[4.6vw] lg:text-[3.4vw]">{name} brands we've worked with.</h2>
        <p className="mt-4 max-w-[56ch] text-base text-slate md:text-lg">{clients.length} {clients.length === 1 ? 'brand' : 'brands'}. Open a brand to see its full portfolio.</p>
        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2 md:gap-6 xl:grid-cols-3">
          {clients.map((cl, i) => <BrandCard key={cl.slug} client={cl} industrySlug={slug} industryName={name} i={i} />)}
        </div>
      </div>
    </section>
  );
}
