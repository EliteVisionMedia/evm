/**
 * Portfolio data for /work.
 * No real EVM media is in the project yet, so every item is a PLACEHOLDER.
 * To publish real work: set `src` (image), `poster` + `video` (video), or `url` (website).
 * Project names come from EVM's brief; nothing else (results, clients, URLs) is invented.
 */

export const categories = [
  'All Work', 'Website Design & Development', 'Reels & Short Videos', 'Video Production', 'Photography',
  'Model Photoshoots', 'Product Shoots', 'Branding & Creative Design', 'Social Media Creatives',
] as const;
export type Category = (typeof categories)[number];

/** URL slug for every category (/work?category=slug). Old navbar slugs are kept so existing links still work. */
const catSlugs: Record<Exclude<Category, 'All Work'>, string> = {
  'Website Design & Development': 'website-development',
  'Reels & Short Videos': 'reels',
  'Video Production': 'video-production',
  'Photography': 'photography',
  'Model Photoshoots': 'model-photography',
  'Product Shoots': 'product-photography',
  'Branding & Creative Design': 'branding-creative',
  'Social Media Creatives': 'social-media-creatives',
};

/** "Our Work" navbar dropdown: each entry opens /work filtered to an existing category. */
export const workMenu: { label: string; slug: string; cat: Category; note: string; thumb: string }[] = [
  { label: 'Reels', slug: 'reels', cat: 'Reels & Short Videos', note: 'Short-form vertical videos', thumb: '/videos/reels/happy-ending.webp' },
  { label: 'Photography', slug: 'photography', cat: 'Photography', note: 'Product, model & editorial shoots', thumb: '/images/work/product/product-01.webp' },
  { label: 'Model Photography', slug: 'model-photography', cat: 'Model Photoshoots', note: 'Model photoshoot portfolios', thumb: '/images/work/model/model-01.webp' },
  { label: 'Website Development', slug: 'website-development', cat: 'Website Design & Development', note: 'Websites we have built', thumb: '/images/services/web-design-laptop.webp' },
  { label: 'Video Production', slug: 'video-production', cat: 'Video Production', note: 'Showreel & corporate films', thumb: '/videos/reels/showreel.webp' },
  { label: 'Branding & Creative Work', slug: 'branding-creative', cat: 'Branding & Creative Design', note: 'Posters & creative design', thumb: '/images/work/posters/poster-01.webp' },
];
export const workCatPath = (slug: string) => `/work?category=${slug}`;
export const catFromSlug = (slug: string | null): Category | undefined =>
  (Object.keys(catSlugs) as (keyof typeof catSlugs)[]).find((c) => catSlugs[c] === slug);
export const slugFromCat = (c: Category) => (c === 'All Work' ? undefined : catSlugs[c]);

/** Optional project details, shown only when EVM supplies them (nothing is invented). */
export interface ProjectMeta {
  /** Client / brand name. */
  client?: string;
  /** Short description. */
  description?: string;
  /** Project URL, if public. */
  url?: string;
  /** Thumbnail override (defaults to poster / src). */
  thumbnail?: string;
}

/** Hero stats. Hidden until `verified` is true: the brief asks for these to be confirmed first. */
export const stats = [
  { value: '500+', label: 'Projects Delivered', verified: false },
  { value: '25+', label: 'Countries', verified: false },
  { value: '10+', label: 'Years of Experience', verified: false },
];

/** Placeholder art palette (CSS backgrounds). */
const art = [
  'radial-gradient(40% 30% at 50% 62%, rgba(255,190,120,.5), transparent 70%), linear-gradient(180deg,#0c0d11,#123b44 45%,#019A9D 62%,#0c0d11 63%,#07070a)',
  'radial-gradient(30% 45% at 30% 35%, rgba(255,255,255,.3), transparent 70%), radial-gradient(50% 60% at 75% 70%, rgba(1,154,157,.55), transparent 65%), linear-gradient(140deg,#07070a,#1a1c25)',
  'radial-gradient(6% 6% at 20% 30%, rgba(111,211,212,.9), transparent), radial-gradient(5% 5% at 70% 40%, rgba(255,200,140,.8), transparent), radial-gradient(7% 7% at 45% 65%, rgba(1,154,157,.9), transparent), linear-gradient(180deg,#07070a,#0f2a30)',
  'radial-gradient(35% 40% at 50% 50%, rgba(1,154,157,.8), transparent 70%), #0c0d11',
  'conic-gradient(from 210deg at 60% 50%, #019A9D, #0c0d11 25%, #017F82 50%, #0c0d11 75%, #019A9D)',
  'linear-gradient(160deg,#dff3f3,#9fd8d9 60%,#017F82)',
  'radial-gradient(50% 50% at 50% 40%, #f4e7d6, #b89b7d 60%, #3a2f27)',
  'radial-gradient(45% 55% at 50% 35%, #e9eef0, #8aa5ab 55%, #1a1c25)',
];
export const artAt = (i: number) => art[i % art.length];

