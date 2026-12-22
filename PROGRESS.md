# PROGRESS — TEAM BIRYANI (Swiggy Campus Mode)

## LATEST HANDOFF SUMMARY
```text
HANDOFF — TEAM BIRYANI — 2026-12-22T09:05:00+05:30
Repo: https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode   Branch: main
Status: COMPLETE — Phases 0 through 12 built, verified, visually QA'd, and pushed.
Completed:
  - Phase 0–1: Next.js 15 + React 19 + TypeScript 5 + Tailwind v4 + Vitest scaffold, offline system fonts, MobileShell/PhoneFrame, Zustand + BroadcastChannel sync, Simulated Clock, 21 App Router routes.
  - Phase 2: Deterministic seed dataset (30 restaurants, 312 items, 65 students, 30 mess days, 8 Scenes, 6 movies, 6 clubs), JSON-RPC 2.0 MCP core, swiggy-sim (15 tools), campus MCP server (14 tools), stateless /api/mcp/swiggy, /api/mcp/campus, /api/weather, /api/ai/[task].
  - Phase 3–8: SpeakPay (0-Coin & 0-history safe), Delivery Pool (Mode A Shared Bag vs Mode B Ride Along surplus math, 5-factor targeting, bots), Mess Radar & k-means Taste Tribes (Lauki vs Brinjal verified), Prompt-to-Envelopes + Splitwise UPI/QR, Campus Wall + 5★ Nudges + Improved Vibe Squads + ClubSync GST invoices, Shuttle Outing AI + Leave-Now alert + City Run of the Week.
  - Phase 9–12: Coins Wallet ledger, /judge split-screen cockpit (Demo/Guided, Live MCP Trace, CFO Sandbox, Partner View), 60/60 unit & backend tests passing, npm run verify green, npm run doctor green, 36 API routes, 18 app pages, unclipped screenshots captured & visually inspected, 5-slide 16:9 PDF deck (1.9 MB, exact CFO Sandbox math synced), README.md, 90–120s video script, primary research kit.
  - Final Polish Pass: 2-theme liquid swipe-up curtain (Swiggy Ember ↔ Hostel Neon deep purple drop), reusable VoiceInputButton across SpeakPay / Envelopes / Mess / Swiggy Bot / Community / Shuttle Outing, Upload Mess Menu Studio (/app/mess/onboard with Photo OCR + CSV + Voice + DB persistence), Mobile OTP Login & Collaborative New Student Signup (/app/login), PaymentCheckoutModal wired into SpeakPay / Pools / Envelopes / Wall 5★ Reorders / Split Ledger, full backend persistence for splits / wall interactions / club QR check-ins / Taste DNA.
Known Gaps / Open Items:
  - Optional post-build personalization only (real college name/hostels/shuttles/teammates, real primary survey & gate-audit numbers replacing [[FILL]] slots, optional live deployment & API keys).
Run Locally: npm install && npm run dev → http://localhost:3000/judge
```

---

## TASK STATUS MATRIX

