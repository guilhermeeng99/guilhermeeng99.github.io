const PORTUGUESE = new Set(
  'oi olá que de da das dos na nas em um uma para com por ele ela você seu sua é são foi qual quais quem como onde quando não mais também projetos'.split(
    ' ',
  ),
);
const ENGLISH = new Set(
  'hi hello the of and in on an for with by he his him you your is are was what which who how where when not more also has have projects'.split(
    ' ',
  ),
);

/**
 * The language of a chat message, so screen readers pronounce it right: the page is English but
 * visitors may write in Portuguese. Compares how many common words of each language it has, and
 * not its accents, because names such as "São Paulo" also appear in English answers.
 *
 * @param text a question or an answer
 * @example guessLanguage('Quais projetos ele fez?') // 'pt-BR'
 */
export function guessLanguage(text: string): 'en' | 'pt-BR' {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const count = (known: ReadonlySet<string>): number => words.filter((w) => known.has(w)).length;
  return count(PORTUGUESE) > count(ENGLISH) ? 'pt-BR' : 'en';
}
