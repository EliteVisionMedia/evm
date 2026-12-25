import { motion, useReducedMotion } from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import Button from '../components/Button';
import { Link } from 'react-router-dom';

/** The three posts below are SAMPLES. Set to false to hide this section until real articles exist. */
export const SHOW_BLOG_SECTION = true;

/** SAMPLE posts. Replace with real articles (or a CMS feed) when EVM publishes them. */
const posts: Post[] = [
  {
    category: 'Digital Marketing',
    title: 'Why most local ad campaigns stop working after a month',
    excerpt: 'Sample article. Creative fatigue, targeting and what to refresh first.',
    art: 'bg-[radial-gradient(60%_70%_at_70%_30%,#019A9D,transparent_60%),linear-gradient(140deg,#0c0d11,#14303a)]',
    img: '/images/services/digital-marketing.webp',
  },
  {
    category: 'Web Design',
    title: 'What a fast website is worth to a small business',
    excerpt: 'Sample article. Load time, trust and conversions in plain numbers.',
    art: 'bg-[radial-gradient(50%_60%_at_30%_30%,#6fd3d4,transparent_60%),linear-gradient(140deg,#dff3f3,#9fd8d9)]',
    // Real client site EVM built (Dara Fashions); crop to the top of the page.
    img: '/images/work/websites/dara-fashions-desktop.webp',
    pos: 'object-top',
  },
  {
    category: 'Video Production',
    title: 'Planning a brand film: what to decide before the shoot',
    excerpt: 'Sample article. Script, locations and cut-downs for reels.',
    art: 'bg-[radial-gradient(45%_55%_at_50%_45%,#2f2f3a,#07070a),radial-gradient(60%_60%_at_80%_20%,#019A9D,transparent_60%)]',
    img: '/videos/reels/brand-film-blog.webp',
    video: '/videos/reels/brand-film-blog.mp4',
  },
];

const ease = [0.22, 1, 0.36, 1] as const;
type Post = { category: string; title: string; excerpt: string; art: string; img: string; video?: string; pos?: string };

function CategoryPill({ label }: { label: string }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#e6f4f4] px-4 py-2 text-sm font-medium text-ink">
      <span className="h-2 w-2 rounded-full bg-teal" />
      {label}
    </span>
  );
}

function ReadMore() {
  return (
    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-base font-semibold text-teal-deep">
      Read article <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </span>
  );
}

const zoom = 'absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100';

/** Whole card is one link (Tab + Enter works); "Read article →" is just its visual cue. */
function PostCard({ post, featured, i }: { post: Post; featured?: boolean; i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.8, delay: i * 0.15, ease }}
      className="h-full"
    >
      <Link
        to="/blog"
        aria-label={`Read article: ${post.title} (sample)`}
        className={`group flex h-full flex-col gap-5 rounded-[20px] bg-white p-3 outline-none ring-teal ring-offset-2 ring-offset-paper transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgba(1,127,130,0.45)] focus-visible:ring-2 md:p-[18px] ${featured ? '' : 'sm:flex-row'}`}
      >
        <div className={`relative shrink-0 overflow-hidden rounded-[14px] ${featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-0 lg:flex-1' : 'aspect-[16/10] sm:aspect-auto sm:w-[42%]'}`}>
          {post.video ? (
            <video src={post.video} poster={post.img} autoPlay={!reduce} muted loop playsInline preload="metadata" aria-hidden="true" className={`${zoom} ${post.art}`} />
          ) : (
            <img src={post.img} alt="" loading="lazy" decoding="async" className={`${zoom} ${post.pos ?? ''} ${post.art}`} />
          )}
          <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-white">Sample</span>
        </div>
        <div className={`flex flex-col px-1 pb-1 md:px-0 md:pb-0 ${featured ? '' : 'sm:flex-1 sm:py-2'}`}>
          <CategoryPill label={post.category} />
          <h3 className={`mt-4 font-display font-semibold leading-tight tracking-[-0.015em] text-ink ${featured ? 'text-2xl md:text-[30px]' : 'text-xl md:text-[22px]'}`}>
            {post.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-ink/75">{post.excerpt}</p>
          <ReadMore />
        </div>
      </Link>
    </motion.div>
  );
}

export default function Blog() {
  if (!SHOW_BLOG_SECTION) return null;
  const [featured, ...rest] = posts;
  return (
    <section id="blog" className="wrap pb-16 pt-16 md:pb-24 md:pt-24 lg:pb-[7vw] lg:pt-[7vw] min-[1440px]:pb-[100px] min-[1440px]:pt-[100px]">
      <SectionHeading
        kicker="Blog & insights"
        title="Insights that drive growth."
        aside={<>Marketing, web and video tips from the EVM team. <span className="sample-tag">Sample articles</span></>}
      />
      {/* Desktop: featured ~60% left, two compact cards stacked right, same total height. */}
      <div className="mx-auto grid max-w-[1350px] gap-5 md:gap-6 lg:min-h-[600px] lg:grid-cols-[3fr_2fr] min-[1700px]:min-h-[680px]">
        <PostCard post={featured} featured i={0} />
        <div className="grid gap-5 md:gap-6 lg:grid-rows-2">
          {rest.map((p, i) => (
            <PostCard key={p.title} post={p} i={i + 1} />
          ))}
        </div>
      </div>
      <div className="mt-10 flex justify-center">
        <Button to="/blog" variant="dark">See all articles</Button>
      </div>
    </section>
  );
}