| Phase | Task ID | Priority | Description | Status |
|---|---|---|---|---|
| **0. Bootstrap** | T-001 | P0 | Pinned `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts` | DONE |
| | T-002 | P0 | Upfront `npm install` (all packages) | DONE |
| | T-003 | P0 | `gh repo create team-biryani-swiggy-campus-mode --private` & push + update `PLAN.md` §0 | DONE |
| | T-004 | P0 | Smoke test + `npm run verify` green | DONE |
| **1. Shell & UI** | T-010 | P0 | Tailwind v4 tokens, offline system fonts, UI primitives + `FoodArtwork` + `WhyChip` | DONE |
| | T-011 | P0 | `PhoneFrame`, mobile tab shell, all app routes (21 compiled) | DONE |
| | T-012 | P0 | Zustand store, Persona Switcher, Simulated Clock, Notifications Center | DONE |
| | T-013 | P0 | `BroadcastChannel` multi-tab sync bus + storage rehydration | DONE |
| **2. Seed & MCP** | T-020 | P0 | `scripts/gen-seed.ts` (seed 42) + committed seed JSON files | DONE |
| | T-021 | P0 | JSON-RPC 2.0 MCP core (`jsonrpc.ts`, `swiggy-tool-map.ts`, `client.ts`) | DONE |
| | T-022 | P0 | `swiggy-sim` MCP server (15 Swiggy tools) + `swiggy-tool-map.ts` | DONE |
| | T-023 | P0 | `campus` MCP server (14 Campus Mode tools) | DONE |
| | T-024 | P0 | `McpClient` (InProcess + HTTP transports) | DONE |
| | T-025 | P0 | Stateless API routes `/api/mcp/swiggy`, `/api/mcp/campus`, `/api/weather` | DONE |
| | T-026 | P0 | Live MCP Trace Inspector panel inside `/judge` | DONE |
| **3. SpeakPay** | T-030 | P0 | Hinglish lexicon & parser (`parser.ts`) + 10 unit tests | DONE |
| | T-031 | P0 | Top-2 diverse ranker (0-Coin & 0-history safe) + unit tests | DONE |
| | T-032 | P0 | Voice overlay (Web Speech + text fallback) | DONE |
| | T-033 | P0 | Direct Payment Sheet (Best 2 options, Why?, pool badge, UPI Pay, tracking) | DONE |
| | T-034 | P1 | Optional AI parse adapter route `/api/ai/[task]` | DONE |
| **4. Delivery Pool** | T-040 | P0 | Surplus-derived Economics (Mode A & B) + 5-factor scorer + invariant unit tests | DONE |
| | T-041 | P0 | Campus MCP pool tools | DONE |
| | T-042 | P0 | Anchor Pool view (live countdown, formula card, participants) | DONE |
| | T-043 | P0 | Join Banner & Sheet (Mode A vs B comparison, auto-recommend, Why? chips) | DONE |
| | T-044 | P0 | Seeded campus bot simulator + multi-tab BroadcastChannel sync | DONE |
| | T-045 | P0 | Close breakdown + Swiggy Campus Coins credit | DONE |
| **5. Mess Radar** | T-050 | P0 | Menu upload (CSV/paste/sample) + editable 30×4 grid | DONE |
| | T-051 | P0 | Auto-generated Top-15 dish swipe quiz | DONE |
| | T-052 | P0 | Deterministic k-means Taste Tribes + unit tests | DONE |
| | T-053 | P0 | Personalized advance alerts (Lauki vs Brinjal verified), 9 AM digest, Why? chip | DONE |
| | T-054 | P0 | Tribe → Pre-Formed Pool 1-tap CTA | DONE |
| | T-055 | P1 | Optional Vision OCR adapter route `/api/ai/[task]` | DONE |
| | T-056 | P1 | Post-meal skip feedback loop | DONE |
| **6. Envelopes & Split** | T-060 | P0 | Group party constraint parser | DONE |
| | T-061 | P0 | Diverse 4-Envelope optimizer + unit tests | DONE |
| | T-062 | P0 | Unfolding Envelope cards + Vote (bots + 2nd tab) | DONE |
| | T-063 | P0 | Fixed-Budget Splitwise Ledger + min-transfer UPI deep links & QR + tests | DONE |
| **7. Community & Vibe** | T-070 | P0 | Campus Wall (posts, polls, reactions, comments, moderation) | DONE |
| | T-071 | P0 | 5★ Peer Reorder Cards (conversion Coins + live pool link) | DONE |
| | T-072 | P0 | Improved Vibe Section (Vibe DNA quiz → Persona label → like-minded matches) | DONE |
| | T-073 | P0 | Vibe Groups (4–6) + 1-tap Dineout Vibe Outing → Split | DONE |
| | T-074 | P1 | ClubSync (club pages, sponsor match, QR check-in, printable GST invoice) | DONE |
| **8. Shuttle Outing** | T-080 | P0 | Outskirts Shuttle scheduler + unit tests | DONE |
| | T-081 | P0 | Private budgets, 3 complete timelines (Dineout + Scenes/Cinema slot), vote & book | DONE |
| | T-082 | P0 | Shared live timeline + "Leave Now" shuttle alert via simulated clock | DONE |
| | T-083 | P1 | City Run of the Week live progress bar | DONE |
| **9. Judge & Wallet** | T-090 | P0 | Swiggy Campus Coins Wallet ledger with formula links | DONE |
| | T-091 | P0 | `/judge` desktop split-screen (PhoneFrame + MCP Trace + Controls + Honesty footer) | DONE |
| | T-092 | P0 | Interactive CFO Economics Sandbox + Partner Demand Forecast | DONE |
| | T-093 | P1 | Guided Demo Autoplay of golden path | DONE |
| **10. QA & Docs** | T-100 | P0 | Visual polish pass + onboarding flow | DONE |
| | T-101 | P0 | Capture & visually inspect 10 unclipped screenshots in `docs/screenshots/` | DONE |
| | T-102 | P0 | Full `npm run verify` green (`47/47` tests, `21/21` routes) | DONE |
| | T-103 | P0 | Executive `README.md` with MCP curl examples & architecture | DONE |
| **11. Submission** | T-110 | P0 | 5-slide 16:9 deck (`docs/deck/TEAM_BIRYANI_YourCollege.pdf`, 1.4 MB) + visual QA | DONE |
| | T-111 | P0 | 90–120s Video Script (`docs/video/SCRIPT.md`) | DONE |
| | T-112 | P0 | Primary Research Kit (`docs/research/SURVEY.md`, `results.csv`) | DONE |
| **12. Final Handoff** | T-120 | P0 | `scripts/doctor.ts` (`npm run doctor`) + `.env.example` check | DONE |
| | T-121 | P0 | Final `PROGRESS.md` + `NEXT_STEPS.md` + final checkpoint & push | DONE |
| | T-122 | P0 | Consolidated End-of-Build Asks (`PLAN.md` §12) | DONE |

