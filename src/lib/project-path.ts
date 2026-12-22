/**
 * Slug of a project's page, from its stable id.
 *
 * @example projectSlug('magic_sort') // 'magic-sort'
 */
export function projectSlug(id: string): string {
  return id.replaceAll('_', '-');
}

/**
 * Site path of a project's page. Always under /projects/, because separate repos already publish
 * at top-level paths such as /harvest/ and /mia/.
 *
 * @example projectPath('magic_sort') // '/projects/magic-sort/'
 */
export function projectPath(id: string): string {
  return `/projects/${projectSlug(id)}/`;
}
