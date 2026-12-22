/**
 * Asks every question in questions.json and writes the answers to eval/results/ to be read by hand:
 * no wrong fact about the owner is acceptable, and at least 90% of the "fact" ones must be answered.
 *
 * Usage, with `npm run dev` running here and in the site's folder:
 *   node eval/run.mjs <name of the model, for the file name> [6,31 = only these questions]
 *
 * Each full run uses about half of the free daily allowance.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const SERVICE = process.env.SERVICE ?? 'http://localhost:8787';
const ORIGIN = process.env.ORIGIN ?? 'http://localhost:4321';
const AT_ONCE = 4;

const name = process.argv[2] ?? 'model';
const only = process.argv[3]?.split(',').map(Number);
const all = JSON.parse(await readFile(new URL('./questions.json', import.meta.url), 'utf8'));
const questions = only ? only.map((number) => all[number - 1]) : all;

async function ask(question) {
  const startedAt = performance.now();
  const response = await fetch(SERVICE, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: question.ask }] }),
  });
  const { answer, error } = await response.json();
  const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  return { ...question, answer: answer ?? `FAILED: ${error}`, seconds, failed: !answer };
}

const results = [];
for (let i = 0; i < questions.length; i += AT_ONCE) {
  results.push(...(await Promise.all(questions.slice(i, i + AT_ONCE).map(ask))));
}
const report = results.map(
  ({ kind, ask, expect, answer, seconds }, i) =>
    `## ${i + 1}. ${ask}\n\n*${kind}, ${seconds} s. Expected: ${expect}*\n\n${answer}\n`,
);
const folder = new URL('./results/', import.meta.url);
await mkdir(folder, { recursive: true });
await writeFile(new URL(`${name}.md`, folder), `# ${name}\n\n${report.join('\n')}`);
console.log(`${results.length} asked, ${results.filter((r) => r.failed).length} failed`);