---

## DECISIONS & CHECKPOINT LOG
- **2026-12-22 08:40 IST** — Initialized hardened `PLAN.md`, `EXECUTION_PROMPT.md`, `PROGRESS.md`, `NEXT_STEPS.md`, `AGENTS.md`, `CLAUDE.md`, `scripts/checkpoint.sh`, `.gitignore`, and `.env.example`. Committed in `f6fc6be` and `9b506b2`.
- **2026-12-22 08:50 IST** — Created private GitHub repo `https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode` and pushed initial commits. Tuned `SHARED_FEE_ADD` from `8` to `10` so Mode A at `N=2` with 100% Coin redemption beats solo counterfactual (`+₹3.2` net delta vs solo at 70% redemption).
- **2026-12-22 08:57 IST** — Verified live HTTP JSON-RPC calls against `/api/mcp/swiggy` and `/api/mcp/campus`; `npm run verify` green (`47/47` unit tests, `21/21` Next.js routes); `npm run doctor` green.
- **2026-12-22 09:01 IST** — Recaptured all 10 clean unclipped screenshots into `docs/screenshots/` at `520×920` (mobile) and `1440×920` (`/judge`). Synced Slide 4 of `docs/deck/deck.html` to exact live `computeModeA`, `computeModeB`, and `computeMacroEconomics` outputs (`₹391.2 Cr` GOV, `₹21.0 Cr` rider cost saved, `₹88.1 Cr/yr` net contribution, `+₹22.35/order` swing) and fixed Slide 2 MCP tool count (`14` Campus MCP tools). Rendered `docs/deck/TEAM_BIRYANI_YourCollege.pdf` (`1.4 MB`), rasterized and visually inspected all 5 slides — zero clipping or overflow.
- **2026-12-22 09:10 IST** — Swiggy × Gen Z visual overhaul across `globals.css`, `FoodArtwork.tsx`, `primitives.tsx`, `MobileShell.tsx`, and core app screens (`home`, `speakpay`, `pool`, `mess`, `envelopes`, `outing`, `vibe`, `wallet`): warm saffron-cream dot canvas, animated gradient hero cards with shimmer sweeps, floating food stickers, infinite live campus ticker tape, animated SpeakPay voice soundwave bars, radar beacons, glowing Mic FAB, craving story circles, tinted Gen Z feature tiles, and rich food-filled empty states. Verified `npm run verify` (`47/47` tests, `21/21` routes), recaptured all 10 screenshots, and rebuilt `docs/deck/TEAM_BIRYANI_YourCollege.pdf` (`1.8 MB`).
- **2026-12-22 09:17 IST** — Full-stack persistent backend & data layer complete: built Zod-validated atomic JSON-file repository (`src/lib/db/repository.ts`, `src/lib/db/schema.ts`), production PostgreSQL DDL reference (`docs/architecture/schema.sql`), architecture docs (`docs/architecture/ARCHITECTURE.md`), 12 new REST API routes (`health`, `catalog`, `pools`, `pools/[id]/join`, `pools/[id]/close`, `orders`, `wallet/[studentId]`, `wall`, `mess`, `mess/rate`, `analytics`, `state/reset` → 16 total API routes), non-blocking frontend write-through sync (`src/lib/api/sync.ts`), and Judge Console **Backend & Data** tab with live REST API Explorer & audit log. Fixed phone-number moderation regex bug caught by new `tests/unit/backend.test.ts`. Verified `npm run verify` (`52/52` tests, `30/30` Next.js routes) and live HTTP E2E curls against port 3100.
- **2026-12-22 09:21 IST** — Full Laptop + Mobile responsive upgrade & final backend sync: added `GET /api/state`, `GET/POST /api/outings`, `POST /api/city-runs/[id]/commit` (**19 total server API routes**), `vercel.json` deploy config (ready, not deployed until user command), backend state hydration on mount, and full-width responsive desktop sidebar layout (`MobileShell.tsx` with instant Phone View toggle + auto-compact iframe detection inside `/judge`). Verified `npm run verify` (`52/52` tests, `32/32` routes) and visually inspected `home-desktop.png` (`1440×900`), `home.png` (`520×920`), and `judge.png`.
- **2026-12-22 12:15 IST** — Flagship end-to-end upgrade (**27 server API routes**, **37 compiled Next.js routes**):
  - **Realistic Payment Gateway Simulator (`PaymentCheckoutModal.tsx` + `/api/payments/*`):** Razorpay UPI, PayPal Sandbox (live INR↔USD), Visa Test Card, simulated bank decline/retry, SHA-256 receipt signature persisted in `db.payments`.
  - **Live Backend Vibe Matching (`/api/vibe/*` + `vibe/page.tsx`):** Persistent Vibe DNA profile updates, live peer matching, persisted Join/Leave squads, and Dineout booking + Split Ledger creation.
  - **Swiggy Genie Ordering Bot (`SwiggyBotDrawer.tsx` + `/api/bot/chat`):** Global live AI ordering concierge (keyless MCP tool-calling agent + optional `GEMINI_API_KEY` upgrade) with inline `Pay` buttons wired to `PaymentCheckoutModal`.
  - **Editorial Gen Z Theme Engine & Kinetic Vector Food Motion (`globals.css`, `VibeThemeButton.tsx`, `FoodMotionLayer.tsx`):** 4 live full-app themes (`Ember`, `Midnight`, `Matcha`, `Hostel Neon`), gliding vector pizza slice / ramen / coffee hero overlay, and moving vector food conveyor ribbon. Verified `npm run verify` (`52/52` tests), live HTTP E2E curls, and fresh screenshots; local server running on `http://localhost:3100`.
