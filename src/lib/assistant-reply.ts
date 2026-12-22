/**
 * The answer inside a reply from the assistant service, or null when there is none to show. The
 * service is outside this site, so its reply is never trusted to have the right shape.
 *
 * @param body the parsed JSON body, whatever it turned out to be
 * @example readAnswer({ answer: ' He built Rabit. ' }) // 'He built Rabit.'
 * @example readAnswer({ error: 'limit' }) // null
 */
export function readAnswer(body: unknown): string | null {
  if (typeof body !== 'object' || body === null || !('answer' in body)) return null;
  const { answer } = body;
  if (typeof answer !== 'string') return null;
  return answer.trim() || null;
}
