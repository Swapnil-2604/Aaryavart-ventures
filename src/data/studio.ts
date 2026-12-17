export interface StudioFacility {
  id: string;
  index: string;
  name: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
}

export const STUDIO_CONTENT = {
  eyebrow: 'OUR STUDIO · PUNE',
  heading: 'A working studio, not a showroom.',
  subtitle:
    'Four rooms that cover a shoot from the first take to the final mix — available for our own productions and for hire.',
  rentalNote:
    'Croma floor, edit suites, and a treated recording room — available to book by the hour or the day. Enquire directly for studio availability and booking.',
  facilities: [
    {
      id: 'studio-recording',
      index: '01',
      name: 'Recording Room',
      description: 'Treated room for dubbing, voice-over and foley.',
      imageUrl: '/assets/studio/studio-editing.jpg',
      imageAlt: 'Aaryavart Ventures treated recording room',
    },
    {
      id: 'studio-editing',
      index: '02',
      name: 'Editing Room',
      description: 'In-house edit suites for cut, colour and finishing.',
      imageUrl: '/assets/studio/studio-podcast.jpg',
      imageAlt: 'Aaryavart Ventures editing suite',
    },
    {
      id: 'studio-croma',
      index: '03',
      name: 'Croma Room',
      description: 'Lit green-screen floor for chroma and virtual sets.',
      imageUrl: '/assets/studio/studio-croma.jpg',
      imageAlt: 'Aaryavart Ventures lit green-screen croma floor',
    },
    {
      id: 'studio-podcast',
      index: '04',
      name: 'Podcast Setup',
      description: 'Multi-camera podcast floor, ready to record.',
      imageUrl: '/assets/podcast/podcast-session.jpg',
      imageAlt: 'Aaryavart Ventures multi-camera podcast setup',
    },
  ] as StudioFacility[],
};
