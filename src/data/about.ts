export interface AboutReason {
  num: string;
  title: string;
  text: string;
}

export const ABOUT_CONTENT = {
  eyebrow: 'ABOUT US · FILM & ADVERTISEMENT STUDIO',
  headlineSerif: 'A production house,',
  headlineSans: 'not a middleman.',
  summary:
    'Aaryavart Ventures is a Pune-based film production and digital advertisement studio with over fourteen years in the field. Registered Director and production house firm with Maharashtra Chitrapat Mahamandal—writing, shooting, editing, and delivering with our own cameras, lights, croma floor, editing suites, and recording room.',
  mission: 'To bring imagination to life through creative storytelling.',
  vision: 'To become a hub of cinematic innovation and advertising excellence.',
  images: {
    gear: '/assets/about/about-gear.jpg',
    clapper: '/assets/about/clapper.jpg',
  },
  reasons: [
    {
      num: '01',
      title: 'In-house equipment',
      text: 'Netflix-approved cameras, lights, and full film equipment. No rental delays, no rental markup.',
    },
    {
      num: '02',
      title: 'In-house rooms',
      text: 'Croma floor, editing suites, foley, and a treated recording room, all in one building.',
    },
    {
      num: '03',
      title: 'Registered production house',
      text: 'Registered Director and production house firm with Maharashtra Chitrapat Mahamandal.',
    },
    {
      num: '04',
      title: 'Six dedicated growth verticals',
      text: 'Films, events, social media, AI, webinar support, and podcast each have dedicated focus.',
    },
    {
      num: '05',
      title: 'In-house post-production',
      text: 'Editing, VFX, dubbing, and mixing sit with the same team that shot it.',
    },
    {
      num: '06',
      title: 'Pune-based production crew',
      text: 'Local crew who can be on site quickly and know the city’s locations.',
    },
  ] as AboutReason[],
};
