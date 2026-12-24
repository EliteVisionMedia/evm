import { useCallback, useState } from 'react';
import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Modal from './Modal';
import type { ImageItem } from '../../data/portfolio';
import { mediaDims } from '../../data/mediaDims';

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Masonry wall of real EVM images. Each image keeps its own aspect ratio (no cropping),
 * space is reserved from known pixel sizes, and nothing but the work itself is shown:
 * no titles, captions or file names, on the tile or in the lightbox.
 */
export default function EditorialGallery({ items }: { items: ImageItem[] }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);
  const onKey = useCallback((e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }, [step]);
  const onDragEnd = (_: unknown, info: PanInfo) => { if (info.offset.x < -60) step(1); else if (info.offset.x > 60) step(-1); };
  const cur = open !== null ? items[open] : null;
  // Alt text stays descriptive for screen readers, but never shows on screen.
  const alt = (it: ImageItem) => `${it.type} by Elite Vision Media`;

  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 md:gap-4 xl:columns-4 xl:gap-5 [&>li]:mb-3 md:[&>li]:mb-4 xl:[&>li]:mb-5">
        {items.filter((it) => it.src).map((it, i) => {
          const [w, h] = mediaDims[it.src!] ?? [4, 5];
          return (
            <motion.li
              key={it.id}
              className="break-inside-avoid"
              initial={reduce ? false : { opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.8, delay: (i % 4) * 0.06, ease }}
            >
              <button
                type="button"
                onClick={() => setOpen(items.indexOf(it))}
                aria-label={`Enlarge image: ${alt(it)}`}
                className="group relative block w-full overflow-hidden rounded-[18px] bg-mist focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                style={{ aspectRatio: `${w} / ${h}` }}
              >
                <img
                  src={it.src}
                  alt={alt(it)}
                  width={w}
                  height={h}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[1000ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
                />
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-black/5 transition-colors duration-500 group-hover:bg-black/10" />
              </button>
            </motion.li>
          );
        })}
      </ul>

      <Modal open={!!cur} label={cur ? alt(cur) : ''} onClose={() => setOpen(null)} onKey={onKey}>
        {cur?.src && (
          <div className="flex flex-col items-center">
            <motion.div key={cur.id} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.3} onDragEnd={onDragEnd}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease }}
              className="relative mx-auto max-w-full cursor-grab overflow-hidden rounded-[18px] active:cursor-grabbing">
              <img src={cur.src} alt={alt(cur)} className="block h-auto max-h-[82vh] w-auto max-w-full object-contain" draggable={false} />
            </motion.div>
            {items.length > 1 && (
              <div className="mt-5 flex items-center gap-4 text-white">
                <button type="button" aria-label="Previous image" onClick={() => step(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/25 transition-colors hover:bg-teal"><ArrowLeft size={20} /></button>
                <span className="min-w-[4.5rem] text-center text-sm tabular-nums text-white/60" aria-live="polite">{open! + 1} / {items.length}</span>
                <button type="button" aria-label="Next image" onClick={() => step(1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/25 transition-colors hover:bg-teal"><ArrowRight size={20} /></button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
