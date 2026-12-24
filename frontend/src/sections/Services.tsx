import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ServiceCard from '../components/ServiceCard';
import { services } from '../data/site';

/** Fraction of the viewport height where a row becomes the active (open) one. */
const ACTIVE_LINE = 0.4;

export default function Services() {
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  // Viewport top of the row about to open, captured before the swap so we can
  // cancel the layout shift caused by the previous row collapsing/expanding.
  const anchor = useRef<{ index: number; top: number } | null>(null);
  const activeRef = useRef(0);

  // Scroll position decides which row is open (no hover/click).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * ACTIVE_LINE;
      let next = 0;
      rows.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) next = i;
      });
      if (next !== activeRef.current) {
        const el = rows.current[next];
        anchor.current = el ? { index: next, top: el.getBoundingClientRect().top } : null;
        activeRef.current = next;
        setActive(next);
      }
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Keep the newly opened row where it was on screen, so the page doesn't jump.
  useLayoutEffect(() => {
    const a = anchor.current;
    anchor.current = null;
    const el = a && rows.current[a.index];
    if (!a || !el) return;
    const delta = el.getBoundingClientRect().top - a.top;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' as ScrollBehavior });
  }, [active]);

  return (
    <section id="services" className="section-pad overflow-x-clip [overflow-anchor:none]">
      <div className="wrap mb-10 text-center md:mb-14">
        <h2 className="h-display text-[8vw] font-bold tracking-[-0.02em] text-ink md:text-[48px] lg:text-[56px]">
          What we offer / Service
        </h2>
        <p className="mx-auto mt-2.5 max-w-[38ch] text-sm text-slate sm:text-base">
          End to end solutions to build, grow, and scale your brand.
        </p>
      </div>

      <div className="border-b border-line">
        {services.map((s, i) => (
          <div key={s.id} ref={(el) => { rows.current[i] = el; }}>
            <ServiceCard service={s} active={active === i} />
          </div>
        ))}
      </div>
    </section>
  );
}
