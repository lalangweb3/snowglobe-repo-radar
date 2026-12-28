import { test } from 'node:test';
import assert from 'node:assert';
import { buildBrief, DEMO_ITEMS } from '../src/agent.js';
import { discoverPineconeGateway, rerankItems } from '../src/pinecone.js';

test('deadline item ranks first and is urgent', () => {
  const b = buildBrief(DEMO_ITEMS);
  assert.match(b.top[0].title, /Hack-mas/);
  assert.ok(b.urgent >= 1);
});
test('empty list is calm', () => assert.match(buildBrief([]).verdict, /calm/));
test('pinecone rerank sends no Authorization header and merges scores', async () => {
  let seen;
  const fake = async (url, opts) => {
    seen = { url, opts };
    return { ok: true, json: async () => ({ data: [{ index: 0, score: 0.91234 }, { index: 1, score: 0.5 }] }) };
  };
  const out = await rerankItems({
    gatewayBase: 'http://sprite.internal/v1/gateway/pinecone/conn_x',
    items: DEMO_ITEMS.slice(0, 2),
    fetchImpl: fake
  });
  assert.match(seen.url, /gateway\/pinecone\/conn_x\/rerank$/);
  assert.equal(seen.opts.headers.authorization, undefined);
  assert.equal(seen.opts.headers['x-pinecone-api-version'], '2026-04');
  const body = JSON.parse(seen.opts.body);
  assert.equal(body.model, 'bge-reranker-v2-m3');
  assert.equal(typeof body.documents[0].text, 'string');
  assert.deepEqual(body.rank_fields, ['text']);
  assert.equal(out[0].pinecone_score, 0.9123);
});
test('discovery picks the pinecone connection', async () => {
  const fake = async () => ({
    ok: true,
    json: async () => ({ connections: [
      { provider: 'openrouter', gateway_base_url: 'http://x/openrouter/1' },
      { provider: 'pinecone', gateway_base_url: 'http://x/pinecone/2' }
    ] })
  });
  assert.equal(await discoverPineconeGateway(fake), 'http://x/pinecone/2');
});
test('discovery returns null when pinecone is not connected', async () => {
  const fake = async () => ({ ok: true, json: async () => ({ connections: [] }) });
  assert.equal(await discoverPineconeGateway(fake), null);
});
