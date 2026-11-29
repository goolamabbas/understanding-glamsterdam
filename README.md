# Understanding Glamsterdam

A practical late-November 2026 guide to Ethereum's Glamsterdam network upgrade, researched and written inside a single AI application.

**Website:** https://goolamabbas.github.io/understanding-glamsterdam/

**Companion guide:** [Choose Your AI. Choose How It Searches.](https://goolamabbas.github.io/separate-intelligence-and-search/)

## What is in this site

- **`index.html` (Main Guide, ~11 min read):** Where Glamsterdam stands as of 29 November 2026 (Sepolia live, Hoodi rescheduled to 15 December 2026 after the seven-week EIP-8037/8038 audit pause, early-2027 mainnet outlook), how ePBS, Block-Level Access Lists, and gas repricing fit together, what the November audits found, role-by-role checklists, and common myths debunked.
- **`eips.html` (All 27 EIPs Reference):** Complete lookup table of all 20 Scheduled, 5 Networking, and 2 Informational EIPs tracked in EIP-7773, plus major exclusions moved to Hegotá.
- **`method.html` (How It Was Built):** Exact single-app workflow in Factory Droid Desktop with Gemini 4 Neon (High reasoning) and `multi-provider-research` (`v0.12.1`) routing 6 retrieval-only calls across 2 of 6 connected providers (Exa and the authenticated X API).

## Maintained sources

All three site pages and their downloadable Markdown editions are generated directly from:

- `report/glamsterdam-guide.md`
- `report/eip-reference.md`
- `report/research-method.md`

## Local preview

Requires Node.js 24 and Python 3.

```sh
npm ci --ignore-scripts
npm run build
npm run preview
```

Open `http://127.0.0.1:8765/`. `site/build.mjs` builds the static site into `_site/` with `marked` as its only build-time dependency, checks inputs for local paths or unintended `<del>` tags, and writes `source-manifest.json`.

## Deployment

Pushes to `main` trigger `.github/workflows/pages.yml`, which builds `_site/` with `npm ci --ignore-scripts && npm run build` and deploys to GitHub Pages.
