## Where Glamsterdam stands today

Glamsterdam is Ethereum's next major network upgrade after [Fusaka](https://ethereum.org/roadmap/fusaka/) (activated on mainnet on 3 December 2025). The name pairs **Amsterdam** on the execution layer with **Gloas** on the consensus layer. [EIP-7773](https://eips.ethereum.org/EIPS/eip-7773) tracks its full scope: **20 scheduled EIPs**, **5 supporting networking EIPs**, and **2 informational EIPs** (27 EIPs total).

As of **29 November 2026**, Glamsterdam is **not yet active on Ethereum mainnet**. Its rollout has moved through an intense two-month stress test:

| Milestone | Status (29 Nov 2026) | Key details |
| --- | --- | --- |
| **Sepolia** | **Live since 6 Oct 2026** | Activated at 13:53:36 UTC (epoch 353,024, slot 11,296,768). Publicly tested raising the gas limit from 60M to 200M. |
| **Hoodi (original)** | Postponed (22 Oct 2026) | Scheduled for 26 October (epoch 132,352), then paused at ACDE #248 after [ChainSecurity](https://www.chainsecurity.com/blog/glamsterdam-gas/) flagged contract-breaking gas accounting changes. |
| **Audit & ACD review** | Completed (16–23 Nov 2026) | ChainSecurity, Dedaub, and EF presented findings at [ACDT #103](https://ethereum-magicians.org/t/all-core-devs-testing-acdt-103-november-16-2026/30326) (16 Nov), [ACDE #249](https://ethereum-magicians.org/t/all-core-devs-execution-acde-249-november-19-2026/30071) (19 Nov), and ACDT #104 (23 Nov). |
| **Hoodi (rescheduled)** | **Target: 15 Dec 2026, 19:12 UTC** | Agreed at [ACDC #192](https://ethereum-magicians.org/t/all-core-devs-consensus-acdc-192-november-26-2026/30388) (26 Nov) at epoch 143,616 after teams kept EIP-8037 unchanged; client releases targeted for the week of 30 November. |
| **Ethereum Mainnet** | **Not yet scheduled** | Earliest viable window is **mid-January 2027**, pending clean Hoodi operation and migration fixes from affected protocols. |

One caution on stale documentation: the live [ethereum.org Glamsterdam page](https://ethereum.org/roadmap/glamsterdam/) was last updated on 16 October 2026 (before the Hoodi postponement and November audits) and still describes EIP-7773 as a draft. For current schedule decisions, rely on the [Ethereum Foundation Blog](https://blog.ethereum.org/) and All Core Devs summaries on Ethereum Magicians.

---

## How the upgrade works: three moving parts

Glamsterdam is the largest protocol specification Ethereum has ever shipped. Core developer Toni Wahrstätter [calculated on 20 November](https://x.com/nero_eth/status/2123748758911607020) that its execution specification spans **6,080 lines** (more than double Prague's 2,318), alongside roughly 11,900 lines for ePBS and 9,300 for Block-Level Access Lists.

Every core piece serves one goal: **raising Layer-1 block capacity toward 150M to 200M gas without pushing full nodes into data centers or letting Ethereum's state database grow out of control.** Three mechanisms do the work.

### 1. Enshrined Proposer-Builder Separation (ePBS, EIP-7732)

Today, most Ethereum validators outsource block construction to specialized builders through off-protocol relays (MEV-Boost) that act as trusted escrow middlemen. Consensus verification and execution validation also travel together in the same tight 2-to-4-second opening window of each slot.

[EIP-7732](https://eips.ethereum.org/EIPS/eip-7732) moves that handoff into the consensus protocol:

- **Proposers commit first; builders reveal second.** A validator commits to a builder's bid inside the beacon block, the builder reveals the execution payload separately, and a Payload Timeliness Committee votes on whether the payload and blob data arrived on time.
- **More execution time per slot.** Decoupling consensus from execution widens the window for propagating and validating payloads (ethereum.org describes roughly 2 s expanding toward 9 s; Wahrstätter at Devcon 8 estimated roughly 6 seconds of execution time, at least doubling usable execution headroom).
- **Clear boundaries.** ePBS removes trusted relays from payment settlement, and [EIP-8282](https://eips.ethereum.org/EIPS/eip-8282) adds dedicated builder deposit and exit contracts. It does not eliminate off-protocol builder infrastructure, guarantee less builder concentration, or force builders to include censored transactions.

At ACDC #192 on 26 November, consensus teams also settled a late payload-validation question by adopting [consensus-specs PR #5770](https://github.com/ethereum/consensus-specs/releases/tag/v1.7.0-beta.5) (RLP block-hash verification in envelope gossip validation) instead of a consensus-breaking alternative that would have added further delay.

### 2. Block-Level Access Lists (BALs, EIP-7928)

Until now, execution clients had to run transactions largely in sequence because a client could not know which accounts or storage slots a later transaction would touch until earlier ones finished.

[EIP-7928](https://eips.ethereum.org/EIPS/eip-7928) requires every block to carry an enforced **Block-Level Access List** naming every touched account, storage slot, and post-transaction value. With that map upfront, execution clients can prefetch state from disk in parallel, validate non-overlapping transactions across CPU cores, compute state roots faster, and heal state via BAL diffs ([EIP-8159](https://eips.ethereum.org/EIPS/eip-8159) and [EIP-8189 / snap/2](https://eips.ethereum.org/EIPS/eip-8189)). Applications do not opt in; the speedups depend on each client's implementation.

### 3. Gas repricing and separate state metering (EIP-8037, EIP-8038, EIP-2780)

Why could Ethereum not simply triple the gas limit without repricing? [EIP-8037](https://eips.ethereum.org/EIPS/eip-8037) lays out the hardware math: in January 2026, a Geth node held about **390 GiB** of state. After Ethereum doubled the block gas limit from 30M to 60M, daily new state more than tripled from **105 MiB to 326 MiB** (about 116 GiB/year). Extrapolated to a 200M gas limit, state would grow near 387 GiB/year and cross the **650 GiB** mark where nodes start degrading in less than a year.

As Toni Wahrstätter explained in his [Devcon 8 Mumbai talk (4 November 2026)](https://ethereumtv.co/talks/how-ethereum-learned-scale-wahrstatter), repricing is not a permanent cure for state growth, but it **"buys time"** to scale L1 toward 200M gas while longer-term solutions such as state expiry are built. (At 200M gas, average EIP-1559 utilization around 100M supports roughly 34 million simple ETH transfers per day, or about 7.2 million 100k-gas transactions, which is why L2s still remain essential for global scale.)

Three execution EIPs rebuild how gas reflects node resources:

- **[EIP-8037](https://eips.ethereum.org/EIPS/eip-8037) (State Creation):** Prices new permanent state at **1,530 state gas per byte**, calibrated to keep average state growth near **120 GiB per year at a 150M reference gas limit**. For transactions above `2^24` gas (16,777,216), state gas sits in a separate **reservoir** outside `gasleft()`.
- **[EIP-8038](https://eips.ethereum.org/EIPS/eip-8038) (State Access):** Reprices reading and updating existing state from empirical benchmarks (cold account access rises to 3,000; explicit storage and account write charges reflect today's larger state).
- **[EIP-2780](https://eips.ethereum.org/EIPS/eip-2780) (Intrinsic Gas):** Decomposes the flat 21,000-gas base fee into explicit resource primitives split between inclusion (intrinsic) and state-dependent runtime charges.

Three companion EIPs close edge loopholes: [EIP-7778](https://eips.ethereum.org/EIPS/eip-7778) removes gas refunds from block-limit accounting, [EIP-7976](https://eips.ethereum.org/EIPS/eip-7976) raises the calldata floor to 64 gas per byte, and [EIP-7981](https://eips.ethereum.org/EIPS/eip-7981) prices access-list bytes. Informational [EIP-7904](https://eips.ethereum.org/EIPS/eip-7904) confirms that ordinary EVM compute opcodes do not need repricing.

Here is how concrete gas costs shift from current mainnet rules (Osaka) to Glamsterdam (Amsterdam), from [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) and [EIP-2780](https://eips.ethereum.org/EIPS/eip-2780):

| Operation | Before (Osaka) | After Glamsterdam (Amsterdam) |
| --- | --- | --- |
| Plain ETH transfer to an **existing** account | 21,000 | **21,000** execution gas (unchanged) |
| Self-transfer | 21,000 | **12,000** |
| Zero-value call to a distinct existing account | 21,000 | **15,000** (before contract execution) |
| Plain ETH transfer creating a **new (empty) account** | 21,000 | **204,600** (21,000 execution + 183,600 state gas) |
| `SSTORE` new storage slot (zero to non-zero, cold) | 22,100 | **110,020** (2,100 read + 10,000 write + 97,920 state gas) |
| `SSTORE` existing storage slot (warm / cold) | 2,900 / 5,000 | **10,100 / 12,100** |
| `CREATE` / `CREATE2` to empty address (excl. code) | 32,000 | **195,600** (12,000 execution + 183,600 state gas) |
| Contract bytecode deposit | 200 per byte | **1,530 per byte** (state gas) |
| EIP-7702 authorization for an empty authority | 25,000 | **235,606** (7,816 intrinsic + 9,000 runtime + 218,790 state) |

**Higher gas units do not automatically mean higher ETH fees.** As Geth developer Marius van der Wijden [noted on X](https://x.com/vdWijden/status/2118958971151409618), moving block capacity from 60M toward 200M gas expands gas supply more than threefold, which can push the gwei base fee down when demand does not fill blocks. Still, lower fees are not guaranteed: realized ETH fees depend on the gas limit operators choose (via [EIP-8261](https://eips.ethereum.org/EIPS/eip-8261)'s optional schedule, not a consensus rule) and live demand.

---

## Why gas repricing triggered a seven-week audit pause

Four days before Hoodi was scheduled to fork on 26 October, core developers [postponed the testnet](https://blog.ethereum.org/2026/10/22/glamsterdam-hoodi-delay) after ChainSecurity published [When Spent Gas Comes Back](https://www.chainsecurity.com/blog/glamsterdam-gas/) on 13 October. Their core finding: **EIP-8037 and EIP-8038 do not just raise gas prices; they alter how gas behaves inside running contracts.**

### What breaks in deployed contracts

The Ethereum Foundation published [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) alongside Marius van der Wijden's [6 November call to action](https://blog.ethereum.org/2026/11/06/glamsterdam-8037-8038), cataloging **eight broken EVM assumptions** (plus two more proposed by ChainSecurity, INV-9 and INV-10):

- **Price shifts (INV-4, INV-6, INV-7, proposed INV-9):** Contracts, keepers, relayers, and wallets with hardcoded gas budgets can run out of gas. Creating new accounts, storage slots, or bytecode costs **5 to 8 times more gas**, and updating existing storage costs roughly 7,200 more per write. Fixed `2,300`-gas stipends (`transfer`/`send`) and hardcoded `21,000`-gas transfers fail whenever they touch new storage or a brand-new empty address.
- **Accounting shifts (INV-1, INV-2, INV-3, INV-5, INV-8, proposed INV-10):** Under EIP-8037, a reverting subcall hands back its spent state gas to the caller, and clearing a newly created slot restores its 97,920 state gas immediately. Above `2^24` gas, state gas sits in a reservoir invisible to `gasleft()`. That breaks contracts that assume `gasleft()` only decreases, bill users by subtracting two `gasleft()` readings, or rely on an out-of-gas inner call to force the whole transaction to revert instead of silently recording a failure.

### What the November audits found

During November, the Ethereum Foundation worked with **ChainSecurity** and **Dedaub** and reviewed direct community reports, presenting combined findings at [ACDT #103](https://ethereum-magicians.org/t/all-core-devs-testing-acdt-103-november-16-2026/30326) (16 November) and [ACDE #249](https://ethereum-magicians.org/t/all-core-devs-execution-acde-249-november-19-2026/30071) (19 November):

- **Scale across Ethereum:** Marius van der Wijden estimated at ACDT #103 that roughly **10,000 to 15,000 contracts out of about 90 million** on Ethereum could be affected (an upper-bound estimate, with total value at risk estimated in the few hundred thousand dollars).
- **ChainSecurity public assessment (18 November PDF):** Combining AI-agent code reviews with a year of mainnet traces, ChainSecurity reported **152 findings** (76 overlapping EF's internal search), bringing the combined EF registry to **200 findings: 0 Critical, 3 High, 30 Medium, and 167 Low**. Fixed gas budgets (INV-4) were the top issue; most are fixable via configuration updates, while **24 require contract upgrades or migration**. ChainSecurity also flagged **22 extra findings** outside the gas registry (including 11 tied to Gloas, none showing permanent loss of funds).
- **About 105,000 daily ETH transfers at risk without wallet updates:** ChainSecurity's dedicated INV-9 trace scan found roughly **105,000 plain ETH transfers per day** to empty accounts sent with less than the **204,600 gas** Glamsterdam requires. Without higher gas limits from senders and wallets, those transfers will fail while still burning fees.
- **Dedaub study & EF outreach:** At ACDT #103, Dedaub reported scanning roughly **25,000 active contracts with non-trivial gas patterns**, surfacing **70 medium-to-high-risk findings** (22 newly uncovered beyond EF's internal search). By ACDE #249, EF had contacted **over 50 affected companies** and reported most could finish fixes by **mid-January 2027**.

### Why core developers kept EIP-8037 unchanged

On 25 November, [Ethlabs laid out the trade-off](https://ethlabs.org/writings/glamsterdam-position.html): pulling EIP-8037 forfeits Glamsterdam's roughly 3x gas-limit scaling and pushes the same repricing problem to the next fork, while rewriting the reservoir helps only a subset of affected projects at the cost of months of delay and a stranded Sepolia testnet.

At **ACDC #192 on 26 November**, execution teams reached rough consensus to **ship EIP-8037 and EIP-8038 unchanged** and target Hoodi for **15 December 2026**. Two days later, [Vitalik Buterin underscored the governance standard on X](https://x.com/VitalikButerin/status/2126577995205017693):

> "I think the complaints of people who are unhappy about EIP-8037 breaking a few contracts are valid and very reasonable. We do NOT want an Ethereum where it becomes 'prudent security advice' to have centralized upgrade hatches 'just in case' ... Given its breaking nature, Glamsterdam should not be rushed."

Core developers also kicked off structural fixes documented in [ACDT #103 (`ethereum/pm#2299`)](https://github.com/ethereum/pm/issues/2299): a new EF Access Layer cluster to coordinate earlier with app teams, execution-spec invariant checks on deployed idioms (`execution-specs` PRs `#3948` and `#3982`), and a planned informational EIP separating guaranteed EVM invariants from changeable gas parameters.

---

## What to do, by role

### ETH holders and everyday users

- **Do nothing today.** You never need to convert or "upgrade" ETH; any prompt asking you to do so is a scam.
- **Update wallets before mainnet.** Transfers to existing addresses stay at 21,000 gas, but sending ETH to a brand-new empty address will need **204,600 gas**. Updated wallets estimate that automatically.
- **Keep fee expectations realistic.** Expect updated gas estimates and cleaner exchange deposit tracking once [EIP-7708](https://eips.ethereum.org/EIPS/eip-7708) transfer logs roll out, not a guaranteed fee cut.

### Smart-contract and application developers

1. **Audit against the broken invariants now.** Point your coding agent at [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) (which ships an `AGENTS.md` audit workflow and `HANDLING_CALL_FAILURES.md` guidance) and check historical replays in the [EF repricing testing guide](https://blog.ethereum.org/2026/08/24/glamsterdam-repricing-testing).
2. **Search for five high-risk patterns:** hardcoded gas budgets in contracts or keepers (INV-4); `transfer`/`send` 2,300-gas stipends (INV-7); `try/catch` blocks that permanently mark items failed after an inner out-of-gas (INV-1, INV-6); billing logic subtracting two `gasleft()` calls (INV-5); and unchecked `CREATE`/`CREATE2` or EIP-7702 delegation assumptions (INV-3, INV-8).
3. **Check ERC-4337 accounting.** Above `2^24` gas, the state-gas reservoir is invisible to `gasleft()`, so bundlers and EntryPoint logic must account for both dimensions.
4. **Test on Sepolia now and Hoodi after 15 December.** Report unresolved breakage to `glamsterdam@ethereum.org`.
5. **Plan optional adoption of new EVM features:** [EIP-7708](https://eips.ethereum.org/EIPS/eip-7708) ETH transfer logs, [EIP-7954](https://eips.ethereum.org/EIPS/eip-7954) 64 KiB max contract size (128 KiB initcode, at 1,530 state gas/byte), [EIP-7843](https://eips.ethereum.org/EIPS/eip-7843) `SLOTNUM`, [EIP-8024](https://eips.ethereum.org/EIPS/eip-8024) deep-stack opcodes (`DUPN`/`SWAPN`/`EXCHANGE`), and [EIP-8246](https://eips.ethereum.org/EIPS/eip-8246) removing same-tx `SELFDESTRUCT` burn.

### Wallets, bundlers, and RPC providers

- **Implement two-dimensional gas estimation (execution + state)** and drop hardcoded `21,000` transfer limits so transfers to empty addresses receive at least `204,600` gas.
- **Verify `eth_estimateGas` on caught inner failures** (ChainSecurity's proposed INV-10), where naive binary search can return a limit that lets the outer call pass while an inner call runs out of gas.
- **Re-check auto access lists and presigned transactions.** Under [EIP-7981](https://eips.ethereum.org/EIPS/eip-7981), access lists carry a data surcharge; re-estimate queued transactions signed under old gas rules and lift contract-size caps to 64 KiB / 128 KiB.

### Node operators, validators, and block builders

- **Upgrade both execution and consensus clients** (plus validator clients and signers) once rescheduled **Hoodi releases** ship (expected the week of 30 November ahead of **15 December, 19:12 UTC**), and repeat for mainnet in early 2027.
- **Verify gas-limit configuration.** Consensus clients adopt [EIP-8261](https://eips.ethereum.org/EIPS/eip-8261)'s optional post-Gloas default schedule (operator-overridable); check release notes because legacy flags change behavior after Gloas.
- **Plan for staking and networking updates.** [EIP-8061](https://eips.ethereum.org/EIPS/eip-8061) raises exit churn roughly 4x and consolidation churn roughly 2x (keeping activation capped at 256 ETH/epoch), shrinking the weak-subjectivity period from about 15.7 days to about 7 days.
- **Builders:** Audit ePBS bidding, reveal, Payload Timeliness Committee monitoring, and [EIP-8282](https://eips.ethereum.org/EIPS/eip-8282) builder deposit contracts (invalid first-deposit proofs forfeit stake).

### Rollup teams and Layer-2 users

- **L1 EVM rules do not auto-apply to L2s.** Each rollup adopts Glamsterdam's opcodes, 64 KiB contract limit, or gas schedule on its own schedule (as Toni Wahrstätter noted on X, some L2s already run different schedules or adopt subsets independently).
- **Calldata vs. blobs:** Calldata-posting rollups pay the higher 64 gas/byte floor under [EIP-7976](https://eips.ethereum.org/EIPS/eip-7976). Blob-posting rollups use the separate blob market, which Glamsterdam does **not** reprice or resize (though [EIP-8070](https://eips.ethereum.org/EIPS/eip-8070) sparse blobpool and [EIP-8136](https://eips.ethereum.org/EIPS/eip-8136) cell-level deltas cut node bandwidth for future blob scaling).
- **Check `SELFDESTRUCT` burn dependencies.** [EIP-8246](https://eips.ethereum.org/EIPS/eip-8246) directly affects same-transaction burn patterns such as the OP Stack's `L2ToL1MessagePasser.burn()`.

---

## What Glamsterdam does not do

- **No mandatory 200M gas floor.** 200M is a testnet configuration and optional EIP-8261 schedule target, not a protocol consensus minimum.
- **No guaranteed fee cuts or "10,000 TPS."** Realized throughput and fees depend on post-fork gas limits, client performance, and demand, not headline multipliers.
- **No FOCIL (inclusion lists).** [EIP-7805](https://eips.ethereum.org/EIPS/eip-7805) moved to **Hegotá** (2027), where core developers reopened debate at ACDC #192 on whether to defer FOCIL in favor of post-quantum security work (next scope review slated for **10 December 2026**).
- **No frame transactions (EIP-8141), EOF (EIP-7692), Verkle trees, shorter slots, or new blob schedule.** Some teams test Hegotá proposals on top of Glamsterdam testnets, but none are in EIP-7773.
- **No EIP-7610.** Removed in August 2026; older pages still listing it are stale.