export interface VideoItem extends ProjectMeta {
  id: string;
  title: string;
  type: string;
  cats: Category[];
  poster?: string;
  /** Full video URL (loaded only when opened). */
  video?: string;
  /** Short muted preview clip for hover (optional). */
  preview?: string;
  /** Landscape (16:9) video, e.g. a showreel. Defaults to vertical 9:16. */
  wide?: boolean;
  placeholder: boolean;
}

/** Real EVM reels (vertical 9:16). Files live in public/videos/reels. */
const reel = (id: string, title: string, file: string): VideoItem => ({
  id, title, type: 'Reel', cats: ['Reels & Short Videos'],
  poster: `/videos/reels/${file}.webp`, video: `/videos/reels/${file}.mp4`, placeholder: false,
});
export const videos: VideoItem[] = [
  { ...reel('r0', 'EVM Our Services', 'showreel'), type: 'Showreel', wide: true, cats: ['Video Production'] },
  { ...reel('r5', 'Bosch ', 'video-project-4'), type: 'Corporate Video', wide: true, cats: ['Video Production'] },
  reel('r1', 'Happy Ending', 'happy-ending'),
  reel('r2', 'Clothing Reel', 'reel-29'),
  reel('r4', '', 'edm-bar-06'),
  reel('r6', 'Soundariya Nanjundan', 'soundariya'),
  reel('r7', 'Jewellery & Accessories', 'jewellery'),
  reel('r8', 'Abiyam  ', 'abiyam'),
  reel('r9', 'Eco Fresh Food Manufacturing', 'ecofresh'),
];

export interface ImageItem extends ProjectMeta {
  id: string;
  title: string;
  type: string;
  cats: Category[];
  src?: string;
  /** Tile shape in the editorial grid. */
  shape: 'tall' | 'wide' | 'square';
  placeholder: boolean;
}

/** Real model photoshoot work (EVM shoots). */
const modelShoots: ImageItem[] = Array.from({ length: 6 }, (_, i) => ({
  id: `m${i + 1}`,
  title: `Model Photoshoot ${String(i + 1).padStart(2, '0')}`,
  type: 'Model Photoshoot',
  cats: ['Model Photoshoots', 'Photography'],
  src: `/images/work/model/model-${String(i + 1).padStart(2, '0')}.webp`,
  shape: 'tall',
  placeholder: false,
}));

modelShoots.push({
  id: 'm8', title: 'Model Photoshoot 08', type: 'Model Photoshoot', cats: ['Model Photoshoots', 'Photography'],
  src: '/images/work/model/model-08.webp', shape: 'tall', placeholder: false,
});

/** Real product / e-commerce shoot work (EVM shoots). Item 7 is landscape. */
const productShoots: ImageItem[] = Array.from({ length: 14 }, (_, i): ImageItem => ({
  id: `ps${i + 1}`,
  title: `Product Shoot ${String(i + 1).padStart(2, '0')}`,
  type: 'Product Shoot',
  cats: ['Product Shoots', 'Photography'],
  src: `/images/work/product/product-${String(i + 1).padStart(2, '0')}.webp`,
  shape: i === 6 || i === 13 ? 'wide' : i === 12 ? 'square' : 'tall',
  placeholder: false,
})).filter((item) => !['ps4', 'ps7', 'ps8', 'ps11'].includes(item.id)) // hidden at EVM's request; image files kept
  // Product Shoot 13 replaced with a new photo at EVM's request (original product-13.webp kept).
  .map((item) => (item.id === 'ps13' ? { ...item, src: '/images/work/product/product-13-v2.webp', shape: 'tall' as const } : item));

/** Jewellery product shoots (EVM). */
productShoots.push(...[15, 16, 17, 18].map((n): ImageItem => ({
  id: `ps${n}`, title: `Jewellery Shoot ${String(n - 14).padStart(2, '0')}`, type: 'Product Shoot',
  cats: ['Product Shoots', 'Photography'], src: `/images/work/product/product-${n}.webp`, shape: 'tall', placeholder: false,
})));
productShoots.push({
  id: 'ps19', title: 'Product Shoot 19', type: 'Product Shoot',
  cats: ['Product Shoots', 'Photography'], src: '/images/work/product/product-19.webp', shape: 'tall', placeholder: false,
});

