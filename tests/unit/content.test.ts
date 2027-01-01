import { describe, expect, it, vi } from 'vitest';
import { articles } from '~/content/articles';
import { education } from '~/content/education';
import { experience } from '~/content/experience';
import { awardedProjects, featuredProjects, otherProjects, projects } from '~/content/projects';
import { recommendations } from '~/content/recommendations';
import { site } from '~/content/site';
import { skillCategories } from '~/content/skills';
import type { ProjectLinkKind } from '~/content/types';
import { collectLinks, collectStrings, isAllowedLink } from '~/lib/content-rules';
import { parseCount } from '~/lib/count';
import { projectPath } from '~/lib/project-path';

const allContent = {
  site,
  projects,
  experience,
  education,
  skillCategories,
  articles,
  recommendations,
};

const EXPECTED_ORDER = [
  'magic_sort',
  'rabit',
  'financo',
  'capy',
  'cups',
  'movement_challenge',
  'farm_vs_aliens',
  'vdx',
  'blu_bi',
  'booze',
  'never_have_i_ever_x',
  'investanco',
  'harvest',
  'drop_merge',
  'mia',
  'breathbar',
  'timebuddy',
  'toolzy',
  'parrot',
];

/**
 * The site content as a build on the given day would produce it. The years of experience and the
 * footer year are read from the clock while site.ts loads, so the clock is pinned before importing
 * a fresh copy: a literal like "8+" checked against the real clock would break CI when the number
 * turns over.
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

describe('footer', () => {
  it.each([new Date(2026, 11, 31), new Date(2027, 0, 1)])(
    'carries the year of the build: %s',
    async (date) => {
      const built = await siteBuiltOn(date);
      expect(built.contact.footer).toBe(`© ${date.getFullYear()} ${built.owner}`);
    },
  );
});

describe('hero', () => {
  it('opens the description with the role, which the hero emphasizes in place', () => {
    expect(site.hero.description.startsWith(site.hero.role)).toBe(true);
  });
});

describe('projects', () => {
  it('keeps the 19 unique ids in the current order', () => {
    const ids = projects.map((p) => p.id);
    expect(ids).toEqual(EXPECTED_ORDER);
    expect(new Set(ids).size).toBe(19);
  });

  it('features the first six', () => {
    expect(featuredProjects).toHaveLength(6);
    expect(otherProjects).toHaveLength(13);
    expect(projects.filter((p) => p.featured)).toEqual([...featuredProjects]);
  });

  it('gives every project an image and alt text', () => {
    for (const project of projects) {
      expect(project.image.src, project.id).toBeTruthy();
      expect(project.imageAlt, project.id).toContain(project.name);
    }
  });

  it('have a page of their own, with something to tell', () => {
    expect(new Set(projects.map(({ id }) => projectPath(id))).size).toBe(projects.length);
    for (const { id, details } of projects) {
      expect(details.length, id).toBeGreaterThan(0);
      for (const point of details) expect(point, id).toMatch(/\.$/);
    }
  });

  it('link each kind to its own host, once', () => {
    const hosts: Partial<Record<ProjectLinkKind, string>> = {
      googlePlay: 'https://play.google.com/store/apps/details?id=',
      appStore: 'https://apps.apple.com/',
      webGame: 'https://www.crazygames.com/game/',
      github: 'https://github.com/guilhermeeng99/',
      appMagic: 'https://appmagic.rocks/',
    };
    for (const { id, links } of projects) {
      expect(new Set(links.map(({ kind }) => kind)).size, id).toBe(links.length);
      for (const { kind, url } of links) {
        expect(url.startsWith(hosts[kind] ?? 'https://'), `${id} ${kind}`).toBe(true);
      }
    }
  });
});

describe('awards', () => {
  it('belong to the three recognized projects only, newest first', () => {
    expect(awardedProjects.map((p) => [p.id, p.award.year])).toEqual([
      ['magic_sort', 2024],
      ['farm_vs_aliens', 2023],
      ['rabit', 2021],
    ]);
  });

  it('are told in full on the Recognition page', () => {
    for (const { id, award } of awardedProjects) {
      expect(award.details.length, id).toBeGreaterThan(0);
      for (const text of [...award.details, award.contribution, award.imageAlt]) {
        expect(text.trim(), id).not.toBe('');
      }
    }
  });
});

describe('articles', () => {
  it('point at existing projects, one article each', () => {
    const linked = articles.flatMap(({ projectId }) => projectId ?? []);
    expect(articles).toHaveLength(5);
    expect(new Set(linked).size).toBe(linked.length);
    expect(linked.filter((id) => !projects.some((p) => p.id === id))).toEqual([]);
  });

  it('have a cover each, none repeated', () => {
    const covers = articles.map(({ image }) => image);
    expect(new Set(covers).size).toBe(articles.length);
  });

  it('never share a link with each other or with an award', () => {
    const urls = [...articles.map((a) => a.url), ...awardedProjects.map((p) => p.award.url)];
    expect(new Set(urls).size).toBe(urls.length);
  });
});

describe('recommendations', () => {
  it('say who is speaking and how they worked together', () => {
    expect(recommendations).toHaveLength(4);
    for (const { name, url, role, relationship, quote } of recommendations) {
      expect(url, name).toMatch(/^https:\/\/www\.linkedin\.com\/in\/[\w-]+\/$/);
      for (const text of [name, role, relationship, quote]) expect(text.trim(), name).not.toBe('');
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
