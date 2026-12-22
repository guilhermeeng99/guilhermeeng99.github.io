export interface TextPart {
  readonly text: string;
  readonly href?: string;
}

/**
 * Cuts a plain text at its web and email addresses, so the chat can make them clickable without
 * ever treating an answer as HTML. Punctuation after an address stays out of the link.
 *
 * @param text an answer
 * @example splitLinks('See https://a.dev/x.') // [{ text: 'See ' }, { text: 'https://a.dev/x', href: ... }, { text: '.' }]
 */
export function splitLinks(text: string): TextPart[] {
  const parts = text.split(/(https:\/\/[^\s<>"]*[^\s<>".,;:!?)\]']|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/);
  return parts
    .map((part, i): TextPart => {
      // split() puts what the pattern caught at the odd positions.
      if (i % 2 === 0) return { text: part };
      return { text: part, href: part.startsWith('https://') ? part : `mailto:${part}` };
    })
    .filter(({ text: part }) => part !== '');
}