/** Real EVM poster designs (photography + typography). */
const posters: ImageItem[] = [
  { id: 'pp1', title: 'Confidence in Focus', type: 'Photography & Posters', cats: ['Branding & Creative Design'], src: '/images/work/posters/poster-01.webp', shape: 'tall', placeholder: false },
  { id: 'pp2', title: 'Cherry Coded Girl', type: 'Photography & Posters', cats: ['Branding & Creative Design'], src: '/images/work/posters/poster-02.webp', shape: 'tall', placeholder: false },
  { id: 'pp3', title: 'Triple Layer Sandwich', type: 'Photography & Posters', cats: ['Branding & Creative Design'], src: '/images/work/posters/poster-03.webp', shape: 'tall', placeholder: false },
  { id: 'pp4', title: 'Captured Elegance', type: 'Photography & Posters', cats: ['Branding & Creative Design'], src: '/images/work/posters/poster-04.webp', shape: 'tall', placeholder: false },
  { id: 'pp5', title: 'Get Fancy in Monochrome', type: 'Photography & Posters', cats: ['Branding & Creative Design'], src: '/images/work/posters/poster-05.webp', shape: 'tall', placeholder: false },
];

/** Mixed order for All Work so the masonry reads as one editorial wall, not three blocks. */
const weave = <T,>(...lists: T[][]) => {
  const out: T[] = [];
  for (let i = 0; out.length < lists.reduce((n, l) => n + l.length, 0); i++) lists.forEach((l) => { if (l[i]) out.push(l[i]); });
  return out;
};
export const photos: ImageItem[] = weave(modelShoots, productShoots, posters);

export interface WebsiteItem {
  /** Route: /our-work/:slug */
  slug: string;
  name: string;
  category: string;
  description: string;
  /** Live URL (confirmed by EVM). */
  url?: string;
  logo?: string;
  /** Real screenshots of the live site (top of the homepage, long capture). */
  screenshot?: string;
  mobileScreenshot?: string;
  overview?: string;
  /** Only documented objectives; the section hides when empty. */
  objectives?: string[];
  /** Features visible on the live site. */
  features?: string[];
  /** Related EVM visuals for the project gallery. */
  gallery?: { src: string; alt: string }[];
}

const shot = (slug: string) => ({ screenshot: `/images/work/websites/${slug}-desktop.webp`, mobileScreenshot: `/images/work/websites/${slug}-mobile.webp` });

export const websites: WebsiteItem[] = [
  {
    slug: 'dara-fashions',
    name: 'Dara Fashions',
    category: 'Jewellery & Accessories',
    description: 'An e-commerce website for a fashion jewellery and accessories brand.',
    url: 'https://darafashions.com/',
    logo: '/images/industries/jewellery-styling/dara-fashions/logo.webp',
    ...shot('dara-fashions'),
    overview: 'An online storefront for DARA, a fashion jewellery and accessories brand, built to present its collections and make browsing and shopping easy on desktop and mobile.',
    features: ['Product search', 'Shop by category: necklaces, earrings, bangles, accessories', 'New arrivals carousel', 'Collection pages, including a bridal collection', 'Wishlist and shopping bag', 'Responsive mobile layout'],
    gallery: [2, 3, 1, 4].map((n) => ({ src: `/images/industries/jewellery-styling/dara-fashions/dara-0${n}.webp`, alt: `Dara Fashions jewellery photoshoot by Elite Vision Media, image ${n}` })),
  },
  {
    slug: 'thendral-foods',
    name: 'Thendral Foods',
    category: 'Food & Beverages',
    description: 'An e-commerce website showcasing traditional jaggery, palm jaggery, palm candy and natural sweetener products.',
    url: 'https://thendralfoods.com/',
    logo: '/images/industries/fmcg/thendral-foods/logo.webp',
    ...shot('thendral-foods'),
    overview: 'An online catalogue and ordering website for Thendral Foods, presenting traditional sweeteners (jaggery powder, gud jaggery, palm jaggery and palm candy) with a simple path from browsing to ordering.',
    features: ['Shop by category across four product ranges', 'Featured products with pack sizes and prices', 'Add to cart and product detail pages', 'Order on WhatsApp', 'Responsive mobile layout'],
  },
  // { name: 'Urbane Deep Pockets', category: 'Content Service', description: 'A website for a content service business.' },
  // { name: 'Rubix World', category: 'Industrial Hardware', description: 'A website for an industrial hardware business.' },
  // { name: 'Raison Automation', category: 'Automation & Technology', description: 'A website for an automation and technology company.' },
  // { name: 'Sri Ganapathi', category: 'Restaurant / E-commerce', description: 'A restaurant and e-commerce website.' },
  // { name: 'Tharagai Scans', category: 'Healthcare', description: 'A website for a healthcare diagnostics centre.' },
];
export const websiteBySlug = (slug?: string) => websites.find((w) => w.slug === slug);

/** Which section(s) each category shows. */
export const sectionFor = (c: Category) => {
  const all = c === 'All Work';
  return {
    websites: all || c === 'Website Design & Development',
    reels: all || c === 'Reels & Short Videos',
    films: all || c === 'Video Production',
    photos: all || ['Photography', 'Model Photoshoots', 'Product Shoots'].includes(c),
    design: all || c === 'Branding & Creative Design',
  };
};
