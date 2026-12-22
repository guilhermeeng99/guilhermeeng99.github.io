import { describe, expect, it } from 'vitest';
import { projectPath, projectSlug } from '~/lib/project-path';

describe('project paths', () => {
  it('turn ids into hyphenated slugs', () => {
    expect(projectSlug('never_have_i_ever_x')).toBe('never-have-i-ever-x');
    expect(projectSlug('rabit')).toBe('rabit');
  });

  it('stay under /projects/, away from the reserved top-level paths', () => {
    expect(projectPath('harvest')).toBe('/projects/harvest/');
  });
});
