# PROGRESS — TEAM BIRYANI (Swiggy Campus Mode)

## LATEST HANDOFF SUMMARY
```text
HANDOFF — TEAM BIRYANI — 2026-12-22T08:40:00+05:30
Repo: (pending T-003 gh repo create) @ initial-plan   Branch: main
Completed: Strategy finalized (Swiggy_CampusMode_Final_Rank1_Blueprint.pdf); Master Execution Plan (PLAN.md), EXECUTION_PROMPT.md, AGENTS.md, CLAUDE.md, scripts/checkpoint.sh, .gitignore, .env.example created and committed locally.
In Progress: Ready to start Phase 0 (T-001: Bootstrap Next.js 15 + Tailwind v4 + Vitest + npm install + GitHub repo creation).
Next 5 Concrete Steps:
  1. T-001: Write pinned package.json, tsconfig.json, next.config.ts, postcss.config.mjs, vitest.config.ts
  2. T-002: Run npm install upfront (all dependencies across Phases 0–12)
  3. T-003: Check gh auth status, create private repo team-biryani-swiggy-campus-mode, push initial branch, write REPO_URL into PLAN.md §0
  4. T-004: Add smoke test & verify `npm run verify` passes cleanly
  5. Phase 1 (T-010..T-013): Build Swiggy design system, PhoneFrame, 22 route stubs, Zustand stores, simulated clock & BroadcastChannel
Known Gaps / Bugs: None (clean greenfield pre-bootstrap).
Run Locally: (available after Phase 0) npm install && npm run dev → http://localhost:3000/judge
```

---

## TASK STATUS MATRIX

