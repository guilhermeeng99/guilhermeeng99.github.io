import type { Experience } from './types';

/** Roles, newest first (ResumeSectionData.resumes order). */
export const experience = [
  {
    company: '66degrees',
    title: 'Full-Stack Engineer',
    employmentType: 'Contract',
    period: 'Aug 2026 – Present',
    location: 'Remote',
    points: [
      "Shipped features end to end across a US entertainment company's Flutter app (BLoC, Freezed, GraphQL, REST), including much of the questing experience released for a new venue launch.",
      'Cut map image downloads by 62% and on-device map storage by 65%, and lowered peak memory by 23%, by serving CMS-resized images with a persistent cache.',
      'Fixed a map memory leak (memory now flat instead of growing about 290 MB per floor switch), made the Quests tab load twice as fast (7.6 s to 3.4 s), and cut app image downloads by about 89%.',
      "Reviewed teammates' pull requests on real iOS and Android devices and was trusted to run production store releases.",
    ],
  },
  {
    company: 'Arc.dev',
    title: 'Senior Flutter Engineer',
    employmentType: 'Freelance',
    period: 'Mar 2026 – Aug 2026',
    location: 'Remote',
    points: [
      'Rebuilt a buggy, poorly optimized FlutterFlow app from scratch in native Flutter, redesigning the UI/UX and introducing clean modular architecture to improve performance and stability.',
      'Built a shared Flutter web and in-app admin console for managing events, teams, sub-teams, sponsors, charities, and organizers with role-based access and event-specific permissions.',
      'Built Miles, an in-app AI help assistant using product guidance and event FAQs. Participants can type a question or record a voice question that is transcribed before Miles replies in text.',
      'Implemented and validated row-level security across all 14 production database tables, with scoped participant access and admin permissions.',
      'Delivered Apple Health and Health Connect activity sync alongside onboarding, team rankings, and challenge progress.',
      'Built event-scoped leaderboards for teams, sub-teams, and participants using production activity data, with search, filtering, and sorting.',
      'Built the Community feed for event-scoped posts, photos, likes, comments, reporting, and admin moderation.',
    ],
  },
  {
    company: 'Blu Studios',
    title: 'Co-founder & Senior Flutter Engineer',
    employmentType: 'Self-employed',
    period: 'Mar 2019 – Mar 2026',
    location: 'Hybrid',
    points: [
      'Led end-to-end development of mobile games and applications, from concept through live operations, owning technical architecture and product decisions.',
      'Developed and maintained products with 12M+ downloads worldwide, including titles with 5M+ downloads and Google Play award recognition.',
      'Built Flutter products from scratch with scalable architectures focused on maintainability, performance, and production stability.',
      'Reduced ANR rates from about 30% to below 2% and improved frame rendering stability on low-end Android devices.',
      'Resolved crashes, ANRs, memory leaks, and low-end device performance issues in live products, improving retention, monetization, and store ratings.',
      'Reduced APK size by 45% through asset restructuring, rendering optimizations, and build configuration improvements.',
      'Improved D1 retention from about 25% to about 40% through UX performance tuning and data-driven iteration.',
      'Served as a technical reference, partnered with product and design teams, and co-led remote teams of up to 14 people.',
    ],
  },
  {
    company: 'VX Case',
    title: 'Desktop Developer',
    employmentType: 'Full-time',
    period: 'Feb 2018 – Mar 2019',
    location: 'Salvador, Bahia, Brazil · On-site',
    points: [
      'Developed a desktop application with a focus on UI implementation using TypeScript, Angular, and VTEX.',
      'Implemented and maintained UI components from design requirements, ensuring usability and consistency.',
      'Collaborated with senior developers to integrate frontend features with existing systems and backend services.',
      'Gained experience with desktop application workflows and team-based software development.',
    ],
  },
  {
    company: 'TECALL CONSULTORIA E SISTEMAS LTDA',
    title: 'IT Support',
    employmentType: 'Internship',
    period: 'Aug 2016 – Jan 2018',
    location: 'Greater Salvador',
    points: [
      'Provided technical support and infrastructure troubleshooting for corporate clients.',
      'Assisted in system maintenance and hardware configuration.',
      'Gained foundational experience in networking, system administration, and customer support.',
    ],
  },
] as const satisfies readonly Experience[];
