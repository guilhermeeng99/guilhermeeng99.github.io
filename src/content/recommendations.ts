import type { Recommendation } from './types';

/**
 * Excerpts of recommendations published on the owner's LinkedIn profile. Quotes are verbatim,
 * typographic apostrophes included, so they can be checked against the original.
 * Relationships are the owner's own account of who led whom.
 */
export const recommendations: readonly Recommendation[] = [
  {
    name: 'Giovani Lobato',
    role: 'Senior Mobile Engineer',
    relationship: 'Worked on the same team',
    quote:
      'He doesn’t just write code, he thinks deeply about architecture, scalability, and long-term product impact.',
  },
  {
    name: 'Guilherme Borges Gurgel',
    role: 'Software Engineer',
    relationship: 'Managed directly by Guilherme',
    quote: 'He is the kind of leader that helps a team grow while delivering strong results.',
  },
  {
    name: 'Adam Lamoglia Rammensee',
    role: 'Senior Mobile Developer',
    relationship: 'Managed directly by Guilherme',
    quote:
      'He consistently demonstrated strong technical leadership, helping guide architecture decisions and ensuring the team delivered reliable and scalable solutions.',
  },
  {
    name: 'Alika Aquila',
    role: 'Visual Designer',
    relationship: 'Worked on the same team',
    quote:
      'He has a calm and thoughtful approach to problem solving, and when conflicts arise, he’s often the person who helps everyone step back, listen to each other, and move forward aligned.',
  },
];
