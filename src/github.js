// GitHub via Sprites connector gateway: the credential lives in the Fly org,
// never on the Sprite. No Authorization header is sent by design.
// Sprites 2: http://sprite.internal/v1/gateway/github/<connection_id>
// Sprites 1: https://api.sprites.dev/v1/gateway/github/<connection_id>
// Discover the exact base inside the Sprite: sprite-env connectors find github
export async function fetchIssues({ gatewayBase, owner, repo, fetchImpl = fetch }) {
  if (!gatewayBase) throw new Error('GITHUB_GATEWAY_BASE_URL not set');
  const url = `${gatewayBase.replace(/\/$/, '')}/repos/${owner}/${repo}/issues?state=open&per_page=50`;
  const res = await fetchImpl(url, { headers: { accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub connector gateway ${res.status}`);
  return res.json();
}
export async function discoverGateway(fetchImpl = fetch) {
  // Sprites 2 connector list endpoint, callable only from inside the Sprite.
  const res = await fetchImpl('http://sprite.internal/v1/gateway/list');
  if (!res.ok) throw new Error(`gateway list ${res.status}`);
  const data = await res.json();
  const gh = (data.connections || []).find(c => c.provider === 'github');
  return gh?.gateway_base_url || null;
}
