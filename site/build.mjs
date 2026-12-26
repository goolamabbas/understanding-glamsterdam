import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Marked } from 'marked';

const root = new URL('../', import.meta.url);
const out = new URL('_site/', root);
const SITE_BASE = 'https://goolamabbas.github.io/understanding-glamsterdam/';
const SNAPSHOT_DATE = '29 November 2026';

const read = (path) => readFile(new URL(path, root), 'utf8');
const escapeHtml = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]*>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

function checkPrivacy(text, name) {
  const localPath = /(?:\/Users\/|\/home\/|\/private\/|\/tmp\/|file:\/\/|[A-Za-z]:\\Users\\|~\/)/i;
  if (localPath.test(text)) {
    throw new Error(`Privacy check failed for ${name}: local filesystem path detected.`);
  }
}

const sources = [
  'report/glamsterdam-guide.md',
  'report/eip-reference.md',
  'report/research-method.md',
];

const sourceText = {};
for (const path of sources) {
  const text = await read(path);
  checkPrivacy(text, path);
  sourceText[path] = text;
}

function renderMarkdown(markdown) {
  const headings = [];
  const counts = new Map();

  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens);
        const base = slug(text);
        const n = counts.get(base) || 0;
        counts.set(base, n + 1);
        const id = base + (n ? `-${n}` : '');
        headings.push({ depth, text, id });
        return `<h${depth} id="${id}">${text}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const label = this.parser.parseInline(tokens);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        const isExternal = /^https?:\/\//i.test(href) && !href.startsWith(SITE_BASE);
        if (isExternal) {
          return `<a href="${escapeHtml(href)}"${titleAttr} target="_blank" rel="noopener noreferrer">${label}<span class="ext-arrow" aria-hidden="true">&#x2197;</span><span class="sr-only"> (opens in a new tab)</span></a>`;
        }
        return `<a href="${escapeHtml(href)}"${titleAttr}>${label}</a>`;
      },
      html({ text }) {
        return escapeHtml(text);
      },
    },
  });

  const html = marked
    .parse(markdown)
    .replace(
      /<table>/g,
      '<div class="table-wrap" role="region" aria-label="Scrollable data table" tabindex="0"><table>'
    )
    .replace(/<\/table>/g, '</table></div>');

  if (/<del>/i.test(html)) {
    throw new Error('Unexpected <del> strikethrough tag generated in HTML. Check Markdown for paired tildes.');
  }

  return { html, headings };
}

function visibleWordCount(html) {
  const visible = html
    .replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return visible ? visible.split(' ').filter(Boolean).length : 0;
}

