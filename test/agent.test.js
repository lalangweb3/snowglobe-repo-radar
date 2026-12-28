import { test } from 'node:test';
import assert from 'node:assert';
import { buildBrief, DEMO_ITEMS } from '../src/agent.js';
import { fetchIssues } from '../src/github.js';

test('deadline item ranks first and is urgent', () => {
  const b = buildBrief(DEMO_ITEMS);
  assert.match(b.top[0].title, /Hack-mas/);
  assert.ok(b.urgent >= 1);
});
test('empty list is calm', () => assert.match(buildBrief([]).verdict, /calm/));
test('gateway call sends no Authorization header', async () => {
  let seen;
  const fake = async (url, opts) => { seen = { url, opts }; return { ok: true, json: async () => [] }; };
  await fetchIssues({ gatewayBase: 'http://sprite.internal/v1/gateway/github/conn_x', owner: 'lalangweb3', repo: 'seamline', fetchImpl: fake });
  assert.match(seen.url, /repos\/lalangweb3\/seamline\/issues/);
  assert.equal(seen.opts.headers.authorization, undefined);
});
