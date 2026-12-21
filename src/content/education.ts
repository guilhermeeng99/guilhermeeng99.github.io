import type { Education } from './types';

/** Schools, newest first (EducationData.educations order). */
export const education = [
  {
    school: 'Universidade Católica do Salvador',
    degree: "Bachelor's Degree, Software Engineering",
    period: '2017 – 2019',
    location: 'Salvador, Brazil',
    points: [
      'Emphasis on software development methodologies, object-oriented programming, data structures, algorithms, databases, and system architecture.',
      'Gained experience in designing, developing, testing, and maintaining software applications using modern technologies and industry best practices.',
      'Participated in collaborative projects and hands-on activities that strengthened problem-solving skills and prepared me to work effectively in team-based development environments.',
    ],
  },
  {
    school: 'SENAI CIMATEC',
    degree: 'Technical Course, Computer Networks',
    period: '2017 – 2018',
    location: 'Salvador, Brazil',
    points: [
      'Focusing on the installation, configuration, administration, and maintenance of computer networks in both home and corporate environments.',
      'Throughout the training, I developed skills in network topologies, device connectivity, network infrastructure, communication protocols, and information security practices.',
      'The program included extensive hands-on lab experience, enabling me to implement network solutions effectively and apply industry-standard technical best practices.',
    ],
  },
  {
    school: 'Alternative Language Learning (ALL)',
    degree: 'Certificate in English Language, English Language',
    period: '2013 – 2016',
    location: 'Salvador, Brazil',
    points: [
      'Intensive English language program with focus on grammar, reading, writing, listening and speaking skills. Prepared for advanced communication in academic and professional environments.',
    ],
  },
] as const satisfies readonly Education[];
