export const COLORS = {
  obsidian: '#0B0B0D',
  charcoal: '#16161A',
  graphite: '#222226',
  warmStone: '#F2EFEA',
  blushSand: '#EADCD5',
  alabaster: '#F7F5F2',
  electricOrange: '#FF5500',
  electricOrangeGlow: 'rgba(255, 85, 0, 0.28)',
  inkDark: '#141416',
  inkMuted: '#5C5B60',
  inkLight: '#F4F1EC',
  inkLightMuted: 'rgba(244, 241, 236, 0.64)',
  hairlineDark: 'rgba(20, 20, 22, 0.14)',
  hairlineLight: 'rgba(244, 241, 236, 0.16)',
} as const;

export const FONTS = {
  sans: '"Space Grotesk", "Inter", system-ui, -apple-system, sans-serif',
  body: '"Inter", system-ui, -apple-system, sans-serif',
  serif: '"Cormorant Garamond", Georgia, serif',
} as const;

export type RouteId = 'index' | 'divisions' | 'projects' | 'contact';
