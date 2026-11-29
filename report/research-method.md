This guide is a live demonstration of [Choose your AI. Choose how it searches.](https://goolamabbas.github.io/separate-intelligence-and-search/) built inside a **single AI application**.

An earlier edition of this site (dated 30 September 2026) stitched together three separate frontier harnesses (Codex, Grok Build, and Claude Code) running four forced search providers each, producing a 71-minute reconciliation dossier. This 29 November 2026 edition replaces that setup completely to show a simpler, stronger pattern: **one application, one synthesis model, and a routing skill that calls only the retrieval providers the question genuinely needs.**

---

## The single-app setup

| Component | Choice for this edition | Why it matters |
| --- | --- | --- |
| **Application (harness)** | **Factory Droid Desktop** | One workspace with integrated MCP search providers and model switching across both **open-weight models** (such as DeepSeek, Qwen, GLM, and Kimi) and **frontier models**. |
| **Synthesis model** | **Gemini 4 Neon (High reasoning)** | Chosen here for clear technical prose. The same connected retrieval layer and skill work with open-weight or other frontier models without changing how evidence is gathered. |
| **Research playbook** | [`multi-provider-research`](https://github.com/goolamabbas/multi-provider-research) | Teaches the assistant to use the smallest sufficient subset of providers, give each a distinct job, prefer primary sources, and keep retrieval separate from synthesis. |
| **Synthesis boundary** | **Strict retrieval-only** | Zero provider-written answers (`Perplexity Ask/Research`, `Exa Agent`, `Parallel web_research` were all excluded). Gemini 4 Neon read the raw primary sources and wrote every word itself. |

---

## Why 3 of 6 connected providers were used

Six research providers were connected in Droid Desktop (Octen, Parallel, Exa, Keenable, Perplexity, and authenticated X). Rather than calling all six to tick boxes, `multi-provider-research` selected **three providers with distinct jobs** and skipped Exa, Keenable, and Perplexity because no distinct evidence gap remained:

| Provider | Calls & tools | Distinct role | Key primary evidence retrieved |
| --- | --- | --- | --- |
| **Octen** | **3 calls** (`broad_search` x1 across 6 sub-queries; `search` x2) | Fast multi-angle discovery across October and November 2026 events, audit coverage, and EF blog updates. | Surfaced the 6 October Sepolia activation, the 22 October Hoodi delay, Marius van der Wijden's 6 November EF post, ChainSecurity's public report, and the 26 November ACDC #192 decision targeting Hoodi for 15 December. |
| **Parallel** | **6 calls** (`web_search` x3; `web_fetch` x3 covering 11 full URLs) | Clean extraction of official specs, GitHub repos, PDFs, and JS-rendered tracker pages. | Full primary texts of `EIP-7773`, `EIP-8037`, `EIP-8038`, `EIP-2780`, `EIP-7495`, `EIP-7916`; EF blog announcements (16 Oct, 22 Oct, 6 Nov); ChainSecurity's 18 Nov PDF impact assessment; `ethereum/glamsterdam-gas-invariants`; `ethereum/pm#2305` and `glamsterdam-mainnet-plan.md`; `consensus-specs v1.7.0-beta.5`; Ethlabs' 10 Nov and 25 Nov position notes; Forkcast; and stale `ethereum.org` comparison. |
| **Authenticated X API** | **3 calls** (`search_posts_all` x2; `get_posts_by_ids` x1) | Direct core-developer perspectives and late-breaking nuance not yet captured in formal docs. | Full text of Vitalik Buterin's 28 Nov post on EIP-8037 trade-offs, Toni Wahrstätter's 20 Nov engineering retrospective (spec line counts and post-Sepolia changes), Ansgar Dietrichs' 26 Nov ACDC confirmation, and Marius van der Wijden's 6 Nov and 7 Nov notes. |

**Total retrieval footprint:** **12 retrieval calls** across 3 providers, zero duplicate URL fetches, and zero provider-side synthesis calls.

---

## Where multi-provider retrieval caught real errors

Using targeted primary retrieval instead of relying on built-in summaries caught three concrete traps that would have made the guide wrong:

1. **Stale official roadmap copy:** Fetching `ethereum.org/roadmap/glamsterdam/` showed it had not been updated since 16 October 2026 and still displayed a Q4 2026 mainnet expectation, the canceled October Hoodi date, and EIP-7773 in draft. Cross-checking the EF Blog and ACDC #192 records kept the timeline accurate.
2. **EIP-7773 scope grew from 18 to 20 scheduled EIPs:** Earlier September and October blog posts listed 18 scheduled EIPs. Fetching the live `EIP-7773` specification and Forkcast caught that SSZ dependency specs **EIP-7495** and **EIP-7916** are now explicitly listed in the Scheduled for Inclusion section (bringing the total tracked set to 20 scheduled + 5 networking + 2 informational = 27 EIPs).
3. **Secondary news noise vs. primary audit numbers:** News articles circulated conflicting estimates of "15,000" to "200,000" affected contracts. Fetching ChainSecurity's actual 18 November PDF and the EF's `ethereum/glamsterdam-gas-invariants` repository separated verified audit registry counts (200 findings: 0 Critical, 3 High, 30 Medium, 167 Low; 24 requiring upgrades; about 105,000 daily plain ETH transfers to empty accounts under 204,600 gas) from broad headline estimates.

---

## Primary sources cited

- **Specifications & GitHub:** [EIP-7773 (Meta)](https://eips.ethereum.org/EIPS/eip-7773), [EIP-7732 (ePBS)](https://eips.ethereum.org/EIPS/eip-7732), [EIP-7928 (BALs)](https://eips.ethereum.org/EIPS/eip-7928), [EIP-8037](https://eips.ethereum.org/EIPS/eip-8037), [EIP-8038](https://eips.ethereum.org/EIPS/eip-8038), [EIP-2780](https://eips.ethereum.org/EIPS/eip-2780), [EIP-7495](https://eips.ethereum.org/EIPS/eip-7495), [EIP-7916](https://eips.ethereum.org/EIPS/eip-7916), [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants), [ACDC #192 agenda (`ethereum/pm#2305`)](https://github.com/ethereum/pm/issues/2305), [Glamsterdam Mainnet Plan](https://github.com/ethereum/pm/blob/master/glamsterdam-mainnet-plan.md), [consensus-specs `v1.7.0-beta.5`](https://github.com/ethereum/consensus-specs/releases/tag/v1.7.0-beta.5)
- **Ethereum Foundation & Research Organizations:** [EF Hoodi Announcement (16 Oct 2026)](https://blog.ethereum.org/2026/10/16/glamsterdam-hoodi-announcement), [EF Hoodi Postponement (22 Oct 2026)](https://blog.ethereum.org/2026/10/22/glamsterdam-hoodi-delay), [EF EIP-8037/8038 Call to Action (6 Nov, updated 9 Nov 2026)](https://blog.ethereum.org/2026/11/06/glamsterdam-8037-8038), [ChainSecurity Public Impact Assessment (18 Nov 2026)](https://www.chainsecurity.com/security-audit/eip-8037-eip-8038-impact-assessment/), [ChainSecurity Technical Post (13 Oct 2026)](https://www.chainsecurity.com/blog/glamsterdam-gas/), [Ethlabs Position on Glamsterdam (25 Nov 2026)](https://ethlabs.org/writings/glamsterdam-position.html), [Forkcast Glamsterdam Tracker](https://forkcast.org/upgrade/glamsterdam/), [Ethereum Magicians ACDC #192 Summary](https://ethereum-magicians.org/t/all-core-devs-consensus-acdc-192-november-26-2026/30388), [Ethereum Institutional ACDC #192 Brief](https://ethereuminstitutional.org/research/glamsterdam-targets-hoodi-on-15-december-no-mainnet-date-set)
- **Core Developer Statements on X:** [Vitalik Buterin (28 Nov 2026)](https://x.com/VitalikButerin/status/2126577995205017693), [Ansgar Dietrichs (26 Nov 2026)](https://x.com/adietrichs/status/2125995423915462973), [Toni Wahrstätter (20 Nov 2026)](https://x.com/nero_eth/status/2123748758911607020), [Marius van der Wijden (7 Nov 2026)](https://x.com/vdWijden/status/2118958971151409618)

---

## Scope and honest limits

All facts reflect evidence retrieved on **29 November 2026**. Two live gaps are worth noting openly:

1. **Hoodi client releases and mainnet dates are still pending.** The 15 December Hoodi date (epoch 143,616) is a target agreed at ACDC #192 pending client builds expected the week of 30 November; mainnet has no scheduled epoch yet.
2. **Two secondary boundaries.** Forkcast's ACDC #192 page still listed "Transcript pending" on 29 November, so the 26 November decisions were verified across the Ethereum Magicians call summary, `ethereum/pm#2305`, `consensus-specs v1.7.0-beta.5`, and Ansgar Dietrichs' confirmation on X. Dedaub's standalone written audit report was not publicly indexed at retrieval time; references to Dedaub's roughly 25,000-contract review come from ACDT #103 coverage and the EF blog schedule rather than a directly inspected Dedaub PDF.

---

## Try this workflow in your own app

You do not need multiple paid AI subscriptions or a multi-harness pipeline to run primary-source research like this. Connect one free search provider (such as Parallel, Exa, or Octen) to whichever AI app you already use, add the free `multi-provider-research` skill, and let your chosen open-weight or frontier model synthesize directly from the sources it pulls.

[Read Choose Your AI. Choose How It Searches.](https://goolamabbas.github.io/separate-intelligence-and-search/)
