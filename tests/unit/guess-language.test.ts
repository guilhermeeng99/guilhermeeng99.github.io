import { describe, expect, it } from 'vitest';
import { site } from '~/content/site';
import { guessLanguage } from '~/lib/guess-language';

describe('guessLanguage', () => {
  it.each([
    'Quais projetos ganharam prêmios?',
    'Ele já trabalhou com Flutter?',
    'Oi, tudo bem?',
    'O Guilherme é engenheiro de software e trabalhou na Blu Studios.',
  ])('hears Portuguese in "%s"', (text) => {
    expect(guessLanguage(text)).toBe('pt-BR');
  });

  it.each([
    ...site.assistant.suggestions,
    site.assistant.greeting,
    'He is based in São Paulo and worked on Magic Sort.',
    'Flutter?',
    '',
  ])('falls back to English for "%s"', (text) => {
    expect(guessLanguage(text)).toBe('en');
  });
});
