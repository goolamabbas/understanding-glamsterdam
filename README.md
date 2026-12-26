# Understanding Glamsterdam

[Open the interactive guide](https://goolamabbas.github.io/understanding-glamsterdam/)

Alice sends Ben 2 ETH. When can Ben spend it? Follow the same payment before and after Ethereum’s Glamsterdam upgrade. Compare delivery, check two dependent payments together, and see the fee for a first transfer and a repeat transfer.

## December 26, 2026 edition

The current guide lives in `site/index.html`. Its diagrams, controls and styles are self-contained. The page cites the protocol documents, test network observations and dated prices used for the fee illustration. The link preview uses `site/share.png`.

## November 29, 2026 archive

The [earlier guide](https://goolamabbas.github.io/understanding-glamsterdam/november.html), [EIP reference](https://goolamabbas.github.io/understanding-glamsterdam/eips.html) and [research method](https://goolamabbas.github.io/understanding-glamsterdam/method.html) retain their original historical context. The three Markdown files in `report/` supply those archive pages and downloads.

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
