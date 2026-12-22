import type { APIRoute } from 'astro';
import { articles } from '~/content/articles';
import { education } from '~/content/education';
import { experience } from '~/content/experience';
import { projects } from '~/content/projects';
import { site } from '~/content/site';
import { skillCategories } from '~/content/skills';
import { buildKnowledge } from '~/lib/assistant-knowledge';

/**
 * What the assistant service knows (docs/specs/0012). Generated at build time and read from the
 * published site, so the service needs no deploy when the content changes.
 */
export const GET: APIRoute = ({ site: base }) => {
  if (!base) throw new Error('astro.config.mjs must set `site`');
  const source = { site, projects, experience, education, skillCategories, articles };
  return new Response(buildKnowledge(source, base), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
