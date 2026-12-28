// Pinecone via Sprites connector gateway: the API key lives in the Fly
// organization, never on the Sprite. No Authorization header is sent by design.
// Sprites 2: http://sprite.internal/v1/gateway/pinecone/<connection_id>
// Sprites 1: https://api.sprites.dev/v1/gateway/pinecone/<connection_id>
// Discover the exact base inside the Sprite: sprite-env connectors find pinecone
const LIST_URLS = [
  'http://sprite.internal/v1/gateway/list',
  'https://api.sprites.dev/v1/gateway/list'
];

export async function discoverPineconeGateway(fetchImpl = fetch) {
  for (const url of LIST_URLS) {
    try {
      const res = await fetchImpl(url);
      if (!res.ok) continue;
      const data = await res.json();
      const pc = (data.connections || []).find(c => c.provider === 'pinecone');
      if (pc?.gateway_base_url) return pc.gateway_base_url;
    } catch { /* try next gateway */ }
  }
  return null;
}

function documentFor(item) {
  const labels = (item.labels || []).map(l => (typeof l === 'string' ? l : l.name || '')).join(', ');
  const ageDays = Math.max(0, Math.floor((Date.now() - Date.parse(item.updated_at)) / 86400000));
  return `${item.title}. Labels: ${labels || 'none'}. ` +
    `${item.assignee ? 'Assigned' : 'Unassigned'}. ` +
    `${item.pull_request ? 'Pull request' : 'Issue'}. ` +
    `Last updated ${ageDays} days ago. ${item.comments || 0} comments.`;
}

// Live semantic rerank through the Pinecone connector (hosted inference).
export async function rerankItems({ gatewayBase, items, fetchImpl = fetch }) {
  if (!gatewayBase) throw new Error('PINECONE_GATEWAY_BASE_URL not set');
  const res = await fetchImpl(`${gatewayBase.replace(/\/$/, '')}/rerank`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'x-pinecone-api-version': '2026-04'
    },
    body: JSON.stringify({
      model: 'bge-reranker-v2-m3',
      query: 'Most urgent repository work that will go cold first: stale, deadline, bug, security, unassigned',
      documents: items.map((item, index) => ({
        id: String(item.id ?? index),
        text: documentFor(item)
      })),
      rank_fields: ['text'],
      top_n: items.length,
      return_documents: false,
      parameters: { truncate: 'END' }
    })
  });
  if (!res.ok) {
    const detail = typeof res.text === 'function'
      ? (await res.text()).slice(0, 300)
      : '';
    throw new Error(`Pinecone connector gateway ${res.status}${detail ? `: ${detail}` : ''}`);
  }
  const data = await res.json();
  const rows = data.data || data.results || [];
  if (!rows.length) throw new Error('Pinecone rerank returned no results');
  return rows.map(r => ({
    ...items[r.index],
    pinecone_score: typeof r.score === 'number' ? Number(r.score.toFixed(4)) : r.score
  }));
}
