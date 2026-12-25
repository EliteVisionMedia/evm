/**
 * Industry-wise client portfolio: which companies EVM has worked with, per industry,
 * and the work done for each.
 *
 * HOW TO EDIT
 * - Logos live in public/images/industries/<industry>/<client>/logo.webp (original logos only).
 * - Project images go in the same client folder; list them under `visuals`.
 * - Only list services EVM actually delivered. Leave `services` empty until confirmed:
 *   the page then shows a clearly labelled "details to be added" placeholder.
 * - Nothing here should be invented: no results, figures or testimonials.
 */

/** Work categories, in the order they appear on a brand page. Only filled ones are shown. */
export const workCategories = [
  'Website Design & Development',
  'Branding & Graphic Design',
  'Photography',
  'Social Media Creatives',
  'Digital Marketing',
  'Video Production',
  'Campaigns',
] as const;
export type ServiceKind = (typeof workCategories)[number];

/** Gallery groups on a brand page. Only groups with assets are shown. */
export const galleryCategories = ['Website & Digital Experiences', 'Photography', 'Social Media Creatives', 'Campaign Designs', 'Video Production', 'Behind the Scenes'] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export interface ProjectVisual {
  src: string;
  alt: string;
  /** Gallery group. Defaults to 'Photography' (or 'Video Production' for videos). */
  category?: GalleryCategory;
  /** Set for a video; `src` is then the poster image. */
  video?: string;
  /** Optional shape hint for the gallery: 'tall' (4:5), 'wide' (16:9), 'square'. */
  shape?: 'tall' | 'wide' | 'square' | 'reel';
}

export interface ClientProject {
  slug: string;
  name: string;
  /** Brand category label, e.g. "Food & FMCG". */
  category?: string;
  /** Brand page heading. */
  heading?: string;
  /** Short brand introduction (brand page hero + project overview). */
  intro?: string;
  /** Original logo. Absent = "logo pending" placeholder. */
  logo?: string;
  /** Services EVM actually provided. Empty = not yet confirmed. */
  services: ServiceKind[];
  /** Short work summary (industry card + project overview). Draft copy until the real scope is confirmed. */
  description?: string;
  /** Optional detail per area, shown only when filled in. */
  details?: Partial<Record<'website' | 'marketing' | 'video' | 'other', string>>;
  /** Live website, only when confirmed. */
  url?: string;
  /** Gallery: all project images and videos. The first few are used as thumbnails. */
  visuals: ProjectVisual[];
  /** Brand page cover (image, or video with `src` as poster). Defaults to the first visual. */
  cover?: ProjectVisual;
  /** Brand page: about the brand (confirmed text only). */
  about?: string;
  /** Brand page: documented project objectives. */
  objectives?: string[];
  /** Brand page: deliverables per work category. Only categories listed here are shown. */
  work?: Partial<Record<ServiceKind, { text?: string; media?: ProjectVisual[] }>>;
}

export interface IndustryDirectory {
  slug: string;
  name: string;
  intro: string;
  /** Industry hero heading + description, and the longer overview paragraph. */
  heading?: string;
  description?: string;
  overview?: string;
  /** Cover / banner image. Absent = designed placeholder visual. */
  /** `fit: 'contain'` shows the whole image (e.g. a wide sign) over a blurred copy instead of cropping it. */
  cover?: { src: string; alt: string; fit?: 'contain' };
  clients: ClientProject[];
}

const L = (industry: string, client: string) => `/images/industries/${industry}/${client}/logo.webp`;
const c = (slug: string, name: string, logo?: string): ClientProject => ({ slug, name, logo, services: [], visuals: [] });

