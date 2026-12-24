import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Play } from 'lucide-react';
import Modal from './Modal';
import type { VideoItem } from '../../data/portfolio';

const ease = [0.22, 1, 0.36, 1] as const;

/** True on devices with a real mouse (hover). Touch phones/tablets return false. */
const canHover = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Muted preview inside a reel card. Desktop: plays while the mouse is over the card.
 * Touch devices: plays automatically while the card is on screen.
 * The file is only requested once the card is near the viewport.
 */
function Preview({ src, hovered, reduce, fit }: { src: string; hovered: boolean; reduce: boolean; fit: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);
  const hover = canHover();

  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setNear(true);
    }, { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const shouldPlay = !reduce && near && (hover ? hovered : visible);
  useEffect(() => {
    const v = ref.current;
    if (!v || !near) return;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay, near]);

  return (
    <video
      ref={ref}
      src={near ? src : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      onPlaying={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      className={`absolute inset-0 h-full w-full ${fit} transition-opacity duration-500 ${playing ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}

/**
 * Video cards. `reel`: vertical 9:16 reels. `film`: cinematic 16:9 cards.
 * Muted previews play on hover (mouse) or while on screen (touch); click opens the full video with sound.
 * Title and category sit below the thumbnail, never on top of it.
 */
export default function ReelGrid({ items, variant = 'reel', rail = false }: { items: VideoItem[]; variant?: 'reel' | 'film'; rail?: boolean }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const current = open !== null ? items[open] : null;
  const film = variant === 'film';

  const modalKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : Math.min(items.length - 1, o + 1)));
    if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : Math.max(0, o - 1)));
  }, [items.length]);

  return (
    <>
      <ul className={rail ? 'flex gap-5 lg:gap-7' : film ? 'grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-7' : 'grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10'}>
        {items.map((v, i) => (
          <motion.li
            key={v.id}
            initial={reduce || rail ? false : { opacity: 0, y: 40 }}
            whileInView={rail ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.7, delay: (i % (film ? 2 : 4)) * 0.08, ease }}
            className={rail ? 'w-[clamp(200px,min(21vw,calc((100vh-440px)*9/16)),320px)] shrink-0 transition-[transform,opacity] duration-200 ease-out will-change-transform' : undefined}
          >
            <button
              type="button"
              onClick={() => setOpen(i)}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              aria-label={`Play ${v.title} with sound`}
              className={`group relative block w-full ${film ? 'aspect-video' : 'aspect-[9/16]'} overflow-hidden rounded-[18px] bg-[#07080b] ring-1 ring-white/10 transition-[box-shadow] duration-500 hover:shadow-[0_30px_60px_-24px_rgba(1,154,157,.65)] hover:ring-teal/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal md:rounded-[22px]`}
            >
              <span className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]">
                {v.poster && <img src={v.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
                {v.video && <Preview src={v.video} hovered={hovered === i && open === null} reduce={!!reduce} fit="object-cover" />}
              </span>
              <span aria-hidden className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-transparent" />
              <span className="absolute inset-0 grid place-items-center transition-opacity duration-500 group-hover:opacity-0 [@media(hover:none)]:hidden">
                <span className={`grid place-items-center rounded-full bg-teal text-white shadow-[0_0_0_8px_rgba(1,154,157,.25)] transition-all duration-500 group-hover:scale-110 group-hover:bg-[#017F82] ${film ? 'h-16 w-16 md:h-20 md:w-20' : 'h-14 w-14 md:h-16 md:w-16'}`}>
                  <Play size={film ? 26 : 22} fill="currentColor" className="ml-0.5" />
                </span>
              </span>
            </button>
            <div className="mt-3 md:mt-4">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">{v.type}</span>
              {v.title.trim() && <span className={`mt-1 block font-display font-bold leading-tight text-white ${film ? 'text-xl md:text-2xl' : 'text-base md:text-lg'}`}>{v.title.trim()}</span>}
            </div>
          </motion.li>
        ))}
      </ul>

      <Modal open={!!current} label={current ? `${current.title} video player` : ''} onClose={() => setOpen(null)} onKey={modalKey}>
        {current?.video && (
          <div className="mx-auto w-fit overflow-hidden rounded-[18px] bg-black">
            <video
              key={current.id}
              src={current.video}
              poster={current.poster}
              controls
              autoPlay
              playsInline
              preload="none"
              className={`block h-auto ${current.wide ? 'aspect-video w-[min(calc(100vw-2rem),1200px,calc(85vh*16/9))]' : 'aspect-[9/16] w-[min(calc(100vw-2rem),calc(85vh*9/16))]'}`}
            />
          </div>
        )}
      </Modal>
    </>
  );
}
