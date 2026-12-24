export interface PodcastShowcaseData {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  defaultService: string;
  outroVideoUrl: string;
  outroLabel: string;
  posterImageUrl: string;
  posterAlt: string;
  logoUrl: string;
}

export const PODCAST_SHOWCASE: PodcastShowcaseData = {
  eyebrow: 'FEATURED PODCAST · STUDIO ORIGINAL',
  title: 'POS – Piece of Stories',
  description:
    'Our own podcast, recorded in our studio. For startup entrepreneurs to promote their business, and for established business owners to share their struggles and USP to inspire the next founder.',
  ctaLabel: 'Book a podcast session',
  defaultService: 'Photography & Video Production',
  outroVideoUrl: '/assets/podcast/studio-outro.mp4',
  outroLabel: 'STUDIO BRANDED OUTRO · POS',
  posterImageUrl: '/assets/podcast/pos-backdrop.jpg',
  posterAlt: 'POS – Piece of Stories Podcast official keyframe',
  logoUrl: '/assets/podcast/podcast-pos-logo.png',
};
