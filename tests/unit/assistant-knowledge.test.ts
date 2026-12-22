import { describe, expect, it } from 'vitest';
import { articles } from '~/content/articles';
import { education } from '~/content/education';
import { experience } from '~/content/experience';
import { awardedProjects, projects } from '~/content/projects';
import { recommendations } from '~/content/recommendations';
import { site } from '~/content/site';
import { skillCategories } from '~/content/skills';
import { buildKnowledge } from '~/lib/assistant-knowledge';

const text = buildKnowledge(
  { site, projects, experience, education, skillCategories, articles },
  new URL('https://example.com'),
);

describe('buildKnowledge', () => {
  it('starts with the line the service checks', () => {
    // Written out: assistant/src/knowledge.ts has its own copy, and both must change together.
    expect(text.split('\n')[0]).toBe('assistant-knowledge v1');
  });

  it('never carries a recommendation or its author', () => {
    for (const { name, quote, role } of recommendations) {
      expect(text).not.toContain(name);
      expect(text).not.toContain(quote);
      expect(text).not.toContain(role);
    }
  });

  it('tells every project, role, school, skill and article', () => {
    const facts = [
      ...projects.flatMap(({ name, description, details }) => [name, description, ...details]),
      ...experience.flatMap(({ company, period, points }) => [company, period, ...points]),
      ...education.map(({ degree }) => degree),
      ...skillCategories.flatMap(({ items }) => items),
      ...articles.map(({ title }) => title),
      ...awardedProjects.map(({ award }) => award.title),
    ];
    expect(facts.filter((fact) => !text.includes(fact))).toEqual([]);
  });

  it('counts the awards, so the model does not have to', () => {
    const [heading, ...entries] = text
      .slice(text.indexOf('# All awards'))
      .split('\n')
      .slice(0, awardedProjects.length + 1);
    expect(heading).toBe(`# All awards: ${awardedProjects.length}, each for one project`);
    expect(entries.every((entry) => entry.startsWith('- '))).toBe(true);
  });

  it('orders the downloads, most downloaded first', () => {
    const list = text.slice(text.indexOf('# Downloads by project'), text.indexOf('# Notes'));
    const counts = Array.from(list.matchAll(/^- .+: ([\d.]+[KM]\+)$/gm), ([, count]) => count);
    expect(counts).toEqual(['5M+', '4.5M+', '1M+', '1M+', '500K+', '500K+']);
    for (const { name, metric } of projects) expect(list.includes(name)).toBe(Boolean(metric));
  });

  it('lists every company once, before the details', () => {
    const list = text.slice(text.indexOf('# All companies'), text.indexOf('# What he did'));
    for (const { company, title } of experience) expect(list).toContain(`${company}: ${title}`);
  });

  it('gives the email for what it does not know, and absolute links', () => {
    const email = site.contact.channels.find(({ kind }) => kind === 'email');
    expect(text).toContain(email?.display);
    expect(text).toContain('https://example.com/projects/magic-sort/');
    expect(text).toContain('https://example.com/resume.pdf');
  });

  it('has no holes left by optional fields', () => {
    expect(text).not.toMatch(/undefined|null|false|\[object/);
  });

  it('stays small enough for the free daily allowance', () => {
    expect(text.length).toBeLessThan(40_000);
  });
});
