export interface CollaborationItem {
  id: string;
  name: string;
  logoSrc: string;
  alt: string;
}

/**
 * Deferred: remains empty until authentic client logos and written display
 * permissions are supplied. Do not populate with fabricated logos.
 */
export const COLLABORATIONS: CollaborationItem[] = [];
