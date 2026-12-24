import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ImageIcon } from 'lucide-react';

/**
 * Desktop browser + phone mockups showing real full-page screenshots of a live site.
 * Each screenshot scrolls itself top -> bottom, pauses, eases back and repeats (CSS keyframes,
 * see .site-scroll in index.css). It runs only while on screen, pauses while a mouse hovers it,
 * and stays still with reduced motion. Speed follows the page length so long pages don't race.
 */

const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function Screen({ src, alt, frameRatio }: { src?: string; alt: string; frameRatio: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [hover, setHover] = useState(false);
  const [dur, setDur] = useState(24);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!src) {
    return (
      <div className="grid h-full w-full place-items-center bg-paper text-center text-slate/70">
        <span className="flex flex-col items-center gap-1.5 px-3 text-xs font-medium"><ImageIcon size={20} />Screenshot to be added</span>
      </div>
    );
  }
  return (
    <div
      ref={box}
      className="relative h-full w-full overflow-hidden bg-white [container-type:size]"
      onMouseEnter={() => { if (canHover()) setHover(true); }}
      onMouseLeave={() => setHover(false)}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        onLoad={(e) => {
          // How many frame-heights tall the page is -> a calm, natural reading speed.
          const screens = e.currentTarget.naturalHeight / e.currentTarget.naturalWidth / frameRatio;
          setDur(Math.min(48, Math.max(16, screens * 3)));
        }}
        data-run={inView && !hover}
        style={{ ['--scroll-dur' as string]: `${dur}s` }}
        className="site-scroll absolute left-0 top-0 block w-full"
      />
    </div>
  );
}

export function BrowserFrame({ src, alt, url }: { src?: string; alt: string; url?: string }) {
  return (
    <div className="overflow-hidden rounded-[14px] bg-white shadow-[0_40px_80px_-30px_rgba(12,13,17,.45)] ring-1 ring-black/10">
      <div className="flex items-center gap-1.5 border-b border-mist bg-[#f7f7f5] px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff6159]" /><span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c941]" />
        <span className="ml-3 hidden h-5 flex-1 items-center truncate rounded-full bg-white px-3 text-[10px] text-slate ring-1 ring-mist sm:flex">{url?.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
      </div>
      <div className="aspect-[16/10]"><Screen src={src} alt={alt} frameRatio={10 / 16} /></div>
    </div>
  );
}

export function PhoneFrame({ src, alt }: { src?: string; alt: string }) {
  return (
    <div className="rounded-[26px] bg-ink p-[6px] shadow-[0_30px_60px_-20px_rgba(12,13,17,.6)] ring-1 ring-white/10 md:rounded-[32px] md:p-2">
      <div className="relative aspect-[9/19] overflow-hidden rounded-[20px] bg-white md:rounded-[25px]">
        <Screen src={src} alt={alt} frameRatio={19 / 9} />
        <span aria-hidden className="absolute left-1/2 top-1.5 h-[10px] w-[34%] -translate-x-1/2 rounded-full bg-ink" />
      </div>
    </div>
  );
}

/** Opens `href` on click: internal routes via the router, external URLs in a new tab. */
export function PreviewLink({ href, label, children, className = '' }: { href?: string; label: string; children: React.ReactNode; className?: string }) {
  if (!href) return <div className={className}>{children}</div>;
  const cls = `block cursor-pointer rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal ${className}`;
  return /^https?:/.test(href)
    ? <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={cls}>{children}</a>
    : <Link to={href} aria-label={label} className={cls}>{children}</Link>;
}

/** Desktop + phone composition with a gentle 3D tilt that settles on hover. Both screens auto-scroll independently. */
export default function DeviceMockup({ desktop, mobile, name, url, href, hrefLabel }: { desktop?: string; mobile?: string; name: string; url?: string; href?: string; hrefLabel?: string }) {
  const reduce = useReducedMotion();
  const [tilt, setTilt] = useState(true);
  return (
    <PreviewLink href={href} label={hrefLabel ?? `Open ${name}`}>
      <div className="relative [perspective:1800px]" onMouseEnter={() => setTilt(false)} onMouseLeave={() => setTilt(true)}>
        <motion.div
          className="relative rounded-[28px] bg-[radial-gradient(80%_80%_at_70%_20%,#d5efef,#e6f4f4_60%,#eef2f1)] p-[5%] pb-[12%] [transform-style:preserve-3d] md:pb-[9%]"
          animate={reduce ? undefined : { rotateX: tilt ? 4 : 0, rotateY: tilt ? -6 : 0, scale: tilt ? 1 : 1.01 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        >
          <div className="w-[86%]">
            <BrowserFrame src={desktop} alt={`${name} website, desktop view`} url={url} />
          </div>
          <motion.div
            className="absolute bottom-[4%] right-[4%] w-[24%] min-w-[92px]"
            animate={reduce ? undefined : { y: tilt ? 0 : -10 }}
            transition={{ type: 'spring', stiffness: 140, damping: 18 }}
          >
            <PhoneFrame src={mobile} alt={`${name} website, mobile view`} />
          </motion.div>
        </motion.div>
      </div>
    </PreviewLink>
  );
}