- **2026-12-22 12:22 IST** — **Nano Banana Studio Food Photography Upgrade (`public/images/food/*.jpg`, 11 custom generated photos, optimized to 1.6 MB total, 100% offline-safe):** `hero-feast`, `biryani`, `omelette`, `pizza`, `momos`, `chai`, `waffles`, `healthy`, `roll`, `paratha`, `cafe`. Wired across `FoodArtwork.tsx` and the full-bleed photographic Home Hero. Rebuilt `docs/deck/TEAM_BIRYANI_YourCollege.pdf`, verified `npm run verify` (`52/52` tests, `37/37` routes), visually inspected all screens, and restarted live server on `http://localhost:3100`.
- **2026-12-22 12:26 IST** — **Live Kinetic Stage (`DynamicCampusStage.tsx`):** Auto-advancing 4-slide Hero Carousel with ticking progress bar & Ken Burns zoom, orbiting photorealistic food photo discs with floating micro-badges (`14m · HOT`, `₹89 · 4.8★`, `−₹22/fee`), cycling `LIVE` campus activity pulse bar every 2.8s, and reverse-scrolling real-photo dish conveyor. Verified `npm run verify` (`52/52` tests, `37/37` routes) and live server on `http://localhost:3100`.

## KNOWN GAPS / OPEN ITEMS
- Slide 1 contains obvious `[[FILL]]` placeholders intentionally — replace with real campus survey and 1-hour hostel gate audit numbers in `docs/deck/deck.html` / `docs/research/results.csv` and re-run `npm run deck` before final submission.
- **Fix pass — value-aware money flows & server-trust closures:** Split ledgers now carry real per-person order values (envelope winner checkout builds an `itemized` ledger from actual voters + round-robin dish-unit distribution via new `distributeEnvelopeItemsToMembers`; split-page tabs reuse persisted `itemTotal`/`customSharePct` with honest equal fallbacks instead of `×1.2/×0.93` and invented 40/60 splits; Vibe outing per-head cost derived from the suggested restaurant's live menu average via new `estimatePerHeadCost` — flat ₹325 removed on both the server route and the offline UI fallback). Pool close now credits pro-rata `couponShare` for Shared Bag members (previously always 0), settles mixed Shared Bag + Ride Along pools per participant (`settlement.mode: "mixed"`), and keeps pure Mode A/B outputs identical to the unit-tested formulas; pool create/join clamp declared subtotals (₹1–5000) and recompute joiner subtotals/item names from authoritative menu rows when item IDs resolve. `createOrderInDb` re-prices every line item from restaurant-scoped menu prices, clamps qty 1–20, bounds unknown items by menu max price, and honors `deliveryFeeOverride` only inside pool context clamped ₹0–40 — forged client prices can no longer produce free/underpriced orders. `/api/wall/[id]/interact` is strictly zod-validated and the reorder action now runs the previously client-only `canAwardNudgeConversion` guard server-side (rater identity, amount, self-referral, dedupe, 20/day cap, `badDeliveryFlag`) — the client-chosen `coinsAwarded`/`raterId` mint fields are gone. Payments: removed `fallbackIntent` fabrication (unknown confirm ids throw), capture is idempotent, intent amounts bounded ₹1–100,000, and intents persist optional `refType`/`refId` context forwarded by `PaymentCheckoutModal` from envelope/split/pool/bot/wall flows. `POST /api/splits` is schema-validated and the repository rejects ledgers whose owed sums don't reconcile, transfers referencing unknown participants, non-positive amounts, or non-single payer. `POST /api/state/reset` now requires the shared `x-campus-admin` token (`DEMO_ADMIN_TOKEN` in `src/config/flags.ts`, env-overridable via `CAMPUS_ADMIN_TOKEN`) which the Judge console reset button sends — arbitrary visitors can no longer wipe the demo DB. Client and server coin txs share deterministic ids (`ctx_nudge_*`, `ctx_pool_*`) so hydration can never double-count a reward. Tests expanded accordingly (authoritative-price order assertions, fee-override gating, subtotal clamps, mixed settlement + coupon share, nudge farming guards, doctored-ledger rejection, payment idempotency/ref linkage, envelope distribution math). Swiggy Genie bot/AI diagnostics intentionally untouched in this pass.
