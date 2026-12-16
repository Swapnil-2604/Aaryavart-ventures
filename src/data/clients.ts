export interface ClientLogoItem {
  id: string;
  name: string;
  logoSrc?: string;
  alt: string;
  isPlaceholder: boolean;
}

/**
 * Placeholder structure for approved client logos.
 * Items with `isPlaceholder: true` or missing `logoSrc` are NOT rendered publicly.
 * Replace with verified client names, transparent logo files, and `isPlaceholder: false`.
 */
export const CLIENT_LOGOS: ClientLogoItem[] = [
  {
    id: 'client-slot-01',
    name: '[PLACEHOLDER] Client Logo 01',
    logoSrc: undefined,
    alt: 'Approved client logo slot 01',
    isPlaceholder: true,
  },
  {
    id: 'client-slot-02',
    name: '[PLACEHOLDER] Client Logo 02',
    logoSrc: undefined,
    alt: 'Approved client logo slot 02',
    isPlaceholder: true,
  },
  {
    id: 'client-slot-03',
    name: '[PLACEHOLDER] Client Logo 03',
    logoSrc: undefined,
    alt: 'Approved client logo slot 03',
    isPlaceholder: true,
  },
  {
    id: 'client-slot-04',
    name: '[PLACEHOLDER] Client Logo 04',
    logoSrc: undefined,
    alt: 'Approved client logo slot 04',
    isPlaceholder: true,
  },
];

