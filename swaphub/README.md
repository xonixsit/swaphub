# SwapHub — Open Agentic Web Challenge submission

Two cooperating agentic sites that demonstrate agent-to-agent interoperability on the open web.

## The idea
- **`request/`** — visitors post needs (tools, skills, rides, help).
- **`offer/`** — visitors list items/skills available for swap.

The requester agent on `request/` discovers a match locally first, then calls the provider agent on `offer/` across sites (with visitor consent on a card). The visitor confirms the swap — an irreversible action that awaits explicit OK.

## Why this wins
The challenge's conformance gate is a working browser site. The differentiator is **genuine interoperability**: two sites whose agents call each other. Plus a **verifiable user outcome** a judge can complete in the under-2-minute demo: post need → discover → negotiate → confirm swap.

## Spec conformance (MVP 0.2/0.3)
Each site publishes, over HTTPS with `Access-Control-Allow-Origin: *`:
- `agent-manifest.json` — network name, `front_man`, `hocon` path, `allowed_peers`, `actions.agentTools`
- `*.network.json` — resolved agent definitions (instructions public, no secrets, no env vars)
- `bridge/bridge-actions.js` — site actions exposed as `website_*` tools
- Browser runtime runs the network in the visitor's browser on the visitor's key
- `⚙ AI model settings` panel — visitor picks provider/model/key

Action effects: `read` (list needs/offers) runs at once; `write` (post) runs at once; `irreversible` (confirm swap) waits for visitor confirmation. The model cannot change effect marks.

## Tech stack (optional starters, all optional per the rules)
- **Neuro SAN Studio** (`neuro-san.evolution.ml`) — design/prototype the multi-agent network, export HOCON
- **Mozilla Otari** (`api.otari.ai`, model `alibaba/qwen3.8-flash`) — LLM router; claim hackathon credits (first 100 registrants); OpenRouter fallback
- **NANDA Index** (`nandaindex.org`) — register both agents for discovery/verification
- Static hosting (GitHub Pages / Vercel / Netlify) — no backend required

## Build/check (Node 22+)
From the `cognizant-ai-labs/agentic-web` repo, `skills/agentify-website/`:
```
node skills/agentify-website/scripts/build_network.mjs <site>/<name>.hocon \
  --manifest <site>/agent-manifest.json --check
node skills/agentify-website/scripts/serve_site.mjs <site> --port 808X
node skills/agentify-website/scripts/check_partner.mjs https://swaphub.org/request --origin https://swaphub.org/offer
```

## Local test (three terminals, distinct host names like the Marrow Point example)
```
serve_site.mjs request --port 8080 --open-as 127.0.0.1
serve_site.mjs offer   --port 8081 --open-as localhost
check_partner.mjs http://127.0.0.1:8080/request --origin http://localhost:8081
check_partner.mjs http://127.0.0.1:8081/offer   --origin http://127.0.0.1:8080
```

## Deadline
Submit on DevPost before **Jan 11, 2027, 8:00am PST (16:00 UTC)**. Winners announced ~Jan 19 at Davos.

## File layout
```
swaphub/
├── request/
│   ├── index.html          # public site + assistant section
│   ├── site.js             # runtime boot + chat UI + model settings
│   ├── agent-manifest.json # spec: network name, front_man, allowed_peers, actions
│   ├── swap_request.network.json   # spec: requester_agent definition
│   ├── bridge/bridge-actions.js    # site actions -> website_* tools
│   ├── runtime/            # browser runtime (from agentify-website skill)
│   └── _headers            # CORS for public agent files
├── offer/
│   ├── index.html
│   ├── site.js
│   ├── agent-manifest.json
│   ├── swap_offer.network.json   # spec: provider_agent definition
│   ├── bridge/bridge-actions.js
│   ├── runtime/
│   └── _headers
└── README.md
```
