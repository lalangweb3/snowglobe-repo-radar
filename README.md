# 🎄 Snowglobe Repo Radar

A personal agent for **Fly.io Hack-mas 2026** that lives on a Sprite and answers one question every morning: *what in my repo will go cold first?*

It scores work items by staleness, urgent/deadline labels, assignment and discussion heat, then reranks them **live through the Pinecone Sprites connector** (hosted `bge-reranker-v2-m3` inference) — the Pinecone API key stays in the Fly organization, never on the Sprite or in this repo. No GitHub connector is used. It serves a gloriously tacky ugly-sweater brief at `/` and JSON at `/api/brief`.

## Modes
- `live-pinecone-connector` — Pinecone connector discovered on the Sprite and rerank succeeded; each item carries a `pinecone_score`.
- `demo` — no Pinecone connector attached yet (or rerank failed); seed items with local scoring only. The brief says so honestly.

## Run locally (demo data)
```bash
npm start        # http://localhost:8080
npm test
```

## Run on a Sprite (live)
1. Create a Fly.io account and a Sprite (Free plan compute).
2. In the Fly dashboard: organization → **Sprites → Connectors** → add **Pinecone** (paste your Pinecone API key there; free Starter plan works, no card), scope it to this Sprite (e.g. name prefix `snowglobe-repo-radar`).
3. Inside the Sprite: `sprite-env connectors find pinecone` should report `match: connected`.
4. Clone this repo on the Sprite and run `PORT=8080 npm start` as a service. The agent auto-discovers the connector via `http://sprite.internal/v1/gateway/list` (Sprites 2) or `https://api.sprites.dev/v1/gateway/list` (Sprites 1); `PINECONE_GATEWAY_BASE_URL` can override discovery.
5. Make the Sprite URL public: `fly sprites config update -s <sprite> --url-auth public`.
6. Post the demo (X/Bluesky/LinkedIn/Reddit, tag @flydotio) and submit code + demo links before midnight PST, 1 Jan 2027.

## Scoring
Staleness up to 40 · urgent/bug/security label +35 · deadline/hackathon label +25 · unassigned +10 · active discussion +10 · PR +5. Score ≥ 60 = urgent. Pinecone rerank adds a semantic `pinecone_score` per item in live mode.

Built during Hack-mas (26 Dec 2026 – 1 Jan 2027). Zero dependencies, Node ≥ 20.
