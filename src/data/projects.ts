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
  coverFit?: 'cover' | 'contain';
  galleryImages?: ProjectGalleryItem[];
  videoPreviewUrl?: string;
  videoAspect?: '9/16' | '16/9';
  videoDuration?: string;
  externalUrl?: string;
  credits?: ProjectCredit[];
  productionNotes: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'film-muskan',
    slug: 'muskan-the-smile',
    title: 'मुस्कान — Muskan',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'cinema',
    subtitle: 'The Smile · Released Original Film',
    shortDescription:
      'Original narrative film released under the Aaryavart Ventures banner.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#181210', '#FF5500', '#33221A'],
    aspectLabel: 'ORIGINAL · FILM',
    coverImage: '/assets/work/film-muskan.jpg',
    coverFit: 'contain',
    caseStudy: {
      overview: 'Original short film released under the Aaryavart Ventures production banner.',
      challenge: 'Story-driven narrative cinema produced end-to-end with an in-house crew.',
      creativeDirection: 'Naturalistic framing and warm archival poster treatment.',
      execution: 'Written, shot, edited, and finished by the Aaryavart Ventures film team.',
    },
    servicesDelivered: ['Direction', 'Cinematography', 'Editing & Finishing'],
    credits: [
      { role: 'Director', name: 'Akshay Kadam' },
      { role: 'Camera', name: 'Prashant Kamble' },
      { role: 'Camera Assistant', name: 'Umesh Jadhav' },
    ],
    productionNotes: 'Released film from Aaryavart Ventures.',
  },
  {
    id: 'film-rarest',
    slug: 'rarest-of-rare',
    title: 'Rarest of Rare',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'ai-film',
    subtitle: 'Released Original Film',
    shortDescription:
      'Original film production released under the Aaryavart Ventures banner.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#141215', '#FF5500', '#2E1E1B'],
    aspectLabel: 'ORIGINAL · FILM',
    coverImage: '/assets/work/film-rarest.jpg',
    coverFit: 'contain',
    caseStudy: {
      overview: 'Original film release produced under the Aaryavart Ventures banner.',
      challenge: 'Atmospheric genre storytelling crafted for festival and digital release.',
      creativeDirection: 'High-contrast lighting and dramatic poster composition.',
      execution: 'In-house production, post-production, and sound finishing.',
    },
    servicesDelivered: ['Film Production', 'Cinematography', 'Post Production'],
    productionNotes: 'Released film from Aaryavart Ventures.',
  },
  {
    id: 'film-video-creation',
    slug: 'video-creation',
    title: 'Video Creation',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'monolith',
    subtitle: 'Written and directed by Umesh Jadhao · Released',
    shortDescription:
      'Released film written and directed by Umesh Jadhao under the Aaryavart Ventures banner.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#121216', '#FF6A1A', '#26201E'],
    aspectLabel: 'ORIGINAL · FILM',
    caseStudy: {
      overview: 'Original banner release written and directed by Umesh Jadhao.',
      challenge: 'Independent production showcasing in-house direction and finishing.',
      creativeDirection: 'Editorial visual storytelling with grounded dramatic pacing.',
      execution: 'Full pre-production, shoot, edit, and sound mix.',
    },
    servicesDelivered: ['Writing & Direction', 'Production', 'Post Production'],
    credits: [{ role: 'Written & Directed by', name: 'Umesh Jadhao' }],
    productionNotes: 'Released film from Aaryavart Ventures.',
  },
  {
    id: 'film-butter-box',
    slug: 'butter-box',
    title: 'Butter Box',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'cinema',
    subtitle: 'Aaryavart Film Studio · Released',
    shortDescription:
      'Released film produced by Aaryavart Film Studio.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#151417', '#FF5500', '#292220'],
    aspectLabel: 'ORIGINAL · FILM',
    coverImage: '/assets/work/film-triyam.jpg',
    coverFit: 'contain',
    caseStudy: {
      overview: 'Released studio film produced under Aaryavart Film Studio.',
      challenge: 'Concept-to-screen studio narrative production.',
      creativeDirection: 'Focused character framing and studio post-production.',
      execution: 'Produced in-house by Aaryavart Film Studio.',
    },
    servicesDelivered: ['Film Production', 'Direction', 'Editing & Sound'],
    credits: [{ role: 'Studio', name: 'Aaryavart Film Studio' }],
    productionNotes: 'Film poster/still awaiting upload.',
  },
  {
    id: 'work-model-portfolio',
    slug: 'model-fashion-portfolio',
    title: 'Model & Fashion Portfolio',
    collection: 'client',
    discipline: 'Films',
    categories: ['Product Shoots', 'Campaigns'],
    ownershipType: 'Client Commission',
    motif: 'event',
    subtitle: 'Bridal, Traditional, Kundan & Editorial Portraits',
    shortDescription:
      'Studio and on-location model portfolio, bridal, and traditional fashion photography.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#1B1615', '#FF6A1A', '#3A2E2A'],
    aspectLabel: 'SHOOT · PORTFOLIO',
    coverImage: '/assets/work/model-bridal.jpg',
    galleryImages: [
      { src: '/assets/work/model-gold.jpg', alt: 'Gold jewellery and bridal model portrait' },
      { src: '/assets/work/model-kundan.jpg', alt: 'Kundan jewellery fashion portfolio frame' },
      { src: '/assets/work/model-lehenga.jpg', alt: 'Bridal lehenga editorial portrait' },
      { src: '/assets/work/model-saree.jpg', alt: 'Traditional saree studio portrait' },
      { src: '/assets/work/model-traditional.jpg', alt: 'Traditional attire portfolio shoot' },
    ],
    caseStudy: {
      overview: 'Studio-lit bridal, traditional, and fashion portfolio photography.',
      challenge: 'Highlight fabric texture, jewellery detail, and natural skin tones.',
      creativeDirection: 'Controlled studio key lighting with warm editorial colour grading.',
      execution: 'Multi-look studio photography and retouching.',
    },
    servicesDelivered: ['Model Portfolio', 'Fashion Portfolio', 'Studio Lighting & Retouching'],
    productionNotes: 'Genuine photography from Aaryavart Ventures studio.',
  },
  {
    id: 'work-product-shoot',
    slug: 'product-packaging-shoot',
    title: 'Product & Packaging Shoot',
    collection: 'client',
    discipline: 'Marketing',
    categories: ['Product Shoots', 'Campaigns', 'Branding'],
    ownershipType: 'Client Commission',
    motif: 'commerce',
    subtitle: 'Skincare, Oils, Packaging & E-Commerce Visuals',
    shortDescription:
      'Controlled studio product photography and packaging visuals for brand campaigns and e-commerce.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#121216', '#FF5500', '#2B2524'],
    aspectLabel: 'PRODUCT SHOOT · CAMPAIGN',
    coverImage: '/assets/work/product-viowilt.jpg',
    galleryImages: [
      { src: '/assets/work/product-oils.jpg', alt: 'Botanical oils product photography' },
      { src: '/assets/work/product-lipbalm.jpg', alt: 'Cosmetic lip balm packaging shoot' },
    ],
    caseStudy: {
      overview: 'Commercial product and packaging shoots built for digital campaigns.',
      challenge: 'Deliver crisp reflections, label legibility, and consistent studio sets.',
      creativeDirection: 'Clean tabletop styling with sculpted specular highlights.',
      execution: 'In-house tabletop photography and colour finishing.',
    },
    servicesDelivered: ['Product Shoot', 'Packaging Shoot', 'Brand Campaign Assets'],
    productionNotes: 'Genuine product photography from Aaryavart Ventures studio.',
  },
  {
    id: 'work-beauty-campaign',
    slug: 'beauty-campaign',
    title: 'Beauty Campaign',
    collection: 'client',
    discipline: 'Marketing',
    categories: ['Campaigns', 'Branding'],
    ownershipType: 'Client Commission',
    motif: 'campaign',
    subtitle: 'Cosmetic & Editorial Beauty Visuals',
    shortDescription:
      'Close-up beauty campaign photography crafted for cosmetic brand launches and social ads.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#221818', '#FF5500', '#3F2D2B'],
    aspectLabel: 'CAMPAIGN · BEAUTY',
    coverImage: '/assets/work/model-lipstick.jpg',
    caseStudy: {
      overview: 'Editorial beauty campaign shoot focused on colour accuracy and expression.',
      challenge: 'Maintain true-to-life cosmetic pigment under studio strobes.',
      creativeDirection: 'Soft-diffused beauty lighting with minimal background distraction.',
      execution: 'Studio photography and colour-calibrated finishing.',
    },
    servicesDelivered: ['Beauty Campaign', 'Model Shoot', 'Social Media Ad Visuals'],
    productionNotes: 'Genuine beauty campaign photography from Aaryavart Ventures.',
  },
  {
    id: 'work-jewellery-shoot',
    slug: 'jewellery-shoot',
    title: 'Jewellery Shoot',
    collection: 'client',
    discipline: 'Films',
    categories: ['Product Shoots', 'Campaigns'],
    ownershipType: 'Client Commission',
    motif: 'shader',
    subtitle: 'Fine Jewellery, Necklaces & Earrings',
    shortDescription:
      'Macro studio jewellery photography capturing metallic detail, stones, and craftsmanship.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#181619', '#FF7A33', '#2F2825'],
    aspectLabel: 'PRODUCT · JEWELLERY',
    coverImage: '/assets/work/product-necklace.jpg',
    galleryImages: [
      { src: '/assets/work/product-earrings.jpg', alt: 'Studio macro shoot of earrings' },
    ],
    caseStudy: {
      overview: 'High-detail jewellery photography for catalogue and campaign use.',
      challenge: 'Control glare on polished metals and gemstones.',
      creativeDirection: 'Precision macro framing with diffused reflections.',
      execution: 'In-house macro tabletop photography and retouching.',
    },
    servicesDelivered: ['Jewellery Shoot', 'Product Photography', 'Retouching'],
    productionNotes: 'Genuine jewellery photography from Aaryavart Ventures.',
  },
  {
    id: 'work-chroma-studio',
    slug: 'chroma-green-screen-studio',
    title: 'Chroma & Green Screen Studio',
    collection: 'client',
    discipline: 'Technology',
    categories: ['Films', 'Technology'],
    ownershipType: 'Client Commission',
    motif: 'monolith',
    subtitle: 'In-House Lit Chroma Floor & Virtual Sets',
    shortDescription:
      'Pre-lit green-screen floor in Pimple Saudagar, Pune for commercials, interviews, and VFX.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#121417', '#FF5500', '#232824'],
    aspectLabel: 'STUDIO · CHROMA',
    coverImage: '/assets/studio/studio-croma.jpg',
    caseStudy: {
      overview: 'In-house lit croma floor supporting interviews, commercials, and virtual sets.',
      challenge: 'Provide even green-screen illumination for clean keying and fast turnaround.',
      creativeDirection: 'Controlled studio lighting with multi-camera framing.',
      execution: 'Shot and keyed in-house at Aaryavart Ventures, Pune.',
    },
    servicesDelivered: ['Croma Floor', 'Lighting & Camera', 'VFX & Compositing'],
    productionNotes: 'Genuine studio photograph from Aaryavart Ventures, Pune.',
  },
  {
    id: 'work-pos-podcast',
    slug: 'pos-piece-of-stories',
    title: 'POS – Piece of Stories',
    collection: 'original',
    discipline: 'Films',
    categories: ['Films'],
    ownershipType: 'Original Production',
    motif: 'podcast',
    subtitle: 'In-House Studio Podcast & Founder Series',
    shortDescription:
      'Our own podcast, recorded in our studio. For startup entrepreneurs to promote their business and share their struggles and USP.',
    year: '2025',
    isPlaceholder: false,
    palette: ['#141418', '#FF5500', '#2E231D'],
    aspectLabel: 'ORIGINAL · PODCAST',
    coverImage: '/assets/podcast/podcast-session.jpg',
    galleryImages: [
      { src: '/assets/studio/studio-podcast.jpg', alt: 'Multi-camera podcast floor at Aaryavart Ventures' },
    ],
    caseStudy: {
      overview: 'Original studio podcast recorded in-house at Aaryavart Ventures, Pune.',
      challenge: 'Create a repeatable multi-camera dialogue setup for founders and business owners.',
      creativeDirection: 'Warm conversational lighting with crisp multi-angle framing.',
      execution: 'Recorded, edited, and clipped in-house.',
    },
    servicesDelivered: ['Podcast Setup – POS', 'Multi-Camera Recording', 'Episode Post-Production'],
    productionNotes: 'Genuine podcast session photography from Aaryavart Ventures studio.',
  },
  {
    id: 'client-cerebral-shadows',
    slug: 'the-cerebral-shadows-outro',
    title: 'The Cerebral Shadows',
    collection: 'client',
    discipline: 'Films',
    categories: ['Films', 'Branding'],
    ownershipType: 'Client Commission',
    motif: 'cinema',
    subtitle: '9:16 Logo Reveal & Branded Outro',
    shortDescription:
      'Metallic pen-and-microphone emblem animation and vertical 9:16 branded outro for The Cerebral Shadows — "Understand the Mind. Transform Your Life."',
    year: '2025',
    isPlaceholder: false,
    palette: ['#111214', '#C8C5BE', '#232428'],
    aspectLabel: 'CLIENT · 9:16 REEL',
    coverImage: '/assets/work/videos/cerebral-shadows-poster.webp',
    coverFit: 'contain',
    videoPreviewUrl: '/assets/work/videos/cerebral-shadows-outro.mp4',
    videoAspect: '9/16',
    videoDuration: '0:08',
    caseStudy: {
      overview:
        'Vertical 9:16 logo reveal and closing card produced for The Cerebral Shadows.',
      challenge:
        'Create a tactile metallic emblem animation that transitions smoothly from macro detail to the full mark.',
      creativeDirection:
        'Dark textured obsidian backdrop with silver-chrome fountain pen nib and vintage microphone reveals.',
      execution:
        'Delivered in 1080×1920 vertical master format with restrained typography and clean outro pacing.',
    },
    servicesDelivered: ['3D Logo Animation', 'Motion Graphics', 'Vertical 9:16 Mastering'],
    productionNotes: 'Authentic 1080×1920 client outro video (7.59s).',
  },
  {
    id: 'client-desai-dental-reel',
    slug: 'desai-dental-clinic-reel',
    title: 'Desai Dental Clinic',
    collection: 'client',
    discipline: 'Marketing',
    categories: ['Campaigns', 'Films'],
    ownershipType: 'Client Commission',
    motif: 'campaign',
    subtitle: '9:16 Promotional Clinic Reel & Outro',
    shortDescription:
      'Vertical 9:16 promotional reel and closing card for Desai Dental Clinic — "Care Today for Brighter Tomorrow."',
    year: '2025',
    isPlaceholder: false,
    palette: ['#121820', '#2E7DD1', '#1D2938'],
    aspectLabel: 'CLIENT · 9:16 REEL',
    coverImage: '/assets/work/videos/desai-dental-poster.webp',
    coverFit: 'contain',
    videoPreviewUrl: '/assets/work/videos/desai-dental-outro.mp4',
    videoAspect: '9/16',
    videoDuration: '0:09',
    caseStudy: {
      overview:
        'Vertical 9:16 promotional closing card highlighting Desai Dental Clinic services and appointment booking.',
      challenge:
        'Communicate clinic trust, hygiene pillars, and booking contact clearly within an 8.5-second vertical outro.',
      creativeDirection:
        'Bright clinical backdrop paired with an animated mascot character and clean service badges.',
      execution:
        'Delivered as a 1080×1920 vertical social video asset tailored for Instagram Reels and Shorts.',
    },
    servicesDelivered: ['Promotional Video', 'Motion Design', 'Social Media Reel'],
    productionNotes: 'Authentic 1080×1920 client promo video (8.50s).',
  },
  {
    id: 'client-stylesplash-reel',
    slug: 'stylesplash-logo-reveal',
    title: 'Stylesplash',
    collection: 'client',
    discipline: 'Films',
    categories: ['Branding', 'Films'],
    ownershipType: 'Client Commission',
    motif: 'campaign',
    subtitle: '9:16 Silk Logo Reveal & Outro',
    shortDescription:
      'Vertical 9:16 champagne-silk logo reveal animation for Stylesplash — "Feel Comfort, Feel Beautiful."',
    year: '2025',
    isPlaceholder: false,
    palette: ['#1E1612', '#C98A6B', '#33241D'],
    aspectLabel: 'CLIENT · 9:16 REEL',
    coverImage: '/assets/work/videos/stylesplash-poster.webp',
    coverFit: 'contain',
    videoPreviewUrl: '/assets/work/videos/stylesplash-outro.mp4',
    videoAspect: '9/16',
    videoDuration: '0:08',
    caseStudy: {
      overview:
        'Vertical 9:16 brand-film outro and logo reveal created for Stylesplash.',
      challenge:
        'Reflect the brand’s fashion silhouette and copper-rose identity in a fluid 8-second reveal.',
      creativeDirection:
        'Warm champagne silk sweep uncovering the Stylesplash wordmark and tagline.',
      execution:
        'Finished at 1080×1920 vertical resolution for campaign reels and brand sign-offs.',
    },
    servicesDelivered: ['Brand Motion Identity', 'Logo Reveal Animation', 'Vertical 9:16 Mastering'],
    productionNotes: 'Authentic 1080×1920 client logo reveal video (7.93s).',
  },
];
