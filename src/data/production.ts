export interface ProductionVerticalItem {
  id: string;
  index: string;
  vertical: 'Films' | 'Events' | 'Social Media' | 'AI' | 'Webinars' | 'Podcasts';
  title: string;
  scope: string;
  summary: string;
  imageUrl?: string;
  imageAlt?: string;
}

export const PRODUCTION_VERTICALS: ProductionVerticalItem[] = [
  {
    id: 'prod-films',
    index: '01',
    vertical: 'Films',
    title: 'Commercial, Brand & Product Shoots',
    scope: 'FILMS & CAMPAIGN PRODUCTION',
    summary:
      'Narrative commercials, corporate films, and controlled product & campaign shoots crafted from concept treatment to final colour and sound.',
  },
  {
    id: 'prod-events',
    index: '02',
    vertical: 'Events',
    title: 'Event Cinema & Live Coverage',
    scope: 'EVENTS & DOCUMENTATION',
    summary:
      'Multi-angle event filmmaking, brand activations, and editorial photography designed to capture atmosphere without interrupting the room.',
  },
  {
    id: 'prod-social',
    index: '03',
    vertical: 'Social Media',
    title: 'Social-First Reels & Visual Systems',
    scope: 'SOCIAL MEDIA CONTENT',
    summary:
      'Short-form vertical storytelling, campaign cutdowns, and recurring visual formats tailored for contemporary social platforms.',
  },
  {
    id: 'prod-ai',
    index: '04',
    vertical: 'AI',
    title: 'AI Filmmaking & Concept Prototyping',
    scope: 'AI VISUAL PRODUCTION',
    summary:
      'Experimental AI-assisted look development, mood films, and hybrid visual sequences integrated with traditional post-production.',
  },
  {
    id: 'prod-webinars',
    index: '05',
    vertical: 'Webinars',
    title: 'Webinars & Executive Broadcasts',
    scope: 'WEBINARS & LIVE FORMATS',
    summary:
      'Structured multi-speaker webinar production, keynote recording, and clean post-event edit packages for business audiences.',
  },
  {
    id: 'prod-podcasts',
    index: '06',
    vertical: 'Podcasts',
    title: 'Multi-Cam Podcasts & Founder Series',
    scope: 'PODCASTS & VIDEO SERIES',
    summary:
      'End-to-end video podcast production, dialogue framing, and modular clip distribution for founders, creators, and brands.',
  },
];

/**
 * Feature flag: keeps the Production Capabilities section hidden from public
 * builds until authentic production photographs are supplied, or when
 * explicitly enabled for local/preview QA via VITE_ENABLE_PRODUCTION_PREVIEW=true.
 */
export const PRODUCTION_SECTION_ENABLED =
  import.meta.env.VITE_ENABLE_PRODUCTION_PREVIEW === 'true' ||
  PRODUCTION_VERTICALS.some((item) => Boolean(item.imageUrl));
