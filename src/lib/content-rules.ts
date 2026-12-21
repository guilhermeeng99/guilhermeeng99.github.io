/**
 * Pure helpers behind the content tests: they walk the typed content modules so rules like
 * "no em-dashes" or "links are https/mailto/relative" cover every string, including ones
 * added later.
 */

type Visitor = (value: string, key: string) => void;

/** Image imports (astro:assets metadata) carry build paths, not copy: skip them. */
function isImageMetadata(value: object): boolean {
  return 'src' in value && 'width' in value && 'height' in value && 'format' in value;
}

function walk(value: unknown, key: string, visit: Visitor): void {
  if (typeof value === 'string') {
    visit(value, key);
    return;
  }
  if (typeof value !== 'object' || value === null || isImageMetadata(value)) return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, key, visit);
    return;
  }
  for (const [childKey, child] of Object.entries(value)) walk(child, childKey, visit);
}

/**
 * Collects every string in a content tree (objects and arrays, any depth).
 *
 * @example collectStrings({ a: 'x', b: ['y'] }) // ['x', 'y']
 */
export function collectStrings(content: unknown): string[] {
  const out: string[] = [];
  walk(content, '', (value) => out.push(value));
  return out;
}

const LINK_KEY = /(url|link|href)$/i;

/**
 * Collects the strings stored under link-like keys (`url`, `downloadLink`, `href`, ...).
 *
 * @example collectLinks({ award: { url: 'https://x.dev' } }) // ['https://x.dev']
 */
export function collectLinks(content: unknown): string[] {
  const out: string[] = [];
  walk(content, '', (value, key) => {
    if (LINK_KEY.test(key)) out.push(value);
  });
  return out;
}

/**
 * The only link schemes the site emits: secure external pages, mail, or same-site paths.
 * Protocol-relative "//host" is rejected because it is an external link in disguise.
 *
 * @example isAllowedLink('/resume.pdf') // true
 */
export function isAllowedLink(url: string): boolean {
  if (url.startsWith('/')) return !url.startsWith('//');
  return url.startsWith('https://') || url.startsWith('mailto:');
}
