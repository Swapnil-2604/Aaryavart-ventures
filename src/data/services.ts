export interface OriginalVertical {
  id: 'films' | 'events' | 'social-media' | 'ai' | 'webinar' | 'podcast';
  index: string;
  title: string;
  summary: string;
  services: string[];
  contactService: string;
}

export const ORIGINAL_VERTICALS: OriginalVertical[] = [
  {
    id: 'films',
    index: '01',
    title: 'Films',
    summary: 'Narrative films, commercials, brand shoots, dubbing, and full post-production.',
    services: [
      'Feature Film',
      'Short Film',
      'Documentary',
      'Web Series',
      'TVC / Commercial Films',
      'Brand Shoot & Product Ads',
      'Dubbing / Voice Over',
      'Video Editing & Post Production',
      'Pre Production',
    ],
    contactService: 'Commercial & Corporate Films',
  },
  {
    id: 'events',
    index: '02',
    title: 'Events',
    summary: 'Event coverage, weddings, milestone shoots, drone cinematography, and portfolios.',
    services: [
      'Event Shoot and Photoshoot',
      'Pre-Wedding, Wedding and Post-Wedding',
      'Birthday and Pre-Birthday Events',
      'Kids / New Born Photoshoot',
      'Maternity Shoot',
      'Drone Shoot',
      'Cinematic, Traditional and Candid Photoshoot',
      'Model Portfolio',
      'Product Shoot / Product Ads',
      'Wedding Films and Highlight Reels',
      'Invitation Video Making',
      'Interior Shoot / Flat Tour',
      'Construction Drone Shoot',
    ],
    contactService: 'Photography & Video Production',
  },
  {
    id: 'social-media',
    index: '03',
    title: 'Social Media',
    summary: 'Campaign content, corporate shoots, e-learning, animation, and brand design.',
    services: [
      'Social Media Marketing',
      'Advertisement',
      'Testimonial Videos',
      'E-Learning Videos',
      'Whiteboard Animation',
      'Corporate Shoot',
      'Script Writing and Voice Over',
      'Corporate Profile Shoot',
      'Expo Shoot',
      'Graphics Design',
      'Logo Design',
      '2D / 3D Animation',
      'Brand Shoot & Campaign Content',
      'Drone Shoot',
    ],
    contactService: 'Digital Marketing',
  },
  {
    id: 'ai',
    index: '04',
    title: 'AI',
    summary: 'AI-assisted video ads, automated social campaigns, and rapid creative production.',
    services: [
      'AI Video Ads',
      'AI-based Content Creation',
      'Automated Social Campaigns',
      'Brand Persona and Script Support',
      'Creative Production Assistance',
      'Fast Turnaround Campaign Assets',
    ],
    contactService: 'AI Filmmaking',
  },
  {
    id: 'webinar',
    index: '05',
    title: 'Webinar',
    summary: 'In-house webinar setup, live hosting, funnel support, and shared-cost partner sessions.',
    services: [
      'Webinar Setup',
      'Sales Funnel Support',
      'Live Session Hosting',
      'Partner / Collaboration Webinar Models',
      'Shared-Cost Growth Model',
      'Lead Capture and Follow-up Support',
    ],
    contactService: 'Digital Marketing',
  },
  {
    id: 'podcast',
    index: '06',
    title: 'Podcast',
    summary: 'POS studio podcast setup, multi-camera recording, guest hosting, and social cutdowns.',
    services: [
      'Podcast Setup – POS',
      'Multi-Camera Recording',
      'Guest Hosting & Booking Support',
      'Episode Editing & Post Production',
      'Show Branding and Cover Art',
      'Clip Cutdowns for Social Media',
    ],
    contactService: 'Photography & Video Production',
  },
];