export const industryDirectory: IndustryDirectory[] = [
  {
    slug: 'healthcare',
    name: 'Healthcare',
    intro: 'Hospitals, fertility centres and nursing homes that need to earn patient trust before the first visit.',
    cover: { src: '/images/industries/healthcare/healthcare-surgeon.webp', alt: 'Surgeon in an operating theatre, healthcare shoot by Elite Vision Media' },
    clients: [
      c('shri-bharathi', 'Shri Bharathi Nursing Home', L('healthcare', 'shri-bharathi')),
      c('lg-deepam', 'LG & Deepam', L('healthcare', 'lg-deepam')),
    ],
  },
  {
    slug: 'fmcg',
    name: 'FMCG',
    intro: 'Food, beverage and everyday brands competing for attention on the shelf and in the feed.',
    cover: { src: '/images/work/product/product-12.webp', alt: 'Product photography by Elite Vision Media' },
    clients: [
      c('kongunam', 'Kongunam', L('fmcg', 'kongunam')),
      c('gokulam-park', 'Gokulam Park', L('fmcg', 'gokulam-park')),
      c('eco-fresh', 'Eco Fresh', L('fmcg', 'eco-fresh')),
      c('thendral-foods', 'Thendral Foods', L('fmcg', 'thendral-foods')),
      c('conosh', 'Conosh', L('fmcg', 'conosh')),
    ],
  },
  {
    slug: 'clothing',
    name: 'Clothing',
    intro: 'Fashion and apparel labels that live or die by how their collections look on screen.',
    cover: { src: '/images/industries/clothing/darte/darte-01.webp', alt: 'Darte apparel photoshoot by Elite Vision Media' },
    clients: [
      {
        ...c('darte', 'Darte', L('clothing', 'darte')),
        services: ['Photography'],
        visuals: [1, 2, 3, 4].map((n) => ({ src: `/images/industries/clothing/darte/darte-0${n}.webp`, alt: `Darte apparel photoshoot by Elite Vision Media, image ${n}`, shape: 'tall' as const, category: 'Photography' as const })),
        work: { Photography: { text: 'Model photoshoot for Darte apparel, in studio and on location.' } },
      },
      c('hugrey', 'Hugrey'),
      c('feather-kidz', 'Feather Kidz', L('clothing', 'feather-kidz')),
      c('the-soul-stitch', 'The SOUL Stitch', L('clothing', 'the-soul-stitch')),
      c('kavinaya', 'Kavinaya', L('jewellery-styling', 'kavinaya')),
      c('dench-union', 'Dench Union', '/images/logo/mono/denchunion.png'),
      c('eleganciya', 'Eleganciya', L('jewellery-styling', 'eleganciya')),
    ],
  },
  {
    slug: 'real-estate',
    name: 'Real Estate',
    intro: 'Developers and realtors who need buyers to picture the home before they visit the site.',
    clients: [
      c('thulir-realtors', 'Thulir Realtors – Seed of Success', L('real-estate', 'thulir-realtors')),
      c('yaazh-homes', 'Yaazh Homes', L('real-estate', 'yaazh-homes')),
    ],
  },
  {
    slug: 'corporate',
    name: 'Corporate',
    intro: 'Engineering and industrial companies that need clear, credible communication.',
    clients: [
      c('oswalds', 'Oswalds Engineering Co', L('corporate', 'oswalds')),
      c('admaak', 'Admaak', L('corporate', 'admaak')),
      c('roots', 'Roots'),
      c('fanuc', 'FANUC', L('corporate', 'fanuc')),
      c('bosch', 'Bosch'),
    ],
  },
  {
    slug: 'jewellery-styling',
    name: 'Jewellery & Styling',
    intro: 'Jewellers, makeover artists and fashion stylists whose work has to sparkle in every frame.',
    cover: { src: '/images/work/product/product-15.webp', alt: 'Jewellery shoot by Elite Vision Media' },
    clients: [
      { ...c('dara-fashions', 'Dara Fashions', L('jewellery-styling', 'dara-fashions')), visuals: [2, 3, 1, 4].map((n) => ({ src: `/images/industries/jewellery-styling/dara-fashions/dara-0${n}.webp`, alt: `Dara Fashions jewellery photoshoot by Elite Vision Media, image ${n}`, shape: 'tall' as const, category: 'Photography' as const })) },
      c('fabtyle', 'Fabtyle', L('jewellery-styling', 'fabtyle')),
      c('sri-sai-gem', 'Sri Sai GEM & Jewellers', L('jewellery-styling', 'sri-sai-gem')),
      c('charvii-jewellery', 'Charvii Jewellery', L('jewellery-styling', 'charvii-jewellery')),
    ],
  },
  {
    slug: 'hotels',
    name: 'Cafés & Restaurants',
    intro: 'Cafés, restaurants and food-service brands creating experiences guests come back for.',
    clients: [c('hifive-cafe', 'Hifive Cafe', L('hotels', 'hifive-cafe')),
      { ...c('happy-ending', 'Happy Ending', L('hotels', 'happy-ending')), visuals: [{ src: '/videos/reels/happy-ending.webp', video: '/videos/reels/happy-ending.mp4', alt: 'Happy Ending reel by Elite Vision Media', shape: 'reel', category: 'Video Production' }] },
      c('chai-n-gupshup', 'Chai N Gupshup', L('fmcg', 'chai-n-gupshup'))],
  },
];