function shell({ title, body, active, description, page = active }) {
  const canonical = `${SITE_BASE}${page === 'index' ? '' : `${page}.html`}`;
  const navItems = [
    ['index', 'index.html', 'Current guide'],
    ['november', 'november.html', 'November guide'],
    ['eips', 'eips.html', 'EIP Reference'],
    ['method', 'method.html', 'How It Was Built'],
  ];

  const navHtml = navItems
    .map(
      ([key, href, label]) =>
        `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} · Understanding Glamsterdam</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)} · Understanding Glamsterdam">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<meta name="robots" content="noindex,follow">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header>
  <a class="brand" href="index.html"><img src="favicon.svg" width="28" height="28" alt="">Understanding Glamsterdam</a>
  <nav aria-label="Main navigation">${navHtml}</nav>
</header>
<main id="main">
<p class="intro-links"><strong>Archive · ${SNAPSHOT_DATE}</strong> · <a href="index.html">Read the current interactive guide →</a></p>
${body}
</main>
<footer>
  <span>Understanding Glamsterdam · Researched ${SNAPSHOT_DATE} in Factory Droid Desktop with Gemini 4 Neon (High reasoning)</span>
  <div class="footer-links">
    <a href="eips.html">27-EIP Reference →</a>
    <a href="method.html">How it was built →</a>
    <a href="https://goolamabbas.github.io/separate-intelligence-and-search/" target="_blank" rel="noopener noreferrer">Separate Intelligence &amp; Search<span class="ext-arrow" aria-hidden="true">&#x2197;</span><span class="sr-only"> (opens in a new tab)</span></a>
  </div>
</footer>
</body>
</html>
`;
}

// Clean output directory before building
await rm(out, { recursive: true, force: true });
await mkdir(new URL('downloads/', out), { recursive: true });

// Keep the dated guide and its original reference material together.
const guideMd = sourceText['report/glamsterdam-guide.md'];
const guide = renderMarkdown(guideMd);
const guideWords = visibleWordCount(guide.html);
const guideMinutes = Math.max(1, Math.round(guideWords / 220));
const guideToc = guide.headings
  .filter((h) => h.depth === 2)
  .map((h) => `<a href="#${h.id}">${h.text}</a>`)
  .join('');

const indexBody = `
<section class="hero">
  <div class="hero-main">
    <p class="eyebrow">ETHEREUM PROTOCOL GUIDE · UPDATED ${SNAPSHOT_DATE.toUpperCase()}</p>
    <h1>Understanding<br><em>Glamsterdam.</em></h1>
    <p class="lead">Ethereum’s biggest protocol upgrade yet is built to triple Layer-1 block capacity, and it nearly stalled over how repricing storage affects live smart contracts.</p>
    <p class="hero-copy">Live on Sepolia, rescheduled for the Hoodi testnet on 15 December 2026, and heading toward an early-2027 mainnet launch. Read what actually changes for users, developers, validators, and rollups, why gas repricing triggered a seven-week audit pause, and what you need to check before mainnet.</p>
    <div class="actions">
      <a class="button" href="#where-glamsterdam-stands-today">Read the ${guideMinutes}-minute guide <span aria-hidden="true">↓</span></a>
      <a class="text-link" href="eips.html">Browse all 27 EIPs →</a>
    </div>
  </div>
  <div class="illustration" aria-hidden="true">
    <div class="orb"></div>
    <svg viewBox="0 0 300 340"><path d="M150 24 65 171 150 218 235 171Z" fill="#9fbeb7"/><path d="M150 24v194l85-47Z" fill="#356959"/><path d="m65 185 85 133 85-133-85 49Z" fill="#abc6bb"/><path d="M150 234v84l85-133Z" fill="#386e60"/><path d="m65 171 85-37 85 37-85 47Z" fill="#1d5148" fill-opacity=".6"/></svg>
    <span class="art-label">Amsterdam + Gloas</span>
  </div>
</section>

<div class="status-strip" aria-label="Current upgrade status">
  <div class="status-item"><span class="status-kicker">Sepolia</span><strong>Live since 6 Oct 2026</strong><span>Tested up to 200M gas</span></div>
  <div class="status-item"><span class="status-kicker">Hoodi Testnet</span><strong>Target: 15 Dec 2026</strong><span>19:12 UTC · epoch 143,616</span></div>
  <div class="status-item"><span class="status-kicker">Ethereum Mainnet</span><strong>Early 2027 (TBD)</strong><span>Mid-Jan earliest, not yet set</span></div>
  <div class="status-item"><span class="status-kicker">EIP-7773 Scope</span><strong>27 EIPs tracked</strong><span>20 scheduled · 5 net · 2 info</span></div>
</div>

<section class="guide-shell">
  <div class="reading-layout">
    <aside class="toc">
      <details open>
        <summary>IN THIS GUIDE (${guideMinutes} MIN)</summary>
        <nav aria-label="Guide sections">${guideToc}</nav>
      </details>
      <div class="toc-links">
        <a href="eips.html">Full 27-EIP Reference →</a>
        <a href="method.html">How this was researched →</a>
        <a href="downloads/glamsterdam-guide.md" download>Download Markdown ↓</a>
      </div>
    </aside>
    <article class="prose">
      ${guide.html}
      <p class="end-link"><a href="#main">Back to top ↑</a></p>
    </article>
  </div>
</section>

<section class="research-feature" id="how-researched">
  <div>
    <p class="eyebrow">HOW THIS GUIDE WAS RESEARCHED</p>
    <h2>One AI app. One model.<br>Two retrieval providers.</h2>
    <p>Instead of stitching together multiple AI subscriptions or relying on generic built-in web snippets, this report was researched and written inside <strong>Factory Droid Desktop</strong> (an app that runs both open-weight and frontier models) using <strong>Gemini 4 Neon (High reasoning)</strong> and the free <a class="companion-link" href="https://github.com/goolamabbas/multi-provider-research" target="_blank" rel="noopener noreferrer">multi-provider-research<span class="ext-arrow" aria-hidden="true">&#x2197;</span><span class="sr-only"> (opens in a new tab)</span></a> skill (<code>v0.12.1</code>).</p>
    <p>The skill routed just <strong>6 retrieval-only calls</strong> across <strong>Exa</strong> and the <strong>authenticated X API</strong>, skipping four other connected providers once primary specs, PDFs, ACD call records, and core-developer posts were complete, with zero provider-written prose.</p>
    <div class="actions">
      <a class="button light" href="method.html">See the sources &amp; call ledger →</a>
      <a class="companion-link" href="https://goolamabbas.github.io/separate-intelligence-and-search/" target="_blank" rel="noopener noreferrer">Try this in your own AI app<span class="ext-arrow" aria-hidden="true">&#x2197;</span><span class="sr-only"> (opens in a new tab)</span></a>
    </div>
  </div>
  <div class="pipeline" aria-label="Single-application research workflow">
    <div><small>1 · ROUTE RETRIEVAL (MULTI-PROVIDER-RESEARCH v0.12.1)</small><p>Exa · Authenticated X</p><span class="pipeline-detail">6 retrieval-only calls · 2 of 6 connected providers</span></div>
    <span class="flow-arrow" aria-hidden="true">↓</span>
    <div><small>2 · SYNTHESIZE IN ONE APPLICATION</small><p><strong>Gemini 4 Neon</strong> <span class="harness-label">High reasoning</span></p><span class="pipeline-detail">Inside Factory Droid Desktop (supports open-weight &amp; frontier models)</span></div>
    <p class="pipeline-note">Primary specs, ChainSecurity PDF, EF blog, ACD records, Devcon 8 transcript, and core-dev X posts retrieved on ${SNAPSHOT_DATE}.</p>
  </div>
</section>

<section class="section go-deeper">
  <div class="section-heading">
    <p class="eyebrow">GO DEEPER</p>
    <h2>Reference specifications and full provenance.</h2>
  </div>
  <div class="cards two-col">
    <a class="card" href="eips.html">
      <span class="number">01 / COMPLETE EIP REFERENCE</span>
      <h3>All 27 Glamsterdam EIPs, grouped by job.</h3>
      <p>Every Scheduled, Networking, and Informational proposal in EIP-7773 with direct links to official specifications, plus major exclusions moved to Hegotá.</p>
      <span class="card-link">Open the EIP Reference →</span>
    </a>
    <a class="card" href="method.html">
      <span class="number">02 / RESEARCH METHOD</span>
      <h3>Exact retrieval ledger, sources, and limits.</h3>
      <p>How one app, one model, and just two providers (Exa and X) produced a primary-source protocol guide in six retrieval calls, and what traps retrieval caught.</p>
      <span class="card-link">Read how this was built →</span>
    </a>
  </div>
</section>
`;

await writeFile(
  new URL('november.html', out),
  shell({
    title: 'November 2026 archive',
    body: indexBody,
    active: 'november',
    description:
      'A practical late-November 2026 guide to Ethereum’s Glamsterdam upgrade: Sepolia and Hoodi status, ePBS, BALs, gas repricing, the November contract audits, and role-by-role checklists.',
  })
);

// Keep incoming deep links to the November edition working.
const current = await read('site/index.html');
checkPrivacy(current, 'site/index.html');
if (/private offline prototype|<del>/i.test(current)) {
  throw new Error('Unexpected draft label or deletion in the public guide.');
}
const archiveIds = [...indexBody.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
const legacyLinks = `<script>
    if (${JSON.stringify(archiveIds)}.includes(location.hash.slice(1))) {
      location.replace('november.html' + location.hash);
    }
  </script>`;
await writeFile(new URL('index.html', out), current.replace('</head>', legacyLinks + '\n</head>'));

// 2. Per-EIP Reference Page (eips.html)
const eipsMd = sourceText['report/eip-reference.md'];
const eips = renderMarkdown(eipsMd);
const eipsToc = eips.headings
  .filter((h) => h.depth === 2)
  .map((h) => `<a href="#${h.id}">${h.text}</a>`)
  .join('');

const eipsBody = `
<div class="page-intro">
  <p class="eyebrow">SPECIFICATION REFERENCE · EIP-7773 AS OF ${SNAPSHOT_DATE.toUpperCase()}</p>
  <h1>All 27 Glamsterdam EIPs.</h1>
  <p class="lead">Every Scheduled, Networking, and Informational proposal tracked in EIP-7773, kept outside the main guide for quick technical lookup.</p>
  <p class="intro-links"><a href="index.html">← Back to the main guide</a> · <a href="downloads/eip-reference.md" download>Download Markdown ↓</a></p>
</div>
<div class="reading-layout">
  <aside class="toc">
    <details open>
      <summary>EIP GROUPS</summary>
      <nav aria-label="EIP groups">${eipsToc}</nav>
    </details>
    <div class="toc-links">
      <a href="index.html">← Back to main guide</a>
      <a href="method.html">How this was researched →</a>
    </div>
  </aside>
  <article class="prose prose-wide">
    ${eips.html}
    <p class="end-link"><a href="index.html">← Back to the main guide</a> · <a href="#main">Back to top ↑</a></p>
  </article>
</div>
`;

await writeFile(
  new URL('eips.html', out),
  shell({
    title: 'All 27 Glamsterdam EIPs',
    body: eipsBody,
    active: 'eips',
    description:
      'Complete reference for all 27 EIPs tracked in EIP-7773 for Ethereum’s Glamsterdam upgrade as of 29 November 2026: 20 scheduled, 5 networking, and 2 informational.',
  })
);

// 3. Research Method Page (method.html)
const methodMd = sourceText['report/research-method.md'];
const method = renderMarkdown(methodMd);
const methodToc = method.headings
  .filter((h) => h.depth === 2)
  .map((h) => `<a href="#${h.id}">${h.text}</a>`)
  .join('');

const methodBody = `
<div class="page-intro">
  <p class="eyebrow">HOW THIS REPORT WAS BUILT · ${SNAPSHOT_DATE.toUpperCase()}</p>
  <h1>One AI app, one model, <em>targeted retrieval.</em></h1>
  <p class="lead">How Gemini 4 Neon (High reasoning) inside Factory Droid Desktop researched and synthesized this guide using the multi-provider-research skill.</p>
  <p class="intro-links"><a href="index.html">← Back to the main guide</a> · <a href="eips.html">Browse all 27 EIPs →</a></p>
</div>
<div class="reading-layout">
  <aside class="toc">
    <details open>
      <summary>SECTIONS</summary>
      <nav aria-label="Method sections">${methodToc}</nav>
    </details>
    <div class="toc-links">
      <a href="index.html">← Back to main guide</a>
      <a href="eips.html">27-EIP Reference →</a>
    </div>
  </aside>
  <article class="prose prose-wide">
    ${method.html}
    <p class="end-link"><a href="index.html">← Back to the main guide</a> · <a href="#main">Back to top ↑</a></p>
  </article>
</div>
`;

await writeFile(
  new URL('method.html', out),
  shell({
    title: 'How this guide was researched',
    body: methodBody,
    active: 'method',
    description:
      'How Understanding Glamsterdam was researched in one AI application (Factory Droid Desktop) with Gemini 4 Neon (High reasoning) and multi-provider-research v0.12.1 across Exa and authenticated X.',
  })
);

// Copy static assets & downloads
const manifest = [{
  file: 'index.html',
  source: 'site/index.html',
  words: visibleWordCount(current.split('<body>')[1].split('<script>')[0]),
  sha256: createHash('sha256').update(current).digest('hex'),
}];
const renderedByPath = {
  'report/glamsterdam-guide.md': guide.html,
  'report/eip-reference.md': eips.html,
  'report/research-method.md': method.html,
};
for (const path of sources) {
  const filename = path.split('/').pop();
  await copyFile(new URL(path, root), new URL(`downloads/${filename}`, out));
  manifest.push({
    file: filename,
    source: path,
    words: visibleWordCount(renderedByPath[path]),
    sha256: createHash('sha256').update(sourceText[path]).digest('hex'),
  });
}

for (const file of ['styles.css', 'favicon.svg', 'share.png']) {
  await copyFile(new URL(`site/${file}`, root), new URL(file, out));
}
await writeFile(new URL('.nojekyll', out), '');
await writeFile(new URL('source-manifest.json', out), JSON.stringify(manifest, null, 2) + '\n');

console.log(
  `Built 4 pages (index.html, november.html [${guideWords} words, ~${guideMinutes} min], eips.html, method.html) + 3 Markdown downloads in _site/.`
);
