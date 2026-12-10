import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BADGES, handle } from '../src/index.js';
import { status } from '../src/status.js';
import { svg } from '../src/svg.js';

// A copy of the published file from 10 December 2026.
const data = JSON.parse(readFileSync(new URL('./sessions.json', import.meta.url)));
const at = (iso) => Date.parse(iso) / 1000;
const say = (id, iso) => {
  const s = status(data.exchanges.find((e) => e.id === id), at(iso), data.valid_from);
  return [s.state, s.detail].filter(Boolean).join(' · ');
};

const cases = [
  ['XNYS', '2026-12-10T10:00-05:00', 'open · closes 16:00 ET', 'normal day'],
  ['XNYS', '2026-12-10T09:30-05:00', 'open · closes 16:00 ET', 'at the opening bell'],
  ['XNYS', '2026-12-10T16:00-05:00', 'after hours · opens Fri 09:30 ET', 'at the closing bell'],
  ['XNYS', '2026-12-10T08:00-05:00', 'pre-market · opens 09:30 ET', 'pre-market'],
  ['XNYS', '2026-12-12T12:00-05:00', 'closed · opens Mon 09:30 ET', 'weekend'],
  ['XNYS', '2026-12-24T12:59-05:00', 'open · closes 13:00 ET', 'early close'],
  ['XNYS', '2026-12-25T12:00-05:00', 'holiday · opens Mon 09:30 ET', 'Christmas'],
  ['XNYS', '2027-07-01T10:00-04:00', 'open · closes 16:00 ET', 'summer time'],
  ['XSES', '2026-12-10T10:00+08:00', 'open · closes 17:00 SGT', 'final close, not lunch'],
  ['XSES', '2026-12-10T12:30+08:00', 'lunch break · reopens 13:00 SGT', 'lunch'],
  ['XSES', '2026-12-24T11:00+08:00', 'open · closes 12:00 SGT', 'half day'],
  ['XSES', '2026-12-24T12:30+08:00', 'closed · opens Mon 09:00 SGT', 'no lunch break on a half day'],
  ['XHKG', '2026-12-10T12:30+08:00', 'lunch break · reopens 13:00 HKT', 'lunch'],
  ['XTKS', '2026-12-10T10:00+09:00', 'open · closes 15:30 JST', 'normal day'],
  ['XTKS', '2026-12-30T18:00+09:00', 'closed · opens Mon 09:00 JST', 'before a run of holidays'],
  ['XLON', '2026-12-10T10:00+00:00', 'open · closes 16:30 GMT', 'winter'],
  ['XLON', '2027-07-01T10:00+01:00', 'open · closes 16:30 BST', 'summer time'],
  ['XETR', '2027-07-01T10:00+02:00', 'open · closes 17:30 CEST', 'summer time'],
  ['XNYS', '2029-01-01T10:00-05:00', 'unknown', 'after the calendar runs out'],
  ['XNYS', '2020-01-01T10:00-05:00', 'unknown', 'before the calendar starts'],
];
for (const [id, iso, expected, why] of cases) test(`${id} ${why}`, () => assert.equal(say(id, iso), expected));

test('every five minutes of a month agrees with the intervals', () => {
  for (const e of data.exchanges) {
    for (let t = at('2026-12-10T00:00Z'); t < at('2027-01-10T00:00Z'); t += 300) {
      const regular = e.intervals.some(([a, b, k]) => k === 'regular' && a <= t && t < b);
      const s = status(e, t, data.valid_from);
      assert.equal(s.state === 'open', regular, `${e.id} at ${t}`);
      assert.ok(s.until > t);
    }
  }
});

test('text is escaped', () => assert.doesNotMatch(svg('<script>&"', { state: 'open', detail: '' }), /<script>/));

const get = (path, now, url, method = 'GET') =>
  handle(new Request(`https://gvdb.dev${path}`, { method }), { DATA_URL: url }, now);

test('requests', async (t) => {
  const now = at('2026-12-10T10:00-05:00');
  let fetches = 0;
  t.mock.method(console, 'error', () => {});
  const stub = t.mock.method(globalThis, 'fetch', async () => { fetches++; return Response.json(data); });

  for (const name of Object.keys(BADGES)) {
    const r = await get(`/badge/${name}.svg`, now, 'a');
    assert.equal(r.status, 200);
    assert.match(r.headers.get('content-type'), /svg/);
    assert.doesNotMatch(await r.text(), /unknown/);
  }
  assert.equal(fetches, 1, 'the sessions file is fetched once');

  assert.match(await (await get('/badge/NYSE.svg', now, 'a')).text(), />open · closes 16:00 ET</);
  assert.match(await (await get('/badge/nyse.svg?times=off', now, 'a')).text(), />open</);
  assert.equal((await get('/badge/nyse.svg', now, 'a')).headers.get('cache-control'), 'public, max-age=300');
  assert.equal((await get('/badge/nyse.svg', at('2026-12-10T15:59:30-05:00'), 'a')).headers.get('cache-control'), 'public, max-age=30');
  assert.equal((await get('/badge/constructor.svg', now, 'a')).status, 404);
  assert.equal((await get('/badge/', now, 'a')).status, 404);
  assert.equal((await get('/badge/nyse.svg', now, 'a', 'POST')).status, 405);

  stub.mock.mockImplementation(async () => new Response('', { status: 500 }));
  assert.match(await (await get('/badge/nyse.svg', now + 90000, 'a')).text(), /open/, 'the last good copy is kept');
  const down = await get('/badge/nyse.svg', now, 'b');
  assert.equal(down.status, 200);
  assert.match(await down.text(), />unknown</);
  assert.equal(down.headers.get('cache-control'), 'public, max-age=60');

  stub.mock.mockImplementation(async () => Response.json({ ...data, schema: 2 }));
  assert.match(await (await get('/badge/nyse.svg', now, 'c')).text(), />unknown</, 'an unknown schema is not guessed at');
});