export const directoryFor = (slug?: string) => industryDirectory.find((d) => d.slug === slug);
export const brandPath = (industry: string, brand: string) => `/industries/${industry}/${brand}`;

/* ------------------------------------------------------------------ */
/* Page copy supplied by EVM (draft wording, not verified project      */
/* histories). Work categories they suggested are NOT published as     */
/* services; add confirmed services to each client entry above.        */
/* ------------------------------------------------------------------ */
type Copy = { category: string; heading: string; intro: string; summary: string };
const industryCopy: Record<string, { heading: string; description: string; overview: string }> = {
  healthcare: { heading: 'Digital Experiences for Better Healthcare Connections.', description: 'We help healthcare brands communicate with clarity and build a stronger digital presence through thoughtful design, creative communication and digital solutions.', overview: 'Healthcare communication requires trust, clarity and accessibility. Our creative approach focuses on presenting healthcare brands professionally and making their services easier for audiences to discover and understand.' },
  fmcg: { heading: 'Making Everyday Brands Stand Out.', description: 'We help food, beverage and consumer brands create memorable brand experiences through visual storytelling, creative campaigns and digital communication.', overview: 'FMCG brands compete for attention every day. From product presentation to social media campaigns, our creative approach focuses on building brand recognition and communicating product value through engaging digital content.' },
  clothing: { heading: 'Fashion, Reimagined.', description: 'We bring fashion brands to life through creative production, visual storytelling, digital experiences and brand-focused marketing.', overview: 'Fashion is more than what people wear. It is identity, creativity and expression. We help clothing brands communicate their style through compelling visuals, creative campaigns and digital experiences.' },
  'real-estate': { heading: 'Turning Properties into Powerful Experiences.', description: 'We help real estate brands present properties, communicate their vision and connect with potential buyers through creative visuals and digital experiences.', overview: 'Real estate is about more than buildings. It is about spaces, possibilities and future investments. Our creative approach helps property brands showcase their projects through professional presentation and digital communication.' },
  corporate: { heading: 'Creative Digital Solutions for Modern Businesses.', description: 'We work with corporate and industrial brands to communicate their capabilities through professional websites, visual content and digital experiences.', overview: 'Corporate brands need clarity, consistency and credibility. We focus on professional digital presentation, creative communication and visual storytelling that helps businesses express what they do.' },
  'jewellery-styling': { heading: 'Crafted to Shine. Created to Stand Out.', description: 'We help jewellery and styling brands showcase their collections through premium photography, elegant visual storytelling and creative digital experiences.', overview: 'Jewellery and styling are driven by detail, design and visual appeal. Our creative approach focuses on highlighting craftsmanship, presenting collections and creating memorable brand experiences.' },
  hotels: { heading: 'Creating Memorable Hospitality Experiences.', description: 'We help hospitality brands showcase their spaces, experiences and offerings through professional photography, engaging videos and digital communication.', overview: 'Hospitality is built around experiences. Our creative approach helps hotels present their spaces, communicate their offerings and create a strong visual identity across digital platforms.' },
};
const brandCopy: Record<string, Copy> = {
  'shri-bharathi': { category: 'Healthcare', heading: 'Building a Digital Presence for Healthcare.', intro: 'A healthcare-focused portfolio presentation highlighting the importance of clear communication, professional presentation and accessible digital experiences.', summary: 'A digital experience concept focused on presenting healthcare services, communicating important information and creating a professional online presence for patients and visitors.' },
  'lg-deepam': { category: 'Healthcare', heading: 'Creative Communication for Healthcare Brands.', intro: 'A healthcare-focused brand presentation centred on professional communication and a consistent digital identity.', summary: 'A portfolio concept highlighting how creative design and digital communication can present healthcare-related information in a clear and engaging way.' },
  kongunam: { category: 'Food & FMCG', heading: 'Bringing Food Brands to Life.', intro: 'A food-brand portfolio presentation focused on product identity, visual communication and customer engagement.', summary: 'A creative project concept highlighting food products through engaging visuals, consistent brand presentation and digital content.' },
  'chai-n-gupshup': { category: 'Food & Beverage', heading: 'Brewing Connections Through Creative Content.', intro: 'A beverage-brand portfolio focused on visual storytelling, lifestyle communication and engaging digital experiences.', summary: 'A creative content concept showcasing beverage products, brand personality and customer-focused social media communication.' },
  'gokulam-park': { category: 'Hospitality & FMCG', heading: 'Creating a Stronger Hospitality Brand Presence.', intro: 'A hospitality-focused portfolio presentation highlighting professional brand communication and engaging visual experiences.', summary: 'A creative project concept focused on showcasing hospitality experiences, communicating offerings and presenting the brand through digital platforms.' },
  'eco-fresh': { category: 'FMCG & Consumer Products', heading: 'Fresh Ideas. Stronger Brand Experiences.', intro: 'A consumer-brand portfolio presentation focused on product visibility, creative identity and digital engagement.', summary: 'A creative communication concept centred on presenting products through professional visuals, brand messaging and digital content.' },
  'thendral-foods': { category: 'Food & FMCG', heading: 'Bringing Traditional Foods into the Digital World.', intro: 'Thendral Foods focuses on traditional food products, including jaggery, palm jaggery, palm candy and jaggery powder.', summary: 'An e-commerce-focused digital experience designed to present traditional food products through an organised online catalogue, product information and a convenient customer enquiry and ordering journey.' },
  conosh: { category: 'Food & Consumer Brand', heading: 'Building Engaging Food Brand Experiences.', intro: 'A food-brand portfolio presentation focused on creative communication, visual identity and digital audience engagement.', summary: 'A creative project concept highlighting brand presentation, product communication and digital content across relevant customer touchpoints.' },
  darte: { category: 'Fashion & Clothing', heading: 'Creating a Distinctive Fashion Brand Experience.', intro: 'A fashion portfolio presentation focused on visual identity, clothing presentation and creative brand communication.', summary: 'A creative concept highlighting fashion products through editorial-style visuals, engaging social content and a consistent brand presentation.' },
  hugrey: { category: 'Fashion & Clothing', heading: 'Fashion Content That Captures Attention.', intro: 'A clothing-brand portfolio focused on presenting fashion collections through engaging visual content and digital storytelling.', summary: 'A fashion content concept focused on showcasing clothing styles, product details and brand personality through creative visuals and digital communication.' },
  'feather-kidz': { category: 'Kids Fashion', heading: "Bringing Kids' Fashion to Life.", intro: 'A kids-fashion portfolio presentation focused on colourful product storytelling, engaging visuals and creative brand communication.', summary: "A visual content concept designed to showcase children's clothing through product presentation, lifestyle photography and engaging social media content." },
  'the-soul-stitch': { category: 'Fashion & Clothing', heading: 'Stitching Creativity into Fashion.', intro: 'A fashion-brand portfolio presentation focused on style, design identity and visual storytelling.', summary: 'A creative project concept showcasing clothing designs, fashion details and brand identity through professional visual content.' },
  'thulir-realtors': { category: 'Real Estate', heading: 'Building Visibility for Real Estate Opportunities.', intro: 'A real estate portfolio presentation centred on property communication, project presentation and digital brand identity.', summary: 'A creative concept focused on presenting real estate opportunities through property visuals, informative digital content and brand-focused communication.' },
  'yaazh-homes': { category: 'Real Estate & Homes', heading: 'Showcasing Spaces. Creating Connections.', intro: 'A real estate portfolio presentation focused on showcasing residential spaces through visual storytelling and digital experiences.', summary: 'A project presentation concept highlighting residential properties, architectural details and property information through engaging visuals.' },
  oswalds: { category: 'Engineering & Manufacturing', heading: 'Engineering Excellence. Digital Presentation.', intro: 'An engineering-focused portfolio presentation centred on communicating industrial capabilities, technical offerings and corporate identity.', summary: 'A corporate digital presentation concept focused on showcasing engineering services, company information and industrial capabilities through a structured online experience.' },
  fanuc: { category: 'Industrial Automation & Robotics', heading: 'Communicating Innovation Through Digital Experiences.', intro: 'An industrial technology portfolio presentation focused on automation, technology communication and professional visual presentation.', summary: 'A corporate communication concept highlighting industrial technology, automation-related information and visual storytelling for professional audiences.' },
  bosch: { category: 'Engineering & Technology', heading: 'Technology Meets Creative Communication.', intro: 'A technology-focused portfolio presentation centred on professional communication, innovation and visual storytelling.', summary: 'A corporate portfolio concept focused on communicating technology-related offerings through structured digital content and professional creative presentation.' },
  'dara-fashions': { category: 'Fashion Jewellery & Accessories', heading: 'Making Every Detail Stand Out.', intro: 'A fashion jewellery and accessories portfolio presentation focused on product presentation, styling and visual identity.', summary: 'A creative project concept showcasing fashion accessories and jewellery through detailed product photography, lifestyle visuals and brand-focused digital content.' },
  kavinaya: { category: 'Jewellery & Styling', heading: 'Elegance Through Creative Presentation.', intro: 'A jewellery and styling portfolio presentation focused on product details, visual identity and creative brand communication.', summary: 'A visual storytelling concept designed to highlight jewellery collections and styling through premium product visuals and engaging digital content.' },
  fabtyle: { category: 'Fashion & Styling', heading: 'Style That Speaks Through Visuals.', intro: 'A fashion and styling portfolio presentation focused on creative expression, product presentation and digital brand identity.', summary: 'A creative content concept showcasing fashion and styling through professional photography, campaign visuals and social media communication.' },
  eleganciya: { category: 'Jewellery & Styling', heading: 'Creating Elegant Brand Experiences.', intro: 'A jewellery and styling portfolio presentation focused on elegance, product presentation and visual storytelling.', summary: 'A creative project concept highlighting product details, styling and brand identity through polished visual content.' },
  'sri-sai-gem': { category: 'Jewellery & Retail', heading: 'Bringing the Beauty of Jewellery to the Screen.', intro: 'A jewellery-brand portfolio presentation focused on showcasing jewellery collections through detailed visuals and creative communication.', summary: 'A product-focused content concept designed to present jewellery collections, highlight product details and create a consistent digital brand presence.' },
  'hifive-cafe': { category: 'Café & Coffee', heading: 'Showcasing Hospitality Through Visual Storytelling.', intro: 'A hospitality portfolio presentation focused on showcasing spaces, services and guest experiences through professional digital communication.', summary: 'A creative project concept highlighting hospitality spaces, facilities and experiences through photography, video content and brand-focused digital presentation.' },
};
for (const d of industryDirectory) {
  Object.assign(d, industryCopy[d.slug]);
  for (const cl of d.clients) {
    const k = brandCopy[cl.slug];
    if (!k) continue;
    cl.category ??= k.category;
    cl.heading ??= k.heading;
    cl.intro ??= k.intro;
    cl.description ??= k.summary;
  }
}

