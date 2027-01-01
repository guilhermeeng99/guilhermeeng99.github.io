import { showFailure } from './assistant/window';

const SEEN_KEY = 'assistant-opened';

/** The button shakes to be noticed; once the chat was opened, it rests for the whole visit. */
function restWhenSeen(button: HTMLElement): void {
  const rest = (): void => button.classList.remove('is-calling');
  button.addEventListener('click', () => {
    rest();
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Storage blocked: it only rests on this page.
    }
  });
  try {
    if (sessionStorage.getItem(SEEN_KEY)) rest();
  } catch {
    // Storage blocked: same as a first visit.
  }
}

/** Closes on the X or on a press outside, but not when a text selection merely ends outside. */
function initClosing(dialog: HTMLDialogElement): void {
  let pressed: EventTarget | null = null;
  dialog.addEventListener('pointerdown', (event) => {
    pressed = event.target;
  });
  dialog.addEventListener('click', (event) => {
    const target = event.target as Element;
    // The dialog has no padding, so a click on the element itself is a click on the backdrop.
    const isOutside = target === dialog && pressed === dialog;
    if (isOutside || target.closest('[data-close]')) dialog.close();
  });
}

/** Over the window the wheel moves the conversation or the text field, never the page behind. */
function keepWheelInside(dialog: HTMLDialogElement): void {
  const onWheel = (event: WheelEvent): void => {
    const target = event.target as Element;
    if (target === dialog) return;
    const area = target.closest('[data-scrolls]');
    if (!area || area.scrollHeight <= area.clientHeight) event.preventDefault();
  };
  dialog.addEventListener('wheel', onWheel, { passive: false });
}

/**
 * Enter sends and Shift+Enter breaks the line, from the moment the window opens. A question sent
 * while the conversation is still downloading waits in the field, so it is not lost. Returns what
 * sends it, to be called once the conversation is running.
 */
function initSending(dialog: HTMLDialogElement): () => void {
  const form = dialog.querySelector('form');
  const input = dialog.querySelector('textarea');
  if (!form || !input) return () => {};
  let sent: string | null = null;
  form.addEventListener('submit', (event) => {
    // Without this, the browser would submit the form itself and reload the page.
    event.preventDefault();
    sent = input.value;
  });
  input.addEventListener('keydown', (event) => {
    // isComposing: Enter that only confirms an accent or IME character must not send.
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    form.requestSubmit();
  });
  return () => {
    // Changed since then: the visitor is still writing, and the next Enter sends it all.
    if (input.value === sent) form.requestSubmit();
  };
}

/**
 * Opens and closes the chat window. The conversation itself is a separate chunk fetched on the
 * first open, so visitors who never use the chat download only these few lines and never contact
 * the service. If the chunk fails to load, the window shows the email instead.
 */
export function initAssistant(): void {
  const button = document.getElementById('assistantBtn');
  const dialog = document.querySelector<HTMLDialogElement>('#assistant');
  if (!button || !dialog) return;

  const sendEarlyQuestion = initSending(dialog);
  let started = false;
  button.addEventListener('click', () => {
    dialog.showModal();
    if (started) return;
    started = true;
    import('./assistant/chat')
      .then(({ startChat }) => {
        startChat(dialog);
        sendEarlyQuestion();
      })
      .catch((error: unknown) => {
        console.error(error);
        showFailure(dialog);
      });
  });
  restWhenSeen(button);
  initClosing(dialog);
  keepWheelInside(dialog);
}
