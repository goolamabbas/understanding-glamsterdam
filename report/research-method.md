This guide is a live demonstration of [Choose your AI. Choose how it searches.](https://goolamabbas.github.io/separate-intelligence-and-search/) built inside a **single AI application** with the smallest sufficient set of retrieval providers.

An earlier edition of this site (dated 30 September 2026) stitched together three separate frontier harnesses (Codex, Grok Build, and Claude Code) running four forced search providers each, producing a 71-minute reconciliation dossier. This 29 November 2026 edition replaces that setup completely to prove a leaner point: **one application, one synthesis model, and just two connected providers (Exa and the authenticated X API) can produce a deep, primary-source-grounded protocol report.**

---

## The single-app setup

| Component | Choice for this edition | Why it matters |
| --- | --- | --- |
| **Application (harness)** | **Factory Droid Desktop** | One workspace with integrated MCP search providers and model switching across both **open-weight models** (such as DeepSeek, Qwen, GLM, and Kimi) and **frontier models**. |
| **Synthesis model** | **Gemini 4 Neon (High reasoning)** | Chosen here for clear technical prose. The same retrieval layer and skill work with open-weight or other frontier models without changing how evidence is gathered. |
| **Research playbook** | [`multi-provider-research`](https://github.com/goolamabbas/multi-provider-research) (`v0.12.1`) | Routes primary engineering write-ups, technical forums, audits, and conference transcripts to Exa; pulls core-developer commentary from authenticated X; and keeps retrieval strictly separate from synthesis. |
| **Synthesis boundary** | **Strict retrieval-only** | Zero provider-written answers (`Exa Agent`, `Perplexity Ask/Research`, `Parallel web_research` were all excluded). Gemini 4 Neon read the retrieved primary sources and wrote every word itself. |

---

## Why 2 of 6 connected providers were enough

Six research providers were connected in Droid Desktop (Exa, Parallel, Octen, Keenable, Perplexity, and authenticated X). Rather than fanning out across all six, `multi-provider-research` (`v0.12.1`) selected **two providers with distinct jobs** and stopped once primary evidence was complete:

| Provider | Calls & tools | Distinct role | Key primary evidence retrieved |
| --- | --- | --- | --- |
| **Exa** | **4 calls** (`web_search_advanced_exa` x1; `web_search_exa` x1; `web_fetch_exa` x2 covering 14 URLs) | Semantic discovery and clean full-text extraction of primary engineering docs, PDFs, GitHub issues, forums, and conference transcripts. | Live specs (`EIP-7773`, `EIP-8037`, `EIP-8038`, `EIP-2780`, `EIP-7495`, `EIP-7916`); ChainSecurity's 14-page public PDF (18 Nov) and Oct 13 blog post; EF blog posts (24 Aug, 16 Oct, 22 Oct, 6/9 Nov); `ethereum/glamsterdam-gas-invariants`; Ethereum Magicians primary summaries for `ACDT #103`, `ACDE #249`, and `ACDC #192`; `ethereum/pm#2299` and `#2305`; `consensus-specs v1.7.0-beta.5`; Ethlabs (10 Nov and 25 Nov); Toni Wahrstätter's Devcon 8 Mumbai transcript; Stakefish's Nov 25 breakdown; and `ethereum.org`. |
| **Authenticated X API** | **2 calls** (`search_posts_all` x1; `get_posts_by_ids` x1) | Direct core-developer perspectives and late-breaking nuance not yet captured in formal specs. | Full `note_post` text of Vitalik Buterin's 28 Nov governance post, Ansgar Dietrichs' 26 Nov ACDC confirmation, Toni Wahrstätter's 20 Nov engineering retrospective thread, and Marius van der Wijden's 7 Nov gas-vs-wei note. |

**Total retrieval footprint:** **6 retrieval calls across 2 providers** (with Exa's neural discovery search costing **$0.007**, well inside Exa's $10/month free tier), zero duplicate fetches, zero crypto-news aggregator clutter, and zero provider-side synthesis calls.

---

## Where targeted primary retrieval caught real traps

1. **Stale official roadmap copy:** Fetching `ethereum.org/roadmap/glamsterdam/` showed it had not been updated since 16 October 2026 (before the Hoodi postponement and November audits) and still called EIP-7773 a draft. Reading the EF blog and Ethereum Magicians ACD summaries directly kept the timeline accurate.
2. **EIP-7773 scope grew from 18 to 20 scheduled EIPs:** Earlier October announcements listed 18 scheduled EIPs. Fetching the live `EIP-7773` spec caught that SSZ dependency specs **EIP-7495** and **EIP-7916** are now explicitly listed in the Scheduled for Inclusion section (20 scheduled + 5 networking + 2 informational = 27 EIPs total).
3. **Primary audit numbers vs. vague headlines:** Fetching ChainSecurity's actual 18 November PDF alongside the `ACDT #103` and `ACDE #249` summaries separated three distinct figures that secondary headlines often conflate: EF's upper-bound estimate (10,000 to 15,000 of roughly 90 million contracts), Dedaub's active-contract scan (roughly 25,000 candidate contracts yielding 70 medium-to-high findings, 22 newly uncovered), and the combined EF/ChainSecurity registry (200 findings: 0 Critical, 3 High, 30 Medium, 167 Low, with 24 requiring contract upgrades and roughly 105,000 daily plain ETH transfers to empty accounts under 204,600 gas).

---

## Primary sources cited

- **Specifications & GitHub:** [EIP-7773 (Meta)](https://eips.ethereum.org/EIPS/eip-7773), [EIP-7732 (ePBS)](https://eips.ethereum.org/EIPS/eip-7732), [EIP-7928 (BALs)](https://eips.ethereum.org/EIPS/eip-7928), [EIP-8037](https://eips.ethereum.org/EIPS/eip-8037), [EIP-8038](https://eips.ethereum.org/EIPS/eip-8038), [EIP-2780](https://eips.ethereum.org/EIPS/eip-2780), [EIP-7495](https://eips.ethereum.org/EIPS/eip-7495), [EIP-7916](https://eips.ethereum.org/EIPS/eip-7916), [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants), [ACDT #103 agenda (`ethereum/pm#2299`)](https://github.com/ethereum/pm/issues/2299), [ACDC #192 agenda (`ethereum/pm#2305`)](https://github.com/ethereum/pm/issues/2305), [consensus-specs `v1.7.0-beta.5`](https://github.com/ethereum/consensus-specs/releases/tag/v1.7.0-beta.5)
- **Ethereum Foundation, ACD Calls & Audits:** [EF Repricing Impact Guide (24 Aug 2026)](https://blog.ethereum.org/2026/08/24/glamsterdam-repricing-testing), [EF Hoodi Announcement (16 Oct 2026)](https://blog.ethereum.org/2026/10/16/glamsterdam-hoodi-announcement), [EF Hoodi Postponement (22 Oct 2026)](https://blog.ethereum.org/2026/10/22/glamsterdam-hoodi-delay), [EF EIP-8037/8038 Call to Action (6 Nov, updated 9 Nov 2026)](https://blog.ethereum.org/2026/11/06/glamsterdam-8037-8038), [ChainSecurity Public Impact Assessment PDF (18 Nov 2026)](https://reports.chainsecurity.com/EthereumFoundation/ChainSecurity_EthereumFoundation_EIP8037andEIP8038PublicVersion_ImpactAssessment.pdf), [ChainSecurity Technical Post (13 Oct 2026)](https://www.chainsecurity.com/blog/glamsterdam-gas/), [Ethlabs Position on Glamsterdam (25 Nov 2026)](https://ethlabs.org/writings/glamsterdam-position.html), [Ethereum Magicians ACDT #103](https://ethereum-magicians.org/t/all-core-devs-testing-acdt-103-november-16-2026/30326), [ACDE #249](https://ethereum-magicians.org/t/all-core-devs-execution-acde-249-november-19-2026/30071), [ACDC #192](https://ethereum-magicians.org/t/all-core-devs-consensus-acdc-192-november-26-2026/30388), [Toni Wahrstätter Devcon 8 Talk (4 Nov 2026)](https://ethereumtv.co/talks/how-ethereum-learned-scale-wahrstatter), [Stakefish Technical Summary (25 Nov 2026)](https://blog.stake.fish/glamsterdam-eip-8037-8038-contracts-break/)
- **Core Developer Statements on X:** [Vitalik Buterin (28 Nov 2026)](https://x.com/VitalikButerin/status/2126577995205017693), [Ansgar Dietrichs (26 Nov 2026)](https://x.com/adietrichs/status/2125995423915462973), [Toni Wahrstätter (20 Nov 2026)](https://x.com/nero_eth/status/2123748758911607020), [Marius van der Wijden (7 Nov 2026)](https://x.com/vdWijden/status/2118958971151409618)

---

## Scope and honest limits

All facts reflect evidence retrieved on **29 November 2026**. Two practical boundaries are worth noting openly:

1. **Pending releases and mainnet schedule:** The 15 December Hoodi date (epoch 143,616) is a target agreed at ACDC #192 pending client builds expected the week of 30 November; mainnet has no scheduled epoch yet.
2. **Retrieval boundaries observed:** One JS-rendered tracker (`forkcast.org/upgrade/glamsterdam/`) returned only its navigation shell via Exa Fetch; because live `EIP-7773` and the Ethereum Magicians ACD call summaries already provided every scope and schedule record directly, no third provider was needed. Dedaub's standalone written PDF was not publicly indexed at retrieval time; its figures come directly from the primary `ACDT #103` call summary.

---

## Try this workflow in your own app

You do not need multiple paid AI subscriptions or a multi-harness pipeline to run primary-source research like this. Connect one free-tier search provider (such as Exa's $10/month free credit or keyless Parallel) to whichever AI app you already use, add the free `multi-provider-research` skill, and let your chosen open-weight or frontier model synthesize directly from the sources it pulls.

[Read Choose Your AI. Choose How It Searches.](https://goolamabbas.github.io/separate-intelligence-and-search/)