/* ------------------------------------------------------------------ */
/* Client media supplied by EVM (Downloads/photo, Dec 2026), converted */
/* to WebP / 720p MP4. Each set is used only for its own brand.        */
/* ------------------------------------------------------------------ */
type MediaSet = { photos?: number; posters?: number[]; videos?: ('reel' | 'wide')[]; cover?: 'photo' | 'video' };
const clientMedia: Record<string, MediaSet> = {
  'healthcare/shri-bharathi': { photos: 4, videos: ['reel'] },
  'healthcare/lg-deepam': { photos: 4, videos: ['reel', 'reel'] },
  'fmcg/chai-n-gupshup': { photos: 5, videos: ['reel', 'reel'] },
  'fmcg/eco-fresh': { photos: 8, posters: [4, 7, 8], videos: ['reel', 'reel', 'reel', 'reel', 'reel'] },
  'clothing/hugrey': { photos: 2, videos: ['reel'] },
  'clothing/darte': { videos: ['reel', 'reel'] },
  'jewellery-styling/dara-fashions': { videos: ['reel', 'reel'] },
  'corporate/bosch': { photos: 1, videos: ['wide', 'wide', 'wide'] },
  'hotels/hifive-cafe': { photos: 4, videos: ['reel'] },
  // Added from Downloads/New folder (Dec 2026).
  'jewellery-styling/charvii-jewellery': { photos: 3, videos: ['reel'] },
  'fmcg/conosh': { photos: 1, videos: ['reel', 'reel'] },
  'clothing/dench-union': { videos: ['reel'] },
  'clothing/eleganciya': { videos: ['reel', 'reel', 'reel', 'wide'] },
  'corporate/fanuc': { videos: ['wide'] },
  'clothing/feather-kidz': { photos: 2, videos: ['reel', 'reel', 'reel'] },
  'fmcg/gokulam-park': { videos: ['reel', 'reel'] },
  'clothing/kavinaya': { photos: 11, videos: ['reel', 'reel', 'reel', 'reel', 'reel', 'reel'] },
  'corporate/oswalds': { photos: 2 },
  'corporate/roots': { photos: 2, videos: ['wide'] },
  'jewellery-styling/sri-sai-gem': { videos: ['reel', 'reel'] },
  'clothing/the-soul-stitch': { photos: 5, videos: ['reel', 'reel'] },
  'fmcg/thendral-foods': { photos: 4, posters: [1, 2, 3, 4] },
  'real-estate/thulir-realtors': { videos: ['reel'] },
  'real-estate/yaazh-homes': { videos: ['reel', 'reel', 'reel'] },
  'jewellery-styling/fabtyle': { videos: ['reel', 'wide'] },
  'corporate/admaak': { videos: ['reel', 'reel', 'reel', 'reel'] },
  'fmcg/kongunam': { photos: 2, videos: ['reel'] },
};
const pad = (n: number) => String(n).padStart(2, '0');
for (const [key, m] of Object.entries(clientMedia)) {
  const [ind, slug] = key.split('/');
  void ind;
  const cl = industryDirectory.flatMap((d) => d.clients).find((x) => x.slug === slug);
  if (!cl) continue;
  const photos: ProjectVisual[] = Array.from({ length: m.photos ?? 0 }, (_, i) => ({
    src: `/images/industries/${key}/photo-${pad(i + 1)}.webp`,
    alt: `${cl.name} ${m.posters?.includes(i + 1) ? 'creative design' : 'photography'} by Elite Vision Media, image ${i + 1}`,
    category: m.posters?.includes(i + 1) ? 'Campaign Designs' : 'Photography',
  }));
  const videos: ProjectVisual[] = (m.videos ?? []).map((shape, i) => ({
    src: `/videos/industries/${key}/video-${pad(i + 1)}.webp`,
    video: `/videos/industries/${key}/video-${pad(i + 1)}.mp4`,
    alt: `${cl.name} ${shape === 'reel' ? 'reel' : 'video'} ${i + 1} by Elite Vision Media`,
    shape,
    category: 'Video Production',
  }));
  cl.visuals = [...cl.visuals, ...photos, ...videos];
}
// Industry covers from real client work.
const ind = (s: string) => industryDirectory.find((d) => d.slug === s)!;
ind('hotels').cover ??= { src: '/images/industries/hotels/hifive-cafe/photo-01.webp', alt: 'Hifive Cafe photographed by Elite Vision Media' };
ind('corporate').cover ??= { src: '/images/industries/corporate/bosch/photo-01.webp', alt: 'Bosch signage photographed by Elite Vision Media', fit: 'contain' };
// Order as listed by EVM: Dara Fashions first in Jewellery & Styling.
{ const j = ind('jewellery-styling').clients; const k = j.findIndex((x) => x.slug === 'dara-fashions'); if (k > 0) j.unshift(...j.splice(k, 1)); }
