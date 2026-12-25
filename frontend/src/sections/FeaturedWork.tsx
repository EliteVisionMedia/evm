import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import Button from '../components/Button';
import CenteredHeading from '../components/CenteredHeading';
import { IndustryArt } from '../components/industries/IndustryCards';
import { industries, industryPath, type Industry } from '../data/industries';

const ease = [0.22, 1, 0.36, 1] as const;
/** Devices with a real mouse: description slides over the image on hover/focus. Touch: it stays below the card. */

function WorkCard({ industry, i }: { industry: Industry; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay: i * 0.18, ease }}
      className={i === 1 ? 'md:mt-8 lg:mt-10' : ''}
    >
      <Link
        to={industryPath(industry.slug)}
        aria-label={`Explore ${industry.name}: ${industry.card}`}
        className="group block rounded-[24px] outline-none ring-teal ring-offset-4 ring-offset-paper focus-visible:ring-2"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-ink lg:aspect-square">
          <div className="h-full w-full transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06] motion-reduce:!scale-100 motion-reduce:transition-none">
            <IndustryArt industry={industry} />
          </div>
          <span aria-hidden className={`absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent transition-colors duration-500 [@media(hover:hover)_and_(pointer:fine)]:group-hover:bg-black/45 [@media(hover:hover)_and_(pointer:fine)]:group-focus-visible:bg-black/45`} />
          <div className="absolute inset-x-5 bottom-5 md:inset-x-6 md:bottom-6">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7fe3e5]">Industry</span>
            <h3 className="mt-1 font-display text-3xl font-bold tracking-[-0.02em] text-white">{industry.name}</h3>
            {/* Hover/focus reveal (mouse devices only) */}
            <div className={`hidden [@media(hover:hover)_and_(pointer:fine)]:grid grid-rows-[0fr] transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100`}>
              <p className="overflow-hidden pt-3 text-base leading-relaxed text-white">{industry.card}</p>
            </div>
          </div>
          <span className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition-all duration-500 group-hover:rotate-45 group-hover:bg-teal group-hover:text-white">
            <ArrowUpRight size={18} />
          </span>
        </div>
        {/* Touch screens: description stays visible below the card */}
        <p className={`mt-4 text-base leading-relaxed text-ink/80 [@media(hover:hover)_and_(pointer:fine)]:hidden`}>{industry.card}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-base font-semibold text-teal-deep">
          Explore {industry.name} <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </motion.article>
  );
}

/** Homepage work preview: one card per industry, each linking to its industry page. */
export default function FeaturedWork() {
  return (
    <section id="work" className="wrap pb-16 pt-10 md:pb-24 md:pt-12 lg:pb-[7vw] lg:pt-6 min-[1440px]:pb-[100px]">
      <CenteredHeading
        kicker="Industries"
        title="Industries we work with."
        sub="Healthcare, FMCG, clothing and more."
      />
      <div className="-mt-2 grid gap-10 md:-mt-4 md:grid-cols-3 md:gap-5 lg:gap-7">
        {industries.map((ind, i) => <WorkCard key={ind.slug} industry={ind} i={i} />)}
      </div>
      <div className="mt-12 flex flex-wrap justify-center gap-3">
        <Button to="/work" variant="dark">See all work</Button>
        <Button to="/industries" variant="outline">Explore industries</Button>
      </div>
    </section>
  );
}
