import adamPhoto from '~/assets/images/people/adam_lamoglia.webp';
import alikaPhoto from '~/assets/images/people/alika_aquila.webp';
import danielPhoto from '~/assets/images/people/daniel_jorge.webp';
import giovaniPhoto from '~/assets/images/people/giovani_lobato.webp';
import type { Recommendation } from './types';

/**
 * Excerpts of recommendations published on the owner's LinkedIn profile. Quotes are verbatim,
 * typographic apostrophes included, so they can be checked against the original.
 * Relationships are the owner's own account of who led whom.
 */
export const recommendations: readonly Recommendation[] = [
  {
    name: 'Giovani Lobato',
    url: 'https://www.linkedin.com/in/giovani-lobato/',
    photo: giovaniPhoto,
    role: 'Senior Mobile Engineer',
    relationship: 'Worked on the same team',
    quote:
      'He doesn’t just write code, he thinks deeply about architecture, scalability, and long-term product impact.',
  },
  {
    name: 'Daniel Jorge',
    url: 'https://www.linkedin.com/in/danieljorgeab/',
    photo: danielPhoto,
    role: 'Senior Flutter Developer',
    relationship: 'Managed directly by Guilherme',
    quote:
      'He combines strong Flutter expertise with a collaborative mindset, always willing to discuss ideas and find the best technical approach for the team.',
  },
  {
    name: 'Adam Lamoglia Rammensee',
    url: 'https://www.linkedin.com/in/adam-lamoglia/',
    photo: adamPhoto,
    role: 'Senior Mobile Developer',
    relationship: 'Managed directly by Guilherme',
    quote:
      'He consistently demonstrated strong technical leadership, helping guide architecture decisions and ensuring the team delivered reliable and scalable solutions.',
  },
  {
    name: 'Alika Aquila',
    url: 'https://www.linkedin.com/in/alika-aquila/',
    photo: alikaPhoto,
    role: 'Visual Designer',
    relationship: 'Worked on the same team',
    quote:
      'He has a calm and thoughtful approach to problem solving, and when conflicts arise, he’s often the person who helps everyone step back, listen to each other, and move forward aligned.',
  },
];
