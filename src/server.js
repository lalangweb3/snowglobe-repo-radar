import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { buildBrief, DEMO_ITEMS } from './agent.js';
import { discoverPineconeGateway, rerankItems } from './pinecone.js';

const port = process.env.PORT || 8080;
let cache = { at: 0, value: null };

async function brief() {
  if (cache.value && Date.now() - cache.at < 60000) return cache.value;
  let base = process.env.PINECONE_GATEWAY_BASE_URL || '';
  if (!base) { try { base = await discoverPineconeGateway(); } catch {} }
  let value;
  if (base) {
    try {
      const items = await rerankItems({ gatewayBase: base, items: DEMO_ITEMS });
      value = {
        mode: 'live-pinecone-connector',
        repo: 'seed items reranked live by Pinecone via Sprites connector (no GitHub connector)',
        ...buildBrief(items)
      };
    } catch (e) {
      value = {
        mode: 'demo',
        repo: 'demo data (Pinecone connector found but rerank failed)',
        pinecone_error: String(e.message || e),
        ...buildBrief(DEMO_ITEMS)
      };
    }
  } else {
    value = {
      mode: 'demo',
      repo: 'demo data (connect Pinecone connector to this Sprite to go live)',
      ...buildBrief(DEMO_ITEMS)
    };
  }
  cache = { at: Date.now(), value };
  return value;
}
createServer(async (req, res) => {
  try {
    if (req.url === '/api/brief') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify(await brief()));
    }
    if (req.url === '/healthz') { res.writeHead(200); return res.end('ok'); }
    const html = await readFile(new URL('../public/index.html', import.meta.url));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(html);
  } catch (e) {
    res.writeHead(500, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: String(e.message || e) }));
  }
}).listen(port, () => console.log(`Snowglobe Repo Radar on :${port}`));
