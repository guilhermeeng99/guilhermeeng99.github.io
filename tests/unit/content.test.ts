import { describe, expect, it, vi } from 'vitest';
import { education } from '~/content/education';
import { experience } from '~/content/experience';
import { featuredProjects, otherProjects, projects } from '~/content/projects';
import { site } from '~/content/site';
import { skillCategories } from '~/content/skills';
import { collectLinks, collectStrings, isAllowedLink } from '~/lib/content-rules';
import { parseCount } from '~/lib/count';

const allContent = { site, projects, experience, education, skillCategories };

const EXPECTED_ORDER = [
  'magic_sort',
  'rabit',
  'financo',
  'capy',
  'cups',
  'movement_challenge',
  'farm_vs_aliens',
  'mia',
  'parrot',
  'toolzy',
  'investanco',
  'vdx',
  'harvest',
  'drop_merge',
  'blu_bi',
  'booze',
  'never_have_i_ever_x',
];

/**
 * The site content as a build on the given day would produce it. The years of experience are read
 * from the clock while site.ts loads, so the clock is pinned before importing a fresh copy: a
 * literal like "8+" checked against the real clock would break CI when the number turns over.
 */
async function siteBuiltOn(date: Date): Promise<typeof site> {
  vi.useFakeTimers({ now: date, toFake: ['Date'] });
  vi.resetModules();
  try {
    return (await import('~/content/site')).site;
  } finally {
    vi.useRealTimers();
  }
}

describe('copy rules', () => {
  it('contains no em-dash anywhere', () => {
    const offenders = collectStrings(allContent).filter((s) => s.includes('\u2014'));
    expect(offenders).toEqual([]);
  });

  it('only links to https, mailto or same-site paths', () => {
    const links = collectLinks(allContent);
    expect(links.length).toBeGreaterThan(20);
    expect(links.filter((url) => !isAllowedLink(url))).toEqual([]);
  });

  it('serves the résumé from the site root', () => {
    expect(site.resume.url).toBe('/resume.pdf');
  });
});

describe('years of experience', () => {
  it.each([
    { built: 'December 2026', date: new Date(2026, 11, 21), years: '8+' },
    { built: 'the last day of January 2027', date: new Date(2027, 0, 31), years: '8+' },
    { built: 'February 2027', date: new Date(2027, 1, 15), years: '9+' },
    { built: 'February 2028', date: new Date(2028, 1, 1), years: '10+' },
  ])('read $years everywhere in a build from $built', async ({ date, years }) => {
    const built = await siteBuiltOn(date);
    const stat = built.about.stats.find((s) => s.label === 'Years of Experience');
    expect(stat?.value).toBe(years);
    expect(built.hero.description).toContain(`${years} years`);
    expect(built.seo.description).toContain(`${years} years`);
    expect(built.about.bio[0]).toContain(`${years} years`);
  });
});

describe('hero', () => {
  it('opens the description with the role, which the hero emphasizes in place', () => {
    expect(site.hero.description.startsWith(site.hero.role)).toBe(true);
  });
});

describe('projects', () => {
  it('keeps the 17 unique ids in the current order', () => {
    const ids = projects.map((p) => p.id);
    expect(ids).toEqual(EXPECTED_ORDER);
    expect(new Set(ids).size).toBe(17);
  });

  it('features the first six', () => {
    expect(featuredProjects).toHaveLength(6);
    expect(otherProjects).toHaveLength(11);
    expect(projects.filter((p) => p.featured)).toEqual([...featuredProjects]);
  });

  it('gives every project an image and alt text', () => {
    for (const project of projects) {
      expect(project.image.src, project.id).toBeTruthy();
      expect(project.imageAlt, project.id).toContain(project.name);
    }
  });
});

describe('stats', () => {
  it('keep their suffixes and parse as counters', async () => {
    const { stats } = (await siteBuiltOn(new Date(2026, 11, 21))).about;
    expect(stats.map((s) => s.value)).toEqual(['12M+', '8+', '20+', '14']);
    for (const stat of stats) {
      const parsed = parseCount(stat.value);
      expect(parsed, stat.value).not.toBeNull();
      expect(`${parsed?.value}${parsed?.suffix}`).toBe(stat.value);
    }
  });
});
