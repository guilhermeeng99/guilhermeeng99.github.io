import { readAnswer } from '~/lib/assistant-reply';
import { guessLanguage } from '~/lib/guess-language';
import { splitLinks, type TextPart } from '~/lib/split-links';
import { queryAll } from '../dom';
import { showFailure, showStatus } from './window';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const TIMEOUT_MS = 20_000;
const STATUS_TIMEOUT_MS = 8_000;
/** Enough for follow-up questions; the service refuses longer conversations. */
const MAX_MESSAGES = 6;

/** Asks the service. Every way it can fail (offline, slow, limit, bad reply) ends as null. */
async function ask(endpoint: string, messages: readonly Message[]): Promise<string | null> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? readAnswer(await response.json()) : null;
  } catch {
    return null;
  }
}

/** A plain GET only asks whether the service can answer, without using the AI's daily allowance. */
async function isOnline(endpoint: string): Promise<boolean> {
  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(STATUS_TIMEOUT_MS) });
    return response.ok;
  } catch {
    return false;
  }
}

/** The on-screen keyboard covers the page instead of resizing it, so the window follows the visible area. */
function followKeyboard(dialog: HTMLDialogElement): void {
  const viewport = window.visualViewport;
  if (!viewport) return;
  const sync = (): void => {
    // Zooming in also shrinks the visible area, but there the visitor wants a bigger window.
    if (viewport.scale > 1.01) return;
    dialog.style.setProperty('--visible-h', `${viewport.height}px`);
    dialog.style.setProperty('--visible-top', `${viewport.offsetTop}px`);
  };
  viewport.addEventListener('resize', sync);
  viewport.addEventListener('scroll', sync);
  sync();
}

/** An address in an answer becomes a link that opens apart, so the conversation is not lost. */
function toNode({ text, href }: TextPart): Node | string {
  if (!href) return text;
  const link = document.createElement('a');
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = text;
  return link;
}

function find<T extends Element>(scope: ParentNode, selector: string): T {
  const element = scope.querySelector<T>(selector);
  if (!element) throw new Error(`Chat markup is missing ${selector}`);
  return element;
}

/** Runs the conversation: sends questions, shows answers and keeps the last few in memory only. */
export function startChat(dialog: HTMLDialogElement): void {
  const { endpoint, thinking, visitor, brain } = dialog.dataset;
  if (!endpoint || !thinking || !visitor || !brain) throw new Error('Chat is missing its settings');
  const log = find<HTMLElement>(dialog, '[data-log]');
  const form = find<HTMLFormElement>(dialog, 'form');
  const input = find<HTMLTextAreaElement>(dialog, 'textarea');
  let history: Message[] = [];
  let isWaiting = false;
  let hasAsked = false;

  // Text nodes, never HTML: neither the visitor nor the model can inject markup.
  const say = (kind: 'user' | 'assistant' | 'pending', text: string): HTMLElement => {
    const bubble = document.createElement('p');
    bubble.className = `msg msg-${kind}`;
    bubble.lang = guessLanguage(text);
    const speaker = document.createElement('span');
    speaker.className = 'sr-only';
    speaker.lang = 'en';
    speaker.textContent = `${kind === 'user' ? visitor : brain} `;
    bubble.append(speaker, ...splitLinks(text).map(toNode));
    log.append(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  };

  const send = async (question: string): Promise<void> => {
    if (isWaiting || !question) return;
    isWaiting = true;
    hasAsked = true;
    input.value = '';
    dialog.querySelector('[data-suggestions]')?.remove();
    const bubble = say('user', question);
    const pending = say('pending', thinking);

    const messages: Message[] = [...history, { role: 'user', content: question }];
    const answer = await ask(endpoint, messages.slice(1 - MAX_MESSAGES));
    pending.remove();
    isWaiting = false;
    if (answer === null) {
      // The failed question stays on screen but out of the history, so the next one starts clean.
      showFailure(dialog);
      return;
    }
    showStatus(dialog, 'online');
    history = [...messages, { role: 'assistant' as const, content: answer }].slice(-MAX_MESSAGES);
    say('assistant', answer);
    // A long answer is read from its beginning, so keep the question at the top of the window.
    log.scrollTop = bubble.offsetTop - log.offsetTop - 16;
  };

  form.addEventListener('submit', () => {
    void send(input.value.trim());
  });
  input.addEventListener('keydown', (event) => {
    // isComposing: Enter that only confirms an accent or IME character must not send.
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    form.requestSubmit();
  });
  for (const suggestion of queryAll('[data-suggestion]', dialog)) {
    suggestion.addEventListener('click', () => {
      input.focus();
      void send(suggestion.textContent?.trim() ?? '');
    });
  }
  for (const control of queryAll<HTMLButtonElement>('[data-needs-chat]', dialog)) {
    control.disabled = false;
  }
  followKeyboard(dialog);
  void isOnline(endpoint).then((online) => {
    // Once something was asked, its own result says more than this check.
    if (hasAsked) return;
    if (online) showStatus(dialog, 'online');
    else showFailure(dialog);
  });
}
