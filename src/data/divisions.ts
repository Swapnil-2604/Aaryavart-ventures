export interface DivisionItem {
  id: 'digital-marketing' | 'technology-web' | 'films-production';
  index: string;
  title: string;
  editorialTitle: string;
  subtitle: string;
  audience: string;
  description: string;
  capabilities: string[];
  accentHue: string;
  filterKey: 'Marketing' | 'Technology' | 'Films';
  defaultContactService: string;
}

export const DIVISIONS: DivisionItem[] = [
  {
    id: 'digital-marketing',
    index: '01',
    title: 'Digital Marketing',
    editorialTitle: 'Narrative & Growth',
    subtitle: 'BRANDING · CAMPAIGNS · PERFORMANCE',
    audience: 'FOR BUSINESSES & GROWING BRANDS',
    description:
      'Strategic brand positioning, creative campaigns, and performance systems built to make ambitious businesses unmistakable across every digital touchpoint.',
    capabilities: [
      'Social Media Management',
      'Digital Marketing',
      'Branding',
      'Creative Campaigns',
      'Advertising',
      'Content Strategy',
      'Performance Marketing',
    ],
    accentHue: '#FF5500',
    filterKey: 'Marketing',
    defaultContactService: 'Digital Marketing',
  },
  {
    id: 'technology-web',
    index: '02',
    title: 'Technology & Web Development',
    editorialTitle: 'Interactive Engineering',
    subtitle: 'WEBGL · APPLICATIONS · AUTOMATION',
    audience: 'FOR BUSINESSES & DIGITAL VENTURES',
    description:
      'Custom web platforms, e-commerce architectures, and automated digital systems engineered for tactile speed, visual precision, and measurable utility.',
    capabilities: [
      'Website Development',
      'E-commerce Development',
      'UI/UX Design',
      'Web Applications',
      'Custom Digital Solutions',
      'Business Automation',
      'AI-Assisted Workflows',
    ],
    accentHue: '#FF7A33',
    filterKey: 'Technology',
    defaultContactService: 'Website & Web Development',
  },
  {
    id: 'films-production',
    index: '03',
    title: 'Films & Creative Production',
    editorialTitle: 'Cinema & Direction',
    subtitle: 'FILMS · EVENTS · AI · WEBINARS · PODCASTS',
    audience: 'FOR BUSINESSES & INDIVIDUAL CLIENTS',
    description:
      'End-to-end visual storytelling from commercial and corporate films to events, product & campaign shoots, webinar production, AI filmmaking, and multi-cam podcasts.',
    capabilities: [
      'Commercial Filmmaking',
      'Corporate Films',
      'Advertisement Films',
      'Cinematography',
      'Wedding & Event Films',
      'Product & Portfolio Shoots',
      'AI Filmmaking',
      'Webinar & Live Production',
      'Podcast & Video Production',
    ],
    accentHue: '#E84D00',
    filterKey: 'Films',
    defaultContactService: 'Commercial & Corporate Films',
  },
];
