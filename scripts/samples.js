// Draws the still examples shown in the README.
import { writeFileSync } from 'node:fs';
import { svg } from '../src/svg.js';

const samples = {
  open: ['NYSE', 'open', 'closes 16:00 ET'],
  lunch: ['SGX', 'lunch break', 'reopens 13:00 SGT'],
  closed: ['LSE', 'closed', 'opens Mon 08:00 GMT'],
  holiday: ['HKEX', 'holiday', 'opens Mon 09:30 HKT'],
  pre: ['Nasdaq', 'pre-market', 'opens 09:30 ET'],
};
for (const [name, [label, state, detail]] of Object.entries(samples)) {
  writeFileSync(new URL(`../samples/${name}.svg`, import.meta.url), svg(label, { state, detail }));
}
writeFileSync(new URL('../samples/short.svg', import.meta.url), svg('NYSE', { state: 'open', detail: 'closes 16:00 ET' }, false));
