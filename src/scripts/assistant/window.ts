import type { AssistantStatus } from '~/content/types';

/** Updates the dot and the words at the top of the chat window. */
export function showStatus(dialog: HTMLDialogElement, status: AssistantStatus): void {
  const label = dialog.querySelector<HTMLElement>('[data-status-label]');
  if (!label || dialog.dataset.status === status) return;
  dialog.dataset.status = status;
  label.textContent = label.dataset[status] ?? '';
}

/** Adds the "offline, send an email" message to the conversation and marks the brain offline. */
export function showFailure(dialog: HTMLDialogElement): void {
  showStatus(dialog, 'offline');
  const failure = dialog.querySelector<HTMLTemplateElement>('[data-failure]');
  const log = dialog.querySelector('[data-log]');
  if (!failure || !log) return;
  log.append(failure.content.cloneNode(true));
  log.scrollTop = log.scrollHeight;
}
