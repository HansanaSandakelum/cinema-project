import type { ContentPage } from '@/features/company';

const updatedAt = '2026-12-28';

/** Text in [brackets] waits for the cinema's own words. Nothing legal is invented here. */
export const pages: ContentPage[] = [
  {
    slug: 'about',
    title: 'New here. Here to stay.',
    updatedAt,
    sections: [
      { paragraphs: ['[Two or three sentences about who opened the cinema, when, and why here.]'] },
    ],
  },
  {
    slug: 'terms',
    title: 'Terms',
    updatedAt,
    sections: [
      { heading: 'Booking', paragraphs: ['[Terms for booking and using tickets.]'] },
      { heading: 'In the cinema', paragraphs: ['[House rules, age ratings and food policy.]'] },
    ],
  },
  {
    slug: 'privacy',
    title: 'Privacy',
    updatedAt,
    sections: [
      {
        heading: 'What we keep',
        paragraphs: ['[Which personal details are kept, and for how long.]'],
      },
      { heading: 'Your choices', paragraphs: ['[How to see, correct or delete your details.]'] },
    ],
  },
  {
    slug: 'refunds',
    title: 'Refunds',
    updatedAt,
    sections: [
      {
        heading: 'All sales are final',
        paragraphs: [
          'Tickets cannot be cancelled, changed or refunded after you pay. Please check the movie, day, time and seats first.',
        ],
      },
      {
        heading: 'If we cancel a showing',
        paragraphs: [
          'You get back everything you paid for the booking, the same way you paid. Points you used go back to your account. You do not have to ask for it.',
        ],
      },
    ],
  },
];
