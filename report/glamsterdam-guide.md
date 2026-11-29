## Where Glamsterdam stands today

Glamsterdam is Ethereum's next major network upgrade after [Fusaka](https://ethereum.org/roadmap/fusaka/) (activated on mainnet on 3 December 2025). The name pairs **Amsterdam** on the execution layer with **Gloas** on the consensus layer. [EIP-7773](https://eips.ethereum.org/EIPS/eip-7773) tracks its full scope: **20 scheduled EIPs**, **5 supporting networking EIPs**, and **2 informational EIPs** (27 EIPs total).

As of **29 November 2026**, Glamsterdam is **not yet active on Ethereum mainnet**. Its rollout has moved through an intense two-month stress test:

| Milestone | Status (29 Nov 2026) | Key details |
| --- | --- | --- |
| **Platåberget** | Completed (Aug 2026) | Purpose-built public testnet; launched 13 August, forked 20 August. |
| **Sepolia** | **Live since 6 Oct 2026** | Activated at 13:53:36 UTC (epoch 353,024, slot 11,296,768). Tested raising the gas limit from 60M to 200M. |
| **Hoodi (original)** | Postponed (22 Oct 2026) | Scheduled for 26 October (epoch 132,352), then paused at ACDE #248 after [ChainSecurity](https://www.chainsecurity.com/blog/glamsterdam-gas/) flagged contract-breaking gas accounting changes. |
| **Hoodi (rescheduled)** | **Target: 15 Dec 2026, 19:12 UTC** | Agreed at [ACDC #192](https://github.com/ethereum/pm/issues/2305) (26 Nov) at epoch 143,616; pending client releases targeted for the week of 30 November. |
| **Ethereum Mainnet** | **Not yet scheduled** | Earliest viable window is **mid-January 2027**, with late January or early February 2027 considered more realistic once affected protocols deploy fixes. |

One caution on official docs: the live [ethereum.org Glamsterdam page](https://ethereum.org/roadmap/glamsterdam/) (last updated 16 October 2026) still lists a Q4 2026 mainnet expectation, the canceled October Hoodi date, and EIP-7773 in draft. For live schedule updates, check the [Ethereum Foundation Blog](https://blog.ethereum.org/), [Forkcast](https://forkcast.org/upgrade/glamsterdam/), and All Core Devs call notes.

---

## How the upgrade works: three moving parts

Glamsterdam is the largest protocol specification Ethereum has ever shipped. Core developer Toni Wahrstätter [calculated on 20 November](https://x.com/nero_eth/status/2123748758911607020) that its execution specification spans **6,080 lines** (more than double Prague's 2,318), alongside roughly 11,900 lines for ePBS and 9,300 for Block-Level Access Lists.

Every core piece serves one objective: **raising Layer-1 block capacity toward 150M to 200M gas without pricing home node operators out of hardware or letting Ethereum's state database grow out of control.** Three mechanisms do the work.

### 1. Enshrined Proposer-Builder Separation (ePBS, EIP-7732)

Today, most Ethereum validators outsource block construction to specialized builders through off-protocol relays (MEV-Boost) that act as trusted escrow middlemen.

[EIP-7732](https://eips.ethereum.org/EIPS/eip-7732) moves that handoff into the consensus protocol:

- **Proposers commit first; builders reveal second.** A validator commits to a builder's bid inside the beacon block, the builder reveals the execution payload separately, and a Payload Timeliness Committee votes on whether the payload and blob data arrived on time.
- **Longer window for larger blocks.** Separating consensus agreement from execution validation expands the time to propagate and verify an execution payload from roughly **2 seconds to roughly 9 seconds** (a design expectation cited by ethereum.org, not yet a post-mainnet measurement).
- **Clear boundaries.** ePBS removes trusted relays from payment settlement, and [EIP-8282](https://eips.ethereum.org/EIPS/eip-8282) adds dedicated builder deposit and exit contracts. It does not eliminate off-protocol builder infrastructure, guarantee less builder concentration, or stop builders from censoring transactions.

At ACDC #192 on 26 November, consensus teams also resolved a late payload-validation issue by adopting [consensus-specs PR #5770](https://github.com/ethereum/consensus-specs/releases/tag/v1.7.0-beta.5) (RLP block-hash verification in envelope gossip validation) instead of a consensus-breaking alternative that would have added more delay.

### 2. Block-Level Access Lists (BALs, EIP-7928)

Until now, execution clients had to run transactions largely one by one because a client could not know which accounts or storage slots a later transaction would touch until earlier ones finished.

[EIP-7928](https://eips.ethereum.org/EIPS/eip-7928) requires every block to carry an enforced **Block-Level Access List** naming every touched account, storage slot, and post-transaction value. With that map upfront, execution clients can prefetch state from disk in parallel, validate non-overlapping transactions across CPU cores, compute state roots faster, and heal state via BAL diffs ([EIP-8159](https://eips.ethereum.org/EIPS/eip-8159) and [EIP-8189 / snap/2](https://eips.ethereum.org/EIPS/eip-8189)). Applications do not opt in; the speedups depend on each client's implementation.

### 3. Gas repricing and separate state metering (EIP-8037, EIP-8038, EIP-2780)

Tripling Ethereum's block gas limit without repricing permanent state would let cheap spam fill node SSDs far too fast. Three execution EIPs align gas costs with real hardware load:

- **[EIP-8037](https://eips.ethereum.org/EIPS/eip-8037) (State Creation):** Prices new permanent state at **1,530 state gas per byte**, calibrated to keep state growth near **120 GiB per year at a 150M reference gas limit**. For transactions above `2^24` gas (16,777,216), state gas is tracked in a separate **reservoir** outside `gasleft()`.
- **[EIP-8038](https://eips.ethereum.org/EIPS/eip-8038) (State Access):** Reprices reading and updating existing state from empirical client benchmarks targeted at 75 Mgas/s.
- **[EIP-2780](https://eips.ethereum.org/EIPS/eip-2780) (Intrinsic Gas):** Replaces the flat 21,000-gas base charge with explicit resource components.

Three companion EIPs close edge loopholes: [EIP-7778](https://eips.ethereum.org/EIPS/eip-7778) removes gas refunds from block-limit accounting, [EIP-7976](https://eips.ethereum.org/EIPS/eip-7976) raises the calldata floor to 64 gas per byte, and [EIP-7981](https://eips.ethereum.org/EIPS/eip-7981) prices access-list bytes. Informational [EIP-7904](https://eips.ethereum.org/EIPS/eip-7904) confirms that ordinary EVM compute opcodes do not need repricing.

Here is how key gas costs shift from current mainnet rules (Osaka) to Glamsterdam (Amsterdam), from [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) and [EIP-2780](https://eips.ethereum.org/EIPS/eip-2780):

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

**Higher gas units do not automatically mean higher ETH fees.** As Geth developer Marius van der Wijden [noted on X](https://x.com/vdWijden/status/2118958971151409618), expanding block capacity from 60M toward 200M gas increases supply more than threefold, which can push the gwei base fee down when demand does not saturate the block. Still, lower fees are not guaranteed: realized ETH fees depend on what gas limit operators choose (via [EIP-8261](https://eips.ethereum.org/EIPS/eip-8261)'s optional schedule, not a consensus rule) and live demand.

---

## Why gas repricing triggered a seven-week audit pause

Four days before Hoodi was scheduled to fork on 26 October, core developers [postponed the testnet](https://blog.ethereum.org/2026/10/22/glamsterdam-hoodi-delay) after ChainSecurity published [When Spent Gas Comes Back](https://www.chainsecurity.com/blog/glamsterdam-gas/) on 13 October. Their core finding: **EIP-8037 and EIP-8038 do not just raise gas prices; they alter how gas behaves inside running contracts.**

### What breaks in deployed contracts

The Ethereum Foundation created [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) alongside Marius van der Wijden's [6 November call to action](https://blog.ethereum.org/2026/11/06/glamsterdam-8037-8038), documenting **eight broken EVM assumptions** (plus two more proposed by ChainSecurity, INV-9 and INV-10):

- **Price shifts (INV-4, INV-6, INV-7, proposed INV-9):** Contracts, keepers, relayers, and wallets with hardcoded gas budgets can run out of gas. Creating new accounts, storage slots, or bytecode costs **5 to 8 times more gas**, and updating existing storage costs roughly 7,200 more per write. Fixed `2,300`-gas stipends (`transfer`/`send`) and hardcoded `21,000`-gas transfers fail whenever they touch new storage or a brand-new address.
- **Accounting shifts (INV-1, INV-2, INV-3, INV-5, INV-8, proposed INV-10):** Under EIP-8037, a reverting subcall returns its spent state gas to the caller, and clearing a newly created slot restores its 97,920 state gas immediately. Above `2^24` gas, state gas sits in a reservoir invisible to `gasleft()`. That breaks contracts that assume `gasleft()` only decreases, bill users by subtracting two `gasleft()` readings, or rely on an out-of-gas inner call to force the whole transaction to revert rather than silently recording a failure.

### What the November audits found

During November, the Ethereum Foundation worked with **ChainSecurity** and **Dedaub** while triaging direct protocol reports.

ChainSecurity's [public impact assessment](https://www.chainsecurity.com/security-audit/eip-8037-eip-8038-impact-assessment/) (18 November 2026, covering its AI-assisted code/trace scans and the EF registry as of 13 November) reported:

- **200 findings in the EIP-8037/8038 registry:** **0 Critical**, **3 High**, **30 Medium**, and **167 Low** across bridges, messaging protocols, wallets, exchanges, governance, oracles, staking protocols, and off-chain services.
- **Most require configuration updates, not redeploys:** Fixed gas budgets (INV-4) were the top failure mode. Most affected systems can raise gas limits in relayers or configs, while **24 findings require contract upgrades or migration**.
- **About 105,000 daily ETH transfers need higher gas limits:** ChainSecurity's INV-9 trace scan found roughly **105,000 plain ETH transfers per day** going to empty accounts with less than the **204,600 gas** Glamsterdam requires. Without wallet updates, those transfers fail while still burning fees.
- **22 findings outside the gas registry**, including 11 tied to Gloas (the consensus-layer upgrade), none showing permanent loss of funds.

Dedaub presented additional findings from reviewing roughly 25,000 contracts alongside ChainSecurity and EF teams at ACDT #103 (16 November) and ACDE #249 (19 November). EF reported that the three highest-severity projects had applied fixes or expected to finish by mid-December, with medium-severity timelines running to about **10 January 2027**.

### Why core developers kept EIP-8037 unchanged

On 25 November, [Ethlabs laid out the trade-off](https://ethlabs.org/writings/glamsterdam-position.html): pulling EIP-8037 forfeits Glamsterdam's roughly 3x gas-limit scaling and pushes the same repricing problem to the next fork, while rewriting the reservoir helps only a subset of affected projects at the cost of months of delay and a stranded Sepolia testnet.

At **ACDC #192 on 26 November**, execution teams reached rough consensus to **ship EIP-8037 and EIP-8038 unchanged** and reschedule Hoodi for **15 December 2026**. Two days later, [Vitalik Buterin underscored the governance lesson on X](https://x.com/VitalikButerin/status/2126577995205017693):

> "I think the complaints of people who are unhappy about EIP-8037 breaking a few contracts are valid and very reasonable. We do NOT want an Ethereum where it becomes 'prudent security advice' to have centralized upgrade hatches 'just in case' ... Given its breaking nature, Glamsterdam should not be rushed."

That compromise sets the current plan: keep the spec intact, run Hoodi on 15 December, and hold mainnet until affected teams finish migrations in early 2027.

---

## What to do, by role

### ETH holders and everyday users

- **Do nothing today.** You never need to convert or "upgrade" ETH; any prompt asking you to do so is a scam.
- **Update wallets before mainnet.** Sending ETH to an existing address stays at 21,000 gas, but sending to a brand-new empty address will need **204,600 gas**. Updated wallets handle that automatically.
- **Keep fee expectations realistic.** Expect updated gas estimates and cleaner exchange deposit tracking once [EIP-7708](https://eips.ethereum.org/EIPS/eip-7708) transfer logs roll out, not a guaranteed fee cut.

### Smart-contract and application developers

1. **Audit against the broken invariants now.** Point your coding agent at [ethereum/glamsterdam-gas-invariants](https://github.com/ethereum/glamsterdam-gas-invariants) (which includes an `AGENTS.md` audit playbook) and check deployed addresses in the EF [repricing-impact tool](https://ethereum.github.io/repricing-impact/).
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
- **Verify gas-limit configuration.** Consensus clients adopt [EIP-8261](https://eips.ethereum.org/EIPS/eip-8261)'s optional post-Gloas default schedule (operator-overridable); check client release notes because legacy flags (like Prysm's `--suggested-gas-limit`) change behavior after Gloas.
- **Plan for staking and networking updates.** [EIP-8061](https://eips.ethereum.org/EIPS/eip-8061) raises exit churn roughly 4x and consolidation churn roughly 2x (keeping activation capped at 256 ETH/epoch), shrinking the **weak-subjectivity period from about 15.7 days to about 7 days**. Clients also default to **QUIC** with **MPLEX** deprecated.
- **Builders:** Audit ePBS bidding, reveal, Payload Timeliness Committee monitoring, and [EIP-8282](https://eips.ethereum.org/EIPS/eip-8282) builder deposit contracts (invalid first-deposit proofs forfeit stake).

### Rollup teams and Layer-2 users

- **L1 EVM rules do not auto-apply to L2s.** Each rollup adopts Glamsterdam's opcodes, 64 KiB contract limit, or gas schedule on its own schedule.
- **Calldata vs. blobs:** Calldata-posting rollups pay the higher 64 gas/byte floor under [EIP-7976](https://eips.ethereum.org/EIPS/eip-7976). Blob-posting rollups use the separate blob market, which Glamsterdam does **not** reprice or resize (though [EIP-8070](https://eips.ethereum.org/EIPS/eip-8070) sparse blobpool and [EIP-8136](https://eips.ethereum.org/EIPS/eip-8136) cell-level deltas cut node bandwidth for future blob scaling).
- **Check `SELFDESTRUCT` burn dependencies.** [EIP-8246](https://eips.ethereum.org/EIPS/eip-8246) explicitly flags patterns like the OP Stack's `L2ToL1MessagePasser.burn()`.

---

## What Glamsterdam does not do

- **No mandatory 200M gas floor.** 200M is a testnet parameter and optional EIP-8261 schedule target, not a protocol consensus minimum.
- **No guaranteed fee cuts or "10,000 TPS."** Claims of a 78% gas cut, 10,000 TPS, or 90% disk savings do not come from the EIP specifications.
- **No FOCIL (inclusion lists).** [EIP-7805](https://eips.ethereum.org/EIPS/eip-7805) moved to **Hegotá** (2027), where core developers reopened debate at ACDC #192 on whether to defer FOCIL in favor of post-quantum security work (next scope decision slated for **10 December 2026**).
- **No frame transactions (EIP-8141), EOF (EIP-7692), Verkle trees, shorter slots, or new blob schedule.** Some teams test Hegotá proposals on top of Glamsterdam testnets, but none are in EIP-7773.
- **No EIP-7610.** Removed in August 2026; any page still listing it is stale.
