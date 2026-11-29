All **27 EIPs** tracked in [EIP-7773 (Hardfork Meta - Glamsterdam)](https://eips.ethereum.org/EIPS/eip-7773) and [Forkcast](https://forkcast.org/upgrade/glamsterdam/) as of **29 November 2026**, grouped by job so you can look up individual specifications without slogging through raw meta-lists.

Note on scope count: EIP-7773 currently lists **20 Scheduled for Inclusion EIPs** (up from 18 in earlier September announcements because SSZ dependency specs **EIP-7495** and **EIP-7916** are now listed directly alongside EIP-7688), plus **5 Networking EIPs** and **2 Informational EIPs**.

---

## Headliners (2 EIPs)

| EIP | Layer | Name | What it changes | Practical impact |
| --- | --- | --- | --- | --- |
| [EIP-7732](https://eips.ethereum.org/EIPS/eip-7732) | CL | Enshrined Proposer-Builder Separation (ePBS) | Moves builder bids, payload reveal, and payment settlement into the consensus protocol with a Payload Timeliness Committee. | Removes trusted relay escrow for payments; expected to widen execution validation window from about 2 s to about 9 s. Requires validator, staking-pool, and builder updates. |
| [EIP-7928](https://eips.ethereum.org/EIPS/eip-7928) | EL | Block-Level Access Lists (BALs) | Requires every block to carry an enforced map of touched accounts, storage keys, and post-transaction state values. | Enables parallel disk prefetch, parallel transaction validation, faster state-root calculation, and BAL-based syncing. No app opt-in required. |

---

## Gas repricing and resource accounting (6 EIPs)

| EIP | Layer | Name | What it changes | Practical impact |
| --- | --- | --- | --- | --- |
| [EIP-8037](https://eips.ethereum.org/EIPS/eip-8037) | EL | State Creation Gas Cost Increase | Prices permanent new state at 1,530 state gas per byte (calibrated to roughly 120 GiB/year at 150M gas) with a separate state-gas reservoir when `tx.gas > 2^24`. | New accounts (183,600 state gas), new storage slots (97,920 state gas), and bytecode (1,530/byte) cost 5 to 8 times more gas. Core focus of the November compatibility audits; confirmed unchanged at ACDC #192. |
| [EIP-8038](https://eips.ethereum.org/EIPS/eip-8038) | EL | State-Access Gas Cost Update | Reprices existing-state reads and writes from empirical client benchmarks at 75 Mgas/s (cold account access to 3,000; warm/cold existing `SSTORE` to 10,100 / 12,100; extra warm read on `EXTCODESIZE`/`EXTCODECOPY`). | Updating existing storage costs roughly 7,200 more gas per write. Contracts with fixed gas stipends and wallets/RPCs using outdated constants can fail. |
| [EIP-2780](https://eips.ethereum.org/EIPS/eip-2780) | EL | Resource-Based Intrinsic Transaction Gas | Replaces the flat 21,000 intrinsic cost with resource components. | Existing-account ETH transfer stays 21,000; self-transfer drops to 12,000; zero-value distinct call drops to 15,000; transfer creating a new empty account rises to **204,600** (21,000 + 183,600 state gas). |
| [EIP-7778](https://eips.ethereum.org/EIPS/eip-7778) | EL | Block Gas Accounting without Refunds | Gas refunds still reduce what the user pays, but no longer reduce block gas accounting. | Prevents builders from circumventing block gas limits via refunds; affects builders and gas/burn telemetry. |
| [EIP-7976](https://eips.ethereum.org/EIPS/eip-7976) | EL | Increase Calldata Floor Cost | Raises the calldata floor to 64 gas per byte (for both zero and nonzero bytes). | Shrinks worst-case block byte size; increases cost for calldata-heavy senders and calldata-posting rollups (blob posters unaffected). |
| [EIP-7981](https://eips.ethereum.org/EIPS/eip-7981) | EL | Increase Access List Cost | Charges a data surcharge on EIP-2930 access-list bytes. | Closes a loophole for stuffing blocks with cheap access lists; wallets and routers must verify whether auto-generated access lists still save gas. |

---

## Developer features and EVM cleanups (6 EIPs)

| EIP | Layer | Name | What it changes | Practical impact |
| --- | --- | --- | --- | --- |
| [EIP-7708](https://eips.ethereum.org/EIPS/eip-7708) | EL | ETH Transfers Emit a Log | Emits an ERC-20-shaped `Transfer` log for qualifying nonzero ETH transfers between distinct accounts. | Lets wallets, exchanges, and indexers track ETH moves via standard logs instead of execution traces; indexers must avoid double-counting. |
| [EIP-7954](https://eips.ethereum.org/EIPS/eip-7954) | EL | Increase Maximum Contract Size | Raises max deployed bytecode from 24 KiB to 64 KiB (65,536 bytes) and initcode from 48 KiB to 128 KiB (131,072 bytes). | Reduces need to split complex contracts, though extra bytes pay 1,530 state gas each. Compilers, deployers, and verifiers must lift old caps. |
| [EIP-7843](https://eips.ethereum.org/EIPS/eip-7843) | EL | SLOTNUM Opcode | Adds opcode `0x4b` (2 gas) returning the current beacon chain slot number. | Gives smart contracts direct slot timing without brittle timestamp math; optional for new or redeployed contracts. |
| [EIP-8024](https://eips.ethereum.org/EIPS/eip-8024) | EL | Backward Compatible SWAPN, DUPN, EXCHANGE | Adds stack-manipulation opcodes with immediate operands reaching deeper than stack depth 16. | Helps compilers avoid "stack too deep" workarounds and produce tighter bytecode in newly compiled contracts. |
| [EIP-7997](https://eips.ethereum.org/EIPS/eip-7997) | EL | Deterministic Factory Contract | Formalizes the canonical `CREATE2` factory at `0x4e59...956C` as a protocol requirement. | No behavior change on Ethereum mainnet (where it already exists); standardizes multi-chain deterministic deployments across EVM chains. |
| [EIP-8246](https://eips.ethereum.org/EIPS/eip-8246) | EL | Remove SELFDESTRUCT Burn | Keeps ETH balance intact instead of burning it in same-transaction create-and-destroy `SELFDESTRUCT` calls. | Silent behavior change with small L1 footprint, but directly impacts patterns such as OP Stack's `L2ToL1MessagePasser.burn()` and CREATE2 redeploy assumptions. |

---

## Consensus, staking, and builders (6 EIPs)

| EIP | Layer | Name | What it changes | Practical impact |
| --- | --- | --- | --- | --- |
| [EIP-7688](https://eips.ethereum.org/EIPS/eip-7688) | CL | Forward Compatible Consensus Data Structures | Transitions consensus SSZ containers to progressive structures so Merkle proof paths stay stable across future forks. | One-time migration for light clients, bridges, staking protocols, and zk proof verifiers; reduces future fork breakage. |
| [EIP-7495](https://eips.ethereum.org/EIPS/eip-7495) | CL | SSZ ProgressiveContainer | Defines the forward-compatible SSZ container type used by EIP-7688. | Explicit dependency now listed directly in EIP-7773; relevant to consensus clients and SSZ proof libraries. |
| [EIP-7916](https://eips.ethereum.org/EIPS/eip-7916) | CL | SSZ ProgressiveList | Defines unbounded progressive SSZ lists and bitlists with stable generalized indices and fewer wasted hashes on short lists. | Explicit dependency now listed directly in EIP-7773; improves hashing efficiency and proof stability for consensus data. |
| [EIP-8045](https://eips.ethereum.org/EIPS/eip-8045) | CL | Exclude Slashed Validators from Proposing | Filters slashed validators out of block-proposer selection. | Prevents wasted slots after slashing events; handled inside consensus clients. |
| [EIP-8061](https://eips.ethereum.org/EIPS/eip-8061) | CL | Increase Exit and Consolidation Churn | Increases exit churn by roughly 4x and consolidation churn by roughly 2x with a separate consolidation limit; activation cap remains 256 ETH/epoch. | Expected shorter exit and consolidation queues; shrinks the weak-subjectivity period from about 15.7 days to about 7 days (keep validator checkpoints fresh). |
| [EIP-8282](https://eips.ethereum.org/EIPS/eip-8282) | CL / EL | Builder Execution Requests | Adds dedicated builder deposit/top-up and exit request contracts on the EIP-7685 request bus for ePBS builders. | Gives builders their own registration lifecycle separate from validator deposits; wrong first-deposit signatures forfeit stake. |

---

## Supporting networking and informational EIPs (7 EIPs)

These do not alter EVM execution semantics on their own, but ship alongside Glamsterdam to make larger blocks, BALs, and PeerDAS blobs work smoothly across the p2p layer.

| EIP | Category | Name | What it does |
| --- | --- | --- | --- |
| [EIP-7975](https://eips.ethereum.org/EIPS/eip-7975) | EL Networking | `eth/70` - Partial Block Receipt Lists | Paginates large block receipt lists so replies stay under the 10 MiB p2p cap (especially as EIP-7708 adds ETH transfer logs). |
| [EIP-8159](https://eips.ethereum.org/EIPS/eip-8159) | EL Networking | `eth/71` - Block Access List Exchange | Lets peers fetch historical BALs over the `eth` protocol. |
| [EIP-8070](https://eips.ethereum.org/EIPS/eip-8070) | EL Networking | `eth/72` - Sparse Blobpool | Lets nodes sample custody-aligned blob cells instead of replicating every full blob in the EL mempool (builders still fetch in full). |
| [EIP-8189](https://eips.ethereum.org/EIPS/eip-8189) | EL Networking | `snap/2` - BAL-Based State Healing | Uses BAL state diffs instead of trie walking to heal state during snap sync. |
| [EIP-8136](https://eips.ethereum.org/EIPS/eip-8136) | CL Networking | Cell-Level Deltas for Data Column Broadcast | Broadcasts only unseen PeerDAS cells instead of whole columns, reducing consensus bandwidth. |
| [EIP-7904](https://eips.ethereum.org/EIPS/eip-7904) | Informational | Compute Gas Cost Analysis | Empirical benchmark study showing EVM compute opcodes do not need repricing to hit scaling targets. |
| [EIP-8261](https://eips.ethereum.org/EIPS/eip-8261) | Informational | Gas Limit Schedule | Optional post-Gloas consensus-client schedule for default and recommended max gas limits. Operators can override it; it is not a consensus rule. |

---

## Notable exclusions and what moved to Hegotá

| Proposal / Item | Status as of 29 Nov 2026 | Notes |
| --- | --- | --- |
| **FOCIL ([EIP-7805](https://eips.ethereum.org/EIPS/eip-7805))** | Deferred to Hegotá (under review) | Scheduled headliner for Hegotá (2027), though ACDC #192 reopened debate on whether to defer FOCIL in favor of post-quantum security work (next decision targeted for 10 December 2026). |
| **Frame Transactions (EIP-8141)** | Not in Glamsterdam | Part of Hegotá's account-abstraction and post-quantum roadmap; tested on top of Glamsterdam devnets by some client teams, not part of EIP-7773. |
| **EIP-7610** | Removed (Aug 2026) | Dropped on 20 August 2026; older pages that still mention it are stale. |
| **EOF (EIP-7692), Verkle trees, shorter slots, new blob target** | Not in Glamsterdam | Declined for Glamsterdam or scheduled for later roadmap phases. |
