export type ProjectCollection = 'client' | 'original';
export type ProjectDiscipline = 'Marketing' | 'Technology' | 'Films' | 'AI & Experiment';
export type ProjectCategory =
  | 'Films'
  | 'Campaigns'
  | 'Product Shoots'
  | 'Branding'
  | 'Technology'
  | 'AI & Experiment';
export type ProjectMotif =
  | 'commerce'
  | 'campaign'
  | 'cinema'
  | 'podcast'
  | 'event'
  | 'ai-film'
  | 'monolith'
  | 'shader';

export interface ProjectCaseStudy {
  overview: string;
  challenge: string;
  creativeDirection: string;
  execution: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectCredit {
  role: string;
  name: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  collection: ProjectCollection;
  discipline: ProjectDiscipline;
  categories: ProjectCategory[];
  ownershipType: 'Client Commission' | 'Original Production';
  motif: ProjectMotif;
  subtitle: string;
  shortDescription: string;
  year: string;
  isPlaceholder: boolean;
  palette: [string, string, string];
  aspectLabel: string;
  caseStudy: ProjectCaseStudy;
  servicesDelivered: string[];
  coverImage?: string;
  coverSrcSet?: string;
  galleryImages?: ProjectGalleryItem[];
  videoPreviewUrl?: string;
  externalUrl?: string;
  credits?: ProjectCredit[];
  productionNotes: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-01',
    slug: 'immersive-commerce-platform',
    title: '[PLACEHOLDER] Spatial Commerce Flagship',
    collection: 'client',
    discipline: 'Technology',
    categories: ['Technology'],
    ownershipType: 'Client Commission',
    motif: 'commerce',
    subtitle: 'Web Application, UI/UX & Interactive 3D',
    shortDescription:
      'Custom e-commerce and WebGL product storytelling platform engineered by Aaryavart Technology & Web Development.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#121216', '#FF5500', '#2B2524'],
    aspectLabel: 'CLIENT · TECHNOLOGY',
    caseStudy: {
      overview:
        'Placeholder case study slot for an interactive digital flagship combining real-time product inspection with streamlined e-commerce checkout.',
      challenge:
        'Replace with the verified client problem statement once approved project assets are supplied.',
      creativeDirection:
        'Replace with the visual system, spatial layout philosophy, and motion language.',
      execution:
        'Replace with technical architecture, frontend stack, and business automation details.',
    },
    servicesDelivered: [
      'Custom Web Application',
      'UI/UX Architecture',
      'E-commerce Checkout',
      'Business Automation',
    ],
    productionNotes:
      'Replace this placeholder with verified client project imagery, video reel, and approved project scope.',
  },
  {
    id: 'proj-02',
    slug: 'kinetic-brand-launch-campaign',
    title: '[PLACEHOLDER] Kinetic Brand Launch',
    collection: 'client',
    discipline: 'Marketing',
    categories: ['Campaigns', 'Branding'],
    ownershipType: 'Client Commission',
    motif: 'campaign',
    subtitle: 'Branding, Creative Campaign & Performance',
    shortDescription:
      'Integrated brand identity, launch film, and multi-channel performance marketing campaign.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#1D1715', '#FF6A1A', '#D9C5B8'],
    aspectLabel: 'CLIENT · MARKETING',
    caseStudy: {
      overview:
        'Placeholder case study slot for a full-funnel brand positioning and digital launch campaign.',
      challenge:
        'Replace with verified market positioning goals and audience challenges.',
      creativeDirection:
        'Replace with campaign visual language, typography direction, and storytelling tone.',
      execution:
        'Replace with multi-channel rollout across social, digital advertising, and content strategy.',
    },
    servicesDelivered: [
      'Brand Identity',
      'Creative Campaign',
      'Content Strategy',
      'Performance Advertising',
    ],
    productionNotes:
      'Replace with approved brand guidelines, campaign stills, and verified deliverables.',
  },
  {
    id: 'proj-03',
    slug: 'commercial-cinema-showcase',
    title: '[PLACEHOLDER] Commercial & Brand Film',
    collection: 'client',
    discipline: 'Films',
    categories: ['Films', 'Campaigns'],
    ownershipType: 'Client Commission',
    motif: 'cinema',
    subtitle: 'Commercial Filmmaking & Cinematography',
    shortDescription:
      'Anamorphic commercial filmmaking, studio lighting direction, and color-graded advertisement production.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#0E1014', '#D9480F', '#6B625C'],
    aspectLabel: 'CLIENT · FILMS',
    caseStudy: {
      overview:
        'Placeholder case study slot for a commercial advertisement film produced by Aaryavart Films & Creative Production.',
      challenge:
        'Replace with the creative brief and production constraints.',
      creativeDirection:
        'Replace with cinematography references, lighting design, and pacing notes.',
      execution:
        'Replace with production workflow, camera package, sound design, and color grade.',
    },
    servicesDelivered: [
      'Commercial Direction',
      'Cinematography',
      'Sound Design',
      'Color Grading',
    ],
    productionNotes:
      'Replace with final 4K film embed/thumbnail and production credits.',
  },
  {
    id: 'proj-04',
    slug: 'corporate-documentary-series',
    title: '[PLACEHOLDER] Founder & Podcast Studio',
    collection: 'client',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Client Commission',
    motif: 'podcast',
    subtitle: 'Corporate Film & Multi-Cam Podcast',
    shortDescription:
      'Multi-camera podcast production, executive storytelling, and corporate documentary filmmaking.',
    year: '2025',
    isPlaceholder: true,
    palette: ['#16161B', '#FF5500', '#A3988E'],
    aspectLabel: 'CLIENT · FILMS',
    caseStudy: {
      overview:
        'Placeholder case study slot for studio podcast production and long-form corporate storytelling.',
      challenge:
        'Replace with client communication goals and multi-format distribution needs.',
      creativeDirection:
        'Replace with set design, acoustic treatment, and multi-angle framing approach.',
      execution:
        'Replace with recording pipeline, audio mastering, and social cutdown delivery.',
    },
    servicesDelivered: [
      'Multi-Cam Podcast',
      'Corporate Film',
      'Audio Mastering',
      'Social Cutdowns',
    ],
    productionNotes:
      'Replace with studio session stills and episode reel.',
  },
  {
    id: 'proj-05',
    slug: 'event-wedding-cinema-archive',
    title: '[PLACEHOLDER] Signature Event Cinema',
    collection: 'client',
    discipline: 'Films',
    categories: ['Films', 'Product Shoots'],
    ownershipType: 'Client Commission',
    motif: 'event',
    subtitle: 'Event Film & Editorial Photography',
    shortDescription:
      'Bespoke wedding and live event cinematography paired with editorial still photography.',
    year: '2025',
    isPlaceholder: true,
    palette: ['#1D1816', '#E85D04', '#DDD0C4'],
    aspectLabel: 'CLIENT · PRODUCTION',
    caseStudy: {
      overview:
        'Placeholder case study slot for documentary-style event cinematography and editorial photography.',
      challenge:
        'Replace with event coverage scope and fast-turnaround delivery requirements.',
      creativeDirection:
        'Replace with candid visual approach, natural light grading, and musical pacing.',
      execution:
        'Replace with multi-crew production notes and final film/photo deliverables.',
    },
    servicesDelivered: [
      'Event Cinematography',
      'Editorial Photography',
      'Same-Day Edit',
    ],
    productionNotes:
      'Replace with curated event stills and highlight film.',
  },
  {
    id: 'proj-06',
    slug: 'nocturne-in-ochre-ai-film',
    title: '[PLACEHOLDER] Nocturne in Ochre',
    collection: 'original',
    discipline: 'AI & Experiment',
    categories: ['AI & Experiment', 'Films'],
    ownershipType: 'Original Production',
    motif: 'ai-film',
    subtitle: 'Original AI Filmmaking Experiment',
    shortDescription:
      'Independent Aaryavart Ventures short film experiment combining generative AI cinema pipelines, custom LUTs, and spatial sound design.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#0B0A0D', '#FF5500', '#4A2B1D'],
    aspectLabel: 'ORIGINAL · AI FILM',
    caseStudy: {
      overview:
        'An original Aaryavart Ventures R&D production exploring the intersection of generative visual synthesis and classical film grammar.',
      challenge:
        'Maintaining frame-to-frame visual continuity, tactile film grain, and emotional pacing across synthetic shots.',
      creativeDirection:
        'Monolithic architecture, warm ochre tungsten highlights, and slow, deliberate camera choreography.',
      execution:
        'Hybrid pipeline combining generative storyboarding, custom color LUTs, and an original ambient score.',
    },
    servicesDelivered: [
      'AI Filmmaking',
      'Generative Storyboarding',
      'Original Score',
      'Direction',
    ],
    productionNotes:
      'Original Aaryavart production slot — replace with live film frame sequence or video.',
  },
  {
    id: 'proj-07',
    slug: 'monolith-echoes-short',
    title: '[PLACEHOLDER] Monolith Echoes',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'monolith',
    subtitle: 'Independent Short Film & Soundscape',
    shortDescription:
      'Original Aaryavart Ventures visual poem exploring architecture, shadow, and human scale through minimalist cinematography.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#121318', '#FF6B2B', '#544C46'],
    aspectLabel: 'ORIGINAL · CINEMA',
    caseStudy: {
      overview:
        'An independent short film conceived and produced internally by Aaryavart Films & Creative Production.',
      challenge:
        'Conveying narrative tension using only architectural light, shadow, and spatial sound design.',
      creativeDirection:
        'High-contrast obsidian shadows balanced against warm sandstone geometry and minimal dialogue.',
      execution:
        'Shot with prime cinema lenses and finished with a 35mm-inspired photochemical film emulation.',
    },
    servicesDelivered: ['Original Concept', '35mm-Inspired Look', 'Soundscape'],
    productionNotes:
      'Original Aaryavart production slot — replace with teaser video and director notes.',
  },
  {
    id: 'proj-08',
    slug: 'shader-atelier-01',
    title: '[PLACEHOLDER] Shader Atelier 01',
    collection: 'original',
    discipline: 'AI & Experiment',
    categories: ['AI & Experiment', 'Technology'],
    ownershipType: 'Original Production',
    motif: 'shader',
    subtitle: 'Interactive WebGL & Motion Study',
    shortDescription:
      'In-house R&D study investigating real-time GLSL fluid displacement, optical refraction, and reactive audio-visual choreography.',
    year: '2026',
    isPlaceholder: true,
    palette: ['#0D0D11', '#FF5500', '#C7BEB4'],
    aspectLabel: 'ORIGINAL · R&D',
    caseStudy: {
      overview:
        'Internal creative technology experiment pushing real-time browser graphics and Web Audio reactivity.',
      challenge:
        'Achieving smooth 60fps shader displacement across desktop and mobile GPUs without thermal throttling.',
      creativeDirection:
        'Liquid obsidian surfaces, subtle chromatic dispersion, and tactile pointer-driven ripples.',
      execution:
        'Custom GLSL fragment shaders integrated with Three.js and Web Audio AnalyserNode telemetry.',
    },
    servicesDelivered: ['GLSL Shaders', 'Three.js R&D', 'Interactive Audio'],
    productionNotes:
      'Internal creative technology lab study — replace with interactive embed or capture.',
  },
];