| Phase | Task ID | Priority | Description | Status |
|---|---|---|---|---|
| **0. Bootstrap** | T-001 | P0 | Pinned `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts` | PENDING |
| | T-002 | P0 | Upfront `npm install` (all packages) | PENDING |
| | T-003 | P0 | `gh repo create team-biryani-swiggy-campus-mode --private` & push + update `PLAN.md` §0 | PENDING |
| | T-004 | P0 | Smoke test + `npm run verify` green | PENDING |
| **1. Shell & UI** | T-010 | P0 | Tailwind v4 tokens, offline system fonts, UI primitives + `FoodArtwork` + `WhyChip` | PENDING |
| | T-011 | P0 | `PhoneFrame`, mobile tab shell, route stubs for all 22 screens | PENDING |
| | T-012 | P0 | Zustand store, Persona Switcher, Simulated Clock, Notifications Center | PENDING |
| | T-013 | P0 | `BroadcastChannel` multi-tab sync bus | PENDING |
| **2. Seed & MCP** | T-020 | P0 | `scripts/gen-seed.ts` (seed 42) + 9 committed seed JSON files | PENDING |
| | T-021 | P0 | JSON-RPC 2.0 MCP core (`jsonrpc.ts`, `types.ts`, `trace.ts`) | PENDING |
| | T-022 | P0 | `swiggy-sim` MCP server (15 Swiggy tools) + `swiggy-tool-map.ts` | PENDING |
| | T-023 | P0 | `campus` MCP server skeleton | PENDING |
| | T-024 | P0 | `McpClient` (InProcess + HTTP transports) | PENDING |
| | T-025 | P0 | Stateless API routes `/api/mcp/swiggy`, `/api/mcp/campus`, `/api/weather` | PENDING |
| | T-026 | P0 | Live MCP Trace Inspector panel | PENDING |
| **3. SpeakPay** | T-030 | P0 | Hinglish lexicon & parser (`parser.ts`) + 10 unit tests | PENDING |
| | T-031 | P0 | Top-2 diverse ranker (0-Coin & 0-history safe) + unit tests | PENDING |
| | T-032 | P0 | Voice overlay (Web Speech + text fallback) | PENDING |
| | T-033 | P0 | Direct Payment Sheet (Best 2 options, Why?, pool badge, UPI Pay, tracking) | PENDING |
| | T-034 | P1 | Optional Gemini parse route `/api/ai/parse` | PENDING |
| **4. Delivery Pool** | T-040 | P0 | Surplus-derived Economics (Mode A & B) + 5-factor scorer + invariant unit tests | PENDING |
| | T-041 | P0 | Campus MCP pool tools | PENDING |
| | T-042 | P0 | Anchor Pool view (live countdown, formula card, participants) | PENDING |
| | T-043 | P0 | Join Banner & Sheet (Mode A vs B comparison, auto-recommend, Why? chips) | PENDING |
| | T-044 | P0 | Seeded campus bot simulator + multi-tab BroadcastChannel sync | PENDING |
| | T-045 | P0 | Close breakdown + Swiggy Campus Coins credit | PENDING |
| **5. Mess Radar** | T-050 | P0 | Menu upload (CSV/paste/sample) + editable 30×4 grid | PENDING |
| | T-051 | P0 | Auto-generated Top-15 dish swipe quiz | PENDING |
| | T-052 | P0 | Deterministic k-means Taste Tribes + unit tests | PENDING |
| | T-053 | P0 | Personalized advance alerts (Lauki vs Brinjal verified), 9 AM digest, Why? chip | PENDING |
| | T-054 | P0 | Tribe → Pre-Formed Pool 1-tap CTA | PENDING |
| | T-055 | P1 | Optional Gemini Vision OCR `/api/ai/ocr` | PENDING |
| | T-056 | P1 | Post-meal skip feedback loop | PENDING |
| **6. Envelopes & Split** | T-060 | P0 | Group party constraint parser | PENDING |
| | T-061 | P0 | Diverse 4-Envelope optimizer + unit tests | PENDING |
| | T-062 | P0 | Unfolding Envelope cards + 60s Vote (bots + 2nd tab) | PENDING |
| | T-063 | P0 | Fixed-Budget Splitwise Ledger + min-transfer UPI deep links & QR + tests | PENDING |
| **7. Community & Vibe** | T-070 | P0 | Campus Wall (posts, data-URL photos, polls, reactions, comments, moderation) | PENDING |
| | T-071 | P0 | 5★ Peer Reorder Cards (conversion Coins + live pool link) | PENDING |
| | T-072 | P0 | Improved Vibe Section (Vibe DNA quiz → Persona label → like-minded matches) | PENDING |
| | T-073 | P0 | Vibe Groups (4–6) + 1-tap Dineout Vibe Outing → Split | PENDING |
| | T-074 | P1 | ClubSync (club pages, sponsor match, QR check-in, printable GST invoice) | PENDING |
| **8. Shuttle Outing** | T-080 | P0 | Outskirts Shuttle scheduler + unit tests | PENDING |
| | T-081 | P0 | Private budgets, 3 complete timelines (Dineout + Scenes/Cinema slot), vote & book | PENDING |
| | T-082 | P0 | Shared live timeline + "Leave Now" shuttle alert via simulated clock | PENDING |
| | T-083 | P1 | City Run of the Week live progress bar | PENDING |
| **9. Judge & Wallet** | T-090 | P0 | Swiggy Campus Coins Wallet ledger with formula links | PENDING |
| | T-091 | P0 | `/judge` desktop split-screen (PhoneFrame + MCP Trace + Controls + Honesty footer) | PENDING |
| | T-092 | P0 | Interactive CFO Economics Sandbox + Partner Demand Forecast | PENDING |
| | T-093 | P1 | Guided Demo Autoplay of golden path | PENDING |
| **10. QA & Docs** | T-100 | P0 | Visual polish pass + onboarding flow | PENDING |
| | T-101 | P0 | Capture & visually inspect screenshots in `docs/screenshots/` | PENDING |
| | T-102 | P0 | Full `npm run verify` green (≥40 tests) | PENDING |
| | T-103 | P0 | Executive `README.md` with MCP curl examples & architecture | PENDING |
| **11. Submission** | T-110 | P0 | 5-slide 16:9 deck (`docs/deck/TEAM_BIRYANI_YourCollege.pdf`, <20 MB) + visual QA | PENDING |
| | T-111 | P0 | 90–120s Video Script (`docs/video/SCRIPT.md`) | PENDING |
| | T-112 | P0 | Primary Research Kit (`docs/research/`) | PENDING |
| **12. Final Handoff** | T-120 | P0 | `scripts/doctor.ts` (`npm run doctor`) + `.env.example` check | PENDING |
| | T-121 | P0 | Final `PROGRESS.md` + `NEXT_STEPS.md` + final checkpoint & push | PENDING |
| | T-122 | P0 | Consolidated End-of-Build Asks (§12) | PENDING |

---

## DECISIONS & CHECKPOINT LOG
- **2026-12-22 08:40 IST** — Initialized hardened `PLAN.md`, `EXECUTION_PROMPT.md`, `PROGRESS.md`, `NEXT_STEPS.md`, `AGENTS.md`, `CLAUDE.md`, `scripts/checkpoint.sh`, `.gitignore`, and `.env.example`. Ready for Phase 0 execution.

## KNOWN GAPS / OPEN ITEMS
- None yet.
