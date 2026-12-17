export interface PodcastShowcaseData {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  defaultService: string;
  videoUrl?: string;
  posterImageUrl?: string;
  posterAlt?: string;
  logoUrl?: string;
}

export const PODCAST_SHOWCASE: PodcastShowcaseData = {
  eyebrow: 'FEATURED PODCAST · STUDIO ORIGINAL',
  title: 'POS – Piece of Stories',
  description:
    'Our own podcast, recorded in our studio. For startup entrepreneurs to promote their business, and for established business owners to share their struggles and USP to inspire the next founder.',
  ctaLabel: 'Book a podcast session',
  defaultService: 'Photography & Video Production',
  videoUrl: undefined,
  posterImageUrl: '/assets/podcast/podcast-session.jpg',
  posterAlt: 'POS – Piece of Stories studio podcast recording session',
  logoUrl: '/assets/podcast/podcast-pos-logo.png',
};
