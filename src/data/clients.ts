export interface ClientLogoItem {
  id: string;
  name: string;
  logoSrc: string;
  alt: string;
  aspect: 'wide' | 'square' | 'portrait';
}

/**
 * Genuine client brand marks sourced exclusively from the supplied Google Drive folder.
 * Empty folders (e.g., Mahadik sir) are intentionally omitted.
 */
export const CLIENT_LOGOS: ClientLogoItem[] = [
  {
    id: 'client-empower-sonali',
    name: 'Empower With Sonali',
    logoSrc: '/assets/clients/client-empower-sonali.png',
    alt: 'Empower With Sonali logo',
    aspect: 'wide',
  },
  {
    id: 'client-stylesplash',
    name: 'Stylesplash',
    logoSrc: '/assets/clients/client-stylesplash.png',
    alt: 'Stylesplash logo',
    aspect: 'square',
  },
  {
    id: 'client-desai-dental',
    name: 'Desai Dental Clinic',
    logoSrc: '/assets/clients/client-desai-dental.png',
    alt: 'Desai Dental Clinic logo',
    aspect: 'square',
  },
  {
    id: 'client-fortune-astrology',
    name: 'Fortune Astrology',
    logoSrc: '/assets/clients/client-fortune-astrology.png',
    alt: 'Fortune Astrology logo',
    aspect: 'square',
  },
  {
    id: 'client-gaurav-calligraphic',
    name: 'Gaurav',
    logoSrc: '/assets/clients/client-gaurav-calligraphic.png',
    alt: 'Gaurav calligraphic pen and microphone logo',
    aspect: 'portrait',
  },
];
