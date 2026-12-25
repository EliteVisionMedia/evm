/**
 * Work page hero card stack. Media lives in public/images/work-hero (light copies made for the hero;
 * the full originals stay in their own folders):
 *   NN-label-words.webp            photo card
 *   NN-label-words.mp4 + .webp     video card (the .webp is its poster, the clip's first frame)
 * Cards run in filename order and each label comes from the name ("02-model-shoots" -> "Model Shoots").
 * `tab` is the Work filter tab a card opens when clicked.
 *
 * Sources: 01 videos/reels/jewellery.mp4 (2.6s-11.2s) · 02 videos/reels/reel-29.mp4 (8s-17s) ·
 * 03 videos/reels/happy-ending.mp4 (38s-47s) · 04 videos/reels/abiyam.mp4 (14s-23s) ·
 * 05 videos/reels/ecofresh.mp4 (4.2s-13.2s) · 06 videos/reels/soundariya.mp4 (4.7s-13.7s) ·
 * 07 videos/industries/hotels/hifive-cafe/video-01.mp4 (10s-19s)
 * (The earlier photo cards 02-model-shoots, 04-fashion and 07-portraits are kept in the folder, unused.)
 */
import type { Category } from './portfolio';

const DIR = '/images/work-hero';

const files: { file: string; video?: boolean; tab: Category; pos?: string }[] = [
  { file: '01-jewellery', video: true, tab: 'Photography' },
  { file: '02-fashion', video: true, tab: 'Video Production' },
  { file: '03-reels', video: true, tab: 'Video Production' },
  { file: '04-brand-ads', video: true, tab: 'Video Production' },
  { file: '05-product-ads', video: true, tab: 'Video Production' },
  { file: '06-short-videos', video: true, tab: 'Video Production' },
  { file: '07-cafes', video: true, tab: 'Video Production' },
];

/** "02-model-shoots" -> "Model Shoots" */
const labelFrom = (file: string) =>
  file.replace(/^\d+-/, '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

export const workHeroCards = [...files]
  .sort((a, b) => a.file.localeCompare(b.file))
  .map((f) => ({
    label: labelFrom(f.file),
    cat: f.tab as string,
    src: `${DIR}/${f.file}.webp`,
    video: f.video ? `${DIR}/${f.file}.mp4` : undefined,
    pos: f.pos,
  }));
