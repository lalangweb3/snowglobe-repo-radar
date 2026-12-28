import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { buildBrief, DEMO_ITEMS } from './agent.js';
import { fetchIssues, discoverGateway } from './github.js';

const port = process.env.PORT || 8080;
async function brief() {
  const owner = process.env.GITHUB_OWNER || 'lalangweb3';
  const repo = process.env.GITHUB_REPO || '';
  let base = process.env.GITHUB_GATEWAY_BASE_URL || '';
  if (!base && repo) { try { base = await discoverGateway(); } catch {} }
  if (base && repo) {
    const items = await fetchIssues({ gatewayBase: base, owner, repo });
    return { mode: 'live-github-connector', repo: `${owner}/${repo}`, ...buildBrief(items) };
  }
  return { mode: 'demo', repo: 'demo data (set GITHUB_REPO + connect GitHub connector on the Sprite)', ...buildBrief(DEMO_ITEMS) };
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
