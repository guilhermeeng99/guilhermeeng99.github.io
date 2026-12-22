import type {
  Article,
  Education,
  Experience,
  Project,
  SiteContent,
  SkillCategory,
} from '~/content/types';
import { projectPath } from './project-path';

/** First line of the text. The service refuses any text without it, such as an error page. */
export const KNOWLEDGE_MARKER = 'assistant-knowledge v1';

/** Everything the assistant may know. Recommendations are left out on purpose, see below. */
export interface KnowledgeSource {
  readonly site: SiteContent;
  readonly projects: readonly Project[];
  readonly experience: readonly Experience[];
  readonly education: readonly Education[];
  readonly skillCategories: readonly SkillCategory[];
  readonly articles: readonly Article[];
}

const bullets = (items: readonly string[]): string => items.map((item) => `- ${item}`).join('\n');

function aboutText({ owner, about, hero, contact, credentials }: SiteContent): string {
  return [
    '# About',
    `Name: ${owner}`,
    `Role: ${hero.role}`,
    ...about.bio,
    bullets(about.stats.map(({ label, value }) => `${label}: ${value}`)),
    '# Contact',
    contact.subtitle,
    bullets(contact.channels.map(({ label, display }) => `${label}: ${display}`)),
    '# Verifications by talent platforms (these are not awards)',
    bullets(credentials.map(({ title, subtitle }) => `${title}. ${subtitle}.`)),
  ].join('\n');
}

/** Said once as a whole: a model that has to count entries spread over the text gets it wrong. */
function awardsText(projects: readonly Project[]): string {
  const awards = projects.flatMap(({ name, award }) =>
    award ? [`${name}: ${award.title} (Google Play, ${award.year})`] : [],
  );
  return `# All awards: ${awards.length}, each for one project\n${bullets(awards)}`;
}

/** In order and side by side, so that a comparison only has to be read, not worked out. */
function downloadsText(projects: readonly Project[]): string {
  const size = (metric = ''): number =>
    Number.parseFloat(metric) * (metric.includes('M') ? 1000 : 1);
  const lines = projects
    .filter(({ metric }) => metric)
    .sort((a, b) => size(b.metric) - size(a.metric))
    .map(({ name, metric }) => `${name}: ${metric}`);
  return `# Downloads by project, most downloaded first\n${bullets(lines)}\nThe site gives no number for the others.`;
}

function projectText(source: KnowledgeSource, project: Project, base: URL): string {
  const { site, articles } = source;
  const labels = site.projects;
  const { award, company, metric, links } = project;
  const article = articles.find(({ projectId }) => projectId === project.id);
  return [
    `## ${project.name}`,
    project.description,
    company && `Company: ${company.name}`,
    metric && `Downloads: ${metric}`,
    award && `Award: ${award.title} (Google Play, ${award.year}). ${award.summary}`,
    award && `${site.recognition.contribution}: ${award.contribution}`,
    `Technologies: ${project.technologies.join(', ')}`,
    `${labels.details}:`,
    bullets(project.details),
    article && `Article about it: ${article.title}`,
    links.length > 0 &&
      `Links on its page: ${links.map(({ kind }) => labels.links[kind]).join(', ')}`,
    `Page: ${new URL(projectPath(project.id), base).href}`,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Said as a whole for the same reason as the awards, and so that a company not listed stands out. */
function careerText(roles: readonly Experience[]): string {
  const jobs = roles.map(({ company, title, period }) => `${company}: ${title} (${period})`);
  return `# All companies he worked at, newest first: ${roles.length}\n${bullets(jobs)}`;
}

function experienceText(roles: readonly Experience[]): string {
  return roles
    .map(({ company, title, employmentType, period, location, points }) => {
      const facts = [employmentType && `Type of work: ${employmentType}`, period, location]
        .filter(Boolean)
        .join(', ');
      return `## ${title} at ${company}\n${facts}\n${bullets(points)}`;
    })
    .join('\n');
}

function educationText(schools: readonly Education[]): string {
  return schools
    .map(
      ({ school, degree, period, location, points }) =>
        `## ${degree}, ${school}\n${period}, ${location}\n${bullets(points)}`,
    )
    .join('\n');
}

/**
 * The plain text the assistant service reads before answering. Built from the same modules as the
 * pages, so a content change reaches the assistant with the next deploy.
 *
 * The recommendations never enter: their authors approved exact quotes, and a model could reword
 * or translate them. The text only says where to read them.
 *
 * @param source the site's content modules
 * @param base the site's address, for absolute links
 * @example buildKnowledge({ site, projects, ... }, new URL('https://example.com'))
 */
export function buildKnowledge(source: KnowledgeSource, base: URL): string {
  const { site, projects, experience, education, skillCategories, articles } = source;
  return [
    KNOWLEDGE_MARKER,
    `Text written in the first person was written by ${site.owner}.`,
    aboutText(site),
    awardsText(projects),
    downloadsText(projects),
    '# Notes',
    bullets(site.assistant.notes),
    `# Projects shown on this site: ${projects.length} (a selection, not the total he shipped)`,
    `All ${projects.length} names: ${projects.map(({ name }) => name).join(', ')}`,
    ...projects.map((project) => projectText(source, project, base)),
    careerText(experience),
    '# What he did in each job, newest first',
    experienceText(experience),
    '# Education',
    educationText(education),
    '# Skills',
    bullets(skillCategories.map(({ title, items }) => `${title}: ${items.join(', ')}`)),
    '# Articles on LinkedIn',
    bullets(
      articles.map(
        ({ title, published, summary, url }) => `${title} (${published}). ${summary} ${url}`,
      ),
    ),
    '# Where to find more on the site',
    bullets([
      `Resume (PDF): ${new URL(site.resume.url, base).href}`,
      `Awards in detail: ${new URL(site.recognition.url, base).href}`,
      `What colleagues say about him: the ${site.recommendations.title} section of the home page`,
    ]),
    '',
  ].join('\n');
}
