# 🎄 Snowglobe Repo Radar

A personal agent for **Fly.io Hack-mas 2026** that lives on a Sprite and answers one question every morning: *what in my GitHub will go cold first?*

It reads open issues/PRs through the **GitHub Sprites connector** — the OAuth credential stays in the Fly organization, never on the Sprite — scores each item by staleness, urgent/deadline labels, assignment and discussion heat, and serves a gloriously tacky ugly-sweater brief.

## Why this connector
GitHub connects over OAuth for free, the account already exists, and the gateway is deny-by-default with per-Sprite access policies and path allowlists, so this agent can be scoped to read-only issue paths. No API key is ever written to the Sprite or this repo.

## Run locally (demo data)
```bash
npm start        # http://localhost:8080
npm test
```

## Run on a Sprite (live)
1. Create a Fly.io account and a Sprite (Free plan compute).
2. In the Fly dashboard: organization → **Connectors** → connect **GitHub** (OAuth), grant this Sprite access, allow read paths for issues.
3. Inside the Sprite: `sprite-env connectors find github` to confirm `match: connected` and get `gateway_base_url`.
4. Clone this repo on the Sprite, then:
   ```bash
   GITHUB_OWNER=lalangweb3 GITHUB_REPO=<repo> \
   GITHUB_GATEWAY_BASE_URL=<gateway_base_url from step 3> \
   PORT=8080 npm start
   ```
   If `GITHUB_GATEWAY_BASE_URL` is omitted, the agent auto-discovers it via `http://sprite.internal/v1/gateway/list` (Sprites 2).
5. Make the Sprite URL public: `fly sprites config update -s <sprite> --url-auth public`.
6. Post the demo (X/Bluesky/LinkedIn/Reddit, tag @flydotio) and submit code + demo links before midnight PST, 1 Jan 2027.

## Scoring
Staleness up to 40 · urgent/bug/security label +35 · deadline/hackathon label +25 · unassigned +10 · active discussion +10 · PR +5. Score ≥ 60 = urgent.

Built during Hack-mas (26 Dec 2026 – 1 Jan 2027). Zero dependencies, Node ≥ 20.
