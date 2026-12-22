# TEAM BIRYANI — Swiggy Campus Mode — MASTER EXECUTION PLAN

> **Single source of truth.** Any AI agent or teammate who receives only this file (`PLAN.md`) plus the repo can resume and complete the entire Rank-1 build without any prior chat context.
>
> - **Competition:** Swiggy Food for Thought Challenge 2.0 (`foodforthoughtchallenge.in`) — **Target: RANK 1**
> - **Team Name:** **TEAM BIRYANI** *(always ALL CAPS in UI, deck, PDF filename, and README)* — Tanish Shitanshu (Lead), Mohit, Sukhraj, Trishay
> - **Git Author (ALL commits):** `Tanish Shitanshu <tanish.shitanshu@gmail.com>` *(NEVER add Co-Authored-By or AI trailers)*

---

## 0. RESUME PROTOCOL (READ FIRST ON EVERY SESSION / HANDOFF)

| Field | Value |
|---|---|
| Local workspace | `/Users/tanishshitanshu/Desktop/project_Swiggy` |
| GitHub repo | `https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode` |
| Default branch | `main` |
| Live progress | `PROGRESS.md` (status table, decisions, known gaps, handoff block) |
| Immediate queue | `NEXT_STEPS.md` (next 5–10 concrete actions with exact file paths) |
| Local checkpoint | `bash scripts/checkpoint.sh "T-xxx: short summary"` |
| Push command | `git push origin main` *(run as its own standalone command so prefix auto-approval works)* |

**Resume checklist (for any LLM / friend taking over):**
1. If not cloned yet: `git clone <REPO_URL> project_Swiggy && cd project_Swiggy && npm install`.
2. Read in order: `PLAN.md` → `PROGRESS.md` → `NEXT_STEPS.md`.
3. Run `git log --oneline -15` and `npm run verify` (once bootstrapped) to verify clean green baseline.
4. Start immediately from the first `PENDING` or `IN_PROGRESS` task in `NEXT_STEPS.md`. Never redo `DONE` tasks.
5. Follow §9 (Git/GitHub) and §10 (Periodic Checkpoints & Session-Limit Handoff) strictly.

---

## 1. COMPETITION RUBRIC & RANK-1 STRATEGY

- **Official Problem Statement:** *"What should Swiggy build next for India's college students?"*
- **Core Scope:** **Food Delivery & Swiggy Dineout** (plus Swiggy Scenes). Two required outcomes: **Driving Preference** and **Building Stickiness**. Official focus areas explicitly include food ordering/discovery, dining out, delivery/fulfilment, affordability/rewards, campus communities/occasions, and **AI-led solutions**.
- **Exact Round-1 Weightage:**
  - **70% Business Case:** Strict **5-slide PDF** (<20 MB, named `TEAM_BIRYANI_[College].pdf`) covering: (1) Campus Insight & Primary Research, (2) Proposed Solution, (3) User Journey & Experience, (4) Business Impact, (5) Execution Plan.
  - **30% Prototype:** Functional or simulated **web app** + **90–120 sec video walkthrough**.
- **Executive Framing (What Wins Rohit Kapoor & Swiggy Leadership):**
  - Swiggy already shipped *DeskEats* for corporate tech parks, *Student Rewards* (3,500+ campuses), *99 Store / Toing*, *Bolt*, *Campus Streaks*, and **Swiggy MCP** (60+ tools) — and shut down *Snacc* (proving CapEx-heavy hardware/kitchens are a non-starter).
  - **Swiggy Campus Mode** is the missing 4-year college counterpart to DeskEats: **₹0 hardware CapEx, zero fleet overhaul**, built natively on **Swiggy MCP**, converting students into habitual Food + Dineout users at near-₹0 CAC who graduate seamlessly into DeskEats & Swiggy One BLCK.
- **6 Non-Negotiable Rank-1 Differentiators in This Build:**
  1. **Authentic Swiggy Feel:** Mobile-first 390×844 UI in Swiggy's design language, smooth spring sheets, crisp offline-safe custom visual dish cards, zero broken images.
  2. **Genuine Swiggy MCP Architecture:** Real JSON-RPC 2.0 MCP endpoints (`/api/mcp/swiggy` & `/api/mcp/campus`), mirrored Swiggy tool catalog, live MCP Trace Inspector, and a clean switch to live `mcp.swiggy.com` (OAuth 2.1 + PKCE, read-only).
  3. **Zero Arbitrary Magic Numbers:** Every fee split, Swiggy Coin reward, notification target, Mess skip alert, and Vibe match is computed by a documented, unit-tested formula with an interactive **"Why?"** explainer chip in the UI.
  4. **Single-Operator Multi-User Demo:** Persona switcher + multi-tab `BroadcastChannel` sync + seeded campus bot simulation + simulated clock presets (`9:00 AM`, `8:05 AM`, `5:55 PM`, `6:15 PM`) so one person can demo every social flow smoothly.
  5. **Interactive CFO Economics Sandbox:** Judges can drag sliders (campuses, adoption, avg pool size, redemption rate) and verify Swiggy stays contribution-margin positive under every scenario.
  6. **100% Keyless First:** Runs completely offline/keyless with deterministic rule-based engines; optional API keys (Gemini, Swiggy OAuth, Vercel) are asked ONCE at the very end (§12).

---

## 2. FROZEN PRODUCT SPECIFICATION (DO NOT DRIFT OR ADD UNREQUESTED FEATURES)

Priority tags: **P0** = Must Ship · **P1** = Should Ship · **P2** = Nice-to-Have only if P0+P1 are green.

### 2.1 Campus Context Brain (Shared Layer) — P0
- Verified student badge assumed via existing **Swiggy Student Rewards** (`Verified · [College]`).
- **2-Part Onboarding (~90s):**
  1. **Taste DNA:** Diet (`veg`, `egg`, `non-veg`, `jain`), spice level, favourite cuisines, meal budget band, protein focus (`yes/no`), allergens, plus **menu-derived mess dish ratings** (§2.3).
  2. **Vibe DNA:** Interests, food vibe, social energy, availability slots, group size, women-only group option (§2.6).
- **Live Context Signals:** Past order "usuals", live weather (Open-Meteo free keyless API with offline cache), uploaded monthly mess menu, exam calendar, outskirts campus shuttle timetable, and simulated clock.

### 2.2 SpeakPay — Voice/Text to Best 2 Options + Payment Page (~4 sec) — P0
- **Entry:** Prominent mic button on Home + sticky global search bar. Uses browser Web Speech API (`en-IN`) with instant typed fallback (works in every browser).
- **Works for First-Time Users AND Zero Swiggy Coins:** Never blocks on Coins balance or past order history.
- **Covers Both Scenarios:**
  - *Quick everyday craving / first-time order:* e.g., `"bread omelette"`, `"2 anda paratha aur chai"`, `"kuch spicy under 150"`.
  - *No-subscription repeat "usuals":* e.g., `"order my usual roll from Melrose"` — eliminates rigid weekly/monthly tiffin subscriptions while skipping 12 screens.
- **Direct Output — The Payment Sheet Opens Immediately:**
  - Top: **Best 2 Options** as selectable cards (Option 1 pre-selected; Option 2 from a **different restaurant** on the complementary axis: *Best Value* or *Fastest*). Each card has a **"Why this?"** popover explaining exact score factors.
  - Pool integration: If an open **Live Delivery Pool** exists for either option's restaurant, displays a live badge: *"Join live pool → save ₹22 delivery!"*.
  - Bottom: Clear itemized bill + optional Swiggy Coins toggle *(shown ONLY if user's Coin balance > 0)* + 1-tap UPI Pay buttons → success animation → simulated live order tracking.
- **Acceptance:** As brand-new persona **Tanish** (0 past orders, 0 Coins), typing `"bread omelette"` opens the Payment Sheet with 2 distinct restaurant options in <1.5s (keyless) / <4s (Gemini), lets him switch between options, inspect "Why this?", and pay cleanly.

### 2.3 Mess Radar — Menu Upload → Auto Taste Questionnaire → Taste Tribes → Advance Alerts — P0
1. **Upload Monthly Hostel Mess Menu:** Accepts image/PDF (Gemini Vision OCR when keyed), CSV or pasted text (keyless parser), OR *"Load Sample Hostel B Menu"*. Displays an **editable calendar grid** (30 days × 4 meals) so OCR/paste typos can be corrected.
2. **Menu-Derived Taste Questionnaire (NOT Generic / NOT Random):** Automatically parses distinct dishes from the uploaded menu, normalizes synonyms (`lauki`/`ghiya` → `lauki`; `baingan`/`brinjal` → `brinjal`), selects the **top 15 repeating dishes**, and generates a **45-second swipe quiz** (*Love / OK / Skip*).
3. **Taste Tribes Clustering:** Students with similar questionnaire vectors are clustered deterministically via seeded k-means (§3.4). Tribes receive data-driven names from their shared Skip dishes (e.g., *"Lauki-Skippers"*, *"Brinjal-Skippers"*, *"Kadhi-Skippers"*).
4. **Personalized Advance Alerts (Zero Random Spam):** For each upcoming meal, computes individual `pSkip(u, meal)`. Sends advance alerts (9:00 AM digest + T−2h reminder) **ONLY** to students with `pSkip ≥ 0.60`.
   - *Example:* On Lauki dinner day, Riya (who marked Lauki = *Skip*) gets: *"Tonight's dinner: Lauki Chana. You marked Lauki as Skip. `<N>` Lauki-Skippers in your tribe are skipping too — pre-join the 7:45 PM Mess-Escape Pool?"*. Tanish (who marked Lauki = *Love*) receives **ZERO alert**. On Brinjal day, only *Brinjal-Skippers* are notified!
   - Every alert carries a **"Why am I seeing this?"** chip citing their exact questionnaire response + tribe count.
5. **Tribe → Pre-Formed Pool CTA:** 1-tap pre-join into a Mess-Escape Delivery Pool from the tribe's top-rated nearby kitchen.
6. **Feedback Loop (P1):** Post-meal 1-tap *"Did you skip?"* updates historical skip rate.
7. **Partner Demand Forecast (in Judge Console):** Anonymized restaurant signal (*"Predicted skip spike tonight: `<N>` students at Block B"*), feeding high-margin Mess-Escape combos & ads.

### 2.4 Live Campus Delivery Pool (Mohit's Idea — Non-Arbitrary Economics + Shared vs. Ride-Along) — P0
- **Trigger:** An anchor student (e.g., **Mohit**) places a normal order from restaurant `R` (e.g., *Melrose Biryani House*) to campus drop zone `Z` (hostel gate cluster).
- **Zero Anchor Delay:** Pool join window `W = clamp(prepETA - 8 min, 2, 5)` runs **concurrently with kitchen prep**. If 0 students join, Mohit's order delivers normally at zero delay/penalty.
- **Relevance-Targeted Notifications (NEVER Random Spam):** Scored by 5-factor formula (§3.1: restaurant affinity, live in-app intent, Taste Tribe match, time-of-day habit, mutual friend; threshold `s ≥ 0.45`, cap 2 pings/day). Users currently browsing `R`/same cuisine get an **in-app live banner**; high-affinity offline peers get a push card. Named (`"Mohit just ordered…"`) ONLY for mutual friends; anonymous (`"A student at Block B Gate…"`) for everyone else. Every ping has **"Why did I get this?"** chips.
- **Two Join Modes — App Compares Both Side-by-Side & Auto-Recommends Maximum Student Advantage:**
  - **Mode A — "Shared Bag" (One Combined Order, One Drop):** Single cart from same restaurant `R`. Total pooled delivery fee `F_shared(N)` is **split directly at checkout**, **PLUS** combined subtotal can unlock restaurant coupon thresholds (e.g., ₹75 off above ₹499, split pro-rata by item subtotal!). Each person still pays only their own share in-app (nobody fronts the group!). Anchor also earns a formula-based **Pool-Starter Bonus in Swiggy Campus Coins** from the rider surplus!
  - **Mode B — "Ride Along" (Separate Private Order, Same Rider Trip):** Completely private checkout & invoice (same restaurant `R` OR cluster-mate within 300m with compatible prep time). Student pays standard delivery fee at checkout; when pool closes, **65% of the real rider logistics surplus is credited back as locked-in Swiggy Campus Coins** (weighted **1.5× Anchor / 1.0× Joiner** — exact formula in §3.3, ZERO arbitrary 25/15 numbers!).
  - **Auto-Recommendation Rule:** App computes exact `₹` net benefit of Mode A vs. Mode B and highlights the winner for that student (e.g., *"Recommended: Shared Bag — saves ₹43 total (₹24 delivery + ₹19 coupon share) vs. 13 Coins on Ride Along"*).
- **Acceptance:** Tab 1 (Mohit) orders from Melrose → opens Anchor Pool view with live countdown. Tab 2 (Riya, high affinity + mutual friend) receives live banner within 1s via `BroadcastChannel` with "Why?" chips and A-vs-B comparison → joins in Mode A → 2 seeded bots join (`N = 4`) → closing breakdown displays exact formula, per-student savings, Mohit's Coins, and Swiggy P&L delta.

### 2.5 Prompt-to-Envelopes Group Party + Vote + Fixed-Budget Split — P0
- **Prompt Input:** Natural Hinglish text or voice (e.g., `"Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg"`).
- **MCP Optimization:** Parses constraints → fetches live/sim menus via Swiggy MCP → generates **3 to 4 clickable Meal Envelopes** (*Crowd-Pleaser*, *Max Food per ₹*, *Top-Rated*, *Wildcard*) strictly within budget (including delivery, platform fee, 5% GST), meeting portion targets (`headcount × hunger`) and veg/non-veg counts (§3.6).
- **20–60s Group Vote:** Clicking any Envelope unfolds its full dish list, portion check, and rating. Shareable vote state works across simulated friends + live second tab, with deterministic tie-breaker (rating → lower price).
- **Fixed-Budget Splitwise Ledger (§3.7):** Winning Envelope enters hard-cap cart → equal / itemized / custom split → minimum-transfer debt simplification → standard UPI deep links (`upi://pay?...`) + scannable QR codes (`qrcode` package). Zero RBI escrow!

### 2.6 Community Hub — Campus Wall + Improved Vibe Section + ClubSync — P0 (Wall & Vibe), P1 (ClubSync)
- **Tab 1 — Swiggy Campus Wall (P0):** Verified college-only feed with text/photo posts (client data-URL uploads), quick polls, reactions, comments, and auto-generated **5★ Peer Reorder Cards** (*"Mohit rated Melrose Chicken Biryani 5★ — 1-tap reorder"*, named for friends / anonymous college aggregate otherwise). Cross-links automatically if a 5-min Pool is currently live for that restaurant! Rater earns **5 Swiggy Campus Coins ONLY on genuine peer order conversions** (cap 20/day, distinct verified accounts). Moderation via Gemini safety classifier when keyed, blocklist + report button keyless.
- **Tab 2 — Vibe Section / Improved VibeTable (P0):**
  - **Interests & Vibe DNA Quiz (8–10 questions):** Interests (F1, cricket, anime, gaming, coding, music, gym, startups, books, cinema), food vibe (café-hopper, street-food explorer, budget feaster, late-night snacker, high-protein), social energy (chill → high), meal budget band, weekly availability slots, preferred group size (4–6), and **women-only group toggle**.
  - **Persona Discovery + Like-Minded Linking:** Generates a memorable **Vibe Persona** (30+ deterministic combinations, upgraded by Gemini when keyed, e.g., *"Late-Night Code & Chai Crew"*, *"Midnight Maggi Philosopher"*), shows top compatible student matches with exact overlap percentage & shared-interest chips ("Why matched?"), and forms **Vibe Groups (4–6 students)** (§3.5).
  - **1-Tap Vibe Outing:** Auto-selects a nearby Dineout eatery matching the group's overlapping budget, dietary needs, and common availability → books table → opens Split Ledger.
  - **Safety:** College ID verified only, first name + department only (no phone numbers), public venues only, women-only group option, report & block.
- **Tab 3 — ClubSync (Tech & Non-Tech Clubs — P1):** Verified club pages (Coding, Robotics, Dance, Music, Drama, Sports). Club posts event (date, headcount, budget) → sponsor-match engine (§3.9) pairs local kitchens & brands offering 30–40% co-funded event food in exchange for verified student QR check-ins (`qrcode`) + printable treasurer-ready **GST-style invoice**.

### 2.7 Shuttle-Synced Outing Planner (Sukhraj's Complete Food + Entertainment Package) — P0 (Planner), P1 (City Run)
- **Inputs:** Date, group size, **private per-head budgets** (each member enters secretly; planner constrains by `min(budgets)` without ever exposing who set the floor!), plus Taste DNA preferences.
- **Complete Shuttle-Synced Timelines (3 Options):** Anchored to configurable campus shuttle timetable (`campus → city` and `city → campus`), sequencing: outbound shuttle → **Dineout meal** → **Swiggy Scenes event OR nearby mall cinema showtime** → optional dessert → return shuttle with **15-min safety buffer** (§3.10).
- **Movie Handling (Complete Package, Zero BookMyShow Dependency):** Uses seeded mall cinema showtimes paired with Dineout restaurants in the same mall + a clearly labelled external *"Book Seats"* deep-link; Swiggy Dineout tables and Swiggy Scenes events book natively via MCP.
- **Vote + Shared Live Timeline + "Leave Now" Alert:** Group votes on 3 plans → books winning timeline → triggers **"Leave Now to Catch the 7:00 PM Shuttle!"** alert (`returnShuttle - travelTime - 15m`) via in-app banner + browser Notification API + simulated clock trigger!
- **City Run of the Week (P1):** Weekly student poll on one weekend hangout hub — once 20+ verified students commit (live progress bar), unlocks a 30–35% restaurant-funded student deal.

### 2.8 Swiggy Campus Coins Wallet — P0
- Full transparent ledger of every earn & redeem transaction with exact **formula breakdown** link.
- Rules: `1 Coin = ₹1` spendable **strictly inside Swiggy** (Food, Dineout, and noted as redeemable on Instamart too); daily earn cap `40 Coins`; max redemption `20%` of order bill; expires in 30 days to drive rapid repeat habit.

### 2.9 Judge & Executive Console (`/judge` — Desktop Split Screen) — P0 (Core), P1 (Guided Demo)
- **Left Panel:** Live interactive app inside a crisp 390×844 `PhoneFrame`.
- **Right Panel (Tabbed):**
  1. **Live MCP Inspector:** Streams every real-time MCP call (`server`, `tool`, JSON `args`, `latencyMs`, `result summary`), plus toggle between `In-Process` and `HTTP JSON-RPC` transports, plus Live `mcp.swiggy.com` status badge.
  2. **Demo Controls:** Instant Persona Switcher (Tanish, Mohit, Riya, Sukhraj, Trishay), Simulated Clock Presets (`8:05 AM SpeakPay`, `9:00 AM Mess Digest`, `5:55 PM Melrose Pool`, `6:15 PM Shuttle Leave-Now`), and `Simulated Campus Bots: ON/OFF`.
  3. **CFO Economics Sandbox:** Live sliders for Campuses (`10–1500`), Monthly Orders/Student, Pool Adoption %, Avg Pool Size `N (2–6)`, Rider Costs, Coin Redemption %, Ad Lift → real-time GOV, Delivery Savings, Coin Liability, and Net Contribution Profit *(clearly labelled "Illustrative Model — Adjustable Assumptions")*.
  4. **Partner Intelligence View:** Live anonymized Mess-Escape skip forecast by hostel block + City Run commitments + Envelope Ad auction preview.
  5. **Guided Demo Autoplay (P1):** One-click walkthrough button stepping cleanly through §14's golden path for recording the 90–120s video!
- **Persistent Honesty Footer:** *"TEAM BIRYANI Prototype · Sandbox data via Simulated Swiggy MCP · Live mode connects to mcp.swiggy.com via OAuth 2.1 (read-only)"*.

### 2.10 Strictly Out of Scope (Do Not Build)
- Full Swiggy Instamart grocery catalog/checkout *(only mention Instamart as an eligible Swiggy Campus Coins redemption sink)*.
- Religion or ethnicity profiling fields *(strictly banned — use neutral dietary tags)*.
- Restaurant IoT / kitchen machine sensors / store staffing automation.
- Multi-day persistent trip ledgers & custom restaurant POS hardware integration *(documented cleanly as Phase 2 roadmap text only)*.
- Native third-party movie ticketing checkout or real payment gateway money movement.

---

## 3. EXACT ALGORITHMS & UNIT ECONOMICS (ALL CONSTANTS IN `src/config/*.ts`)

### 3.1 Delivery Pool Targeting (`src/lib/domain/pool.ts → scorePoolCandidate`)
```ts
eligible(u) = sameCampus && sameGateCluster(u.dropZone, Z) && u.poolOptIn
              && !orderedInLast(u, 45) && pingsToday(u) < 2
              && (!isQuietHours(now) || liveIntent(u) > 0)

score(u) = 0.35 * affinity(u, R)        // past orders from R (0..1); fallback: Taste DNA cuisine match * 0.6
         + 0.30 * liveIntent(u)         // viewing R or same cuisine <10m = 1.0; app open = 0.5; offline = 0
         + 0.15 * tribeMatch(u, R)      // R in top-5 restaurants of u's Taste Tribe = 1.0
         + 0.10 * timeHabit(u, now)     // share of u's orders within hour(now) ± 1h
         + 0.10 * socialTie(u, anchor)  // mutual friend = 1.0; same hostel = 0.3; else 0

// Select top-K candidates with score >= 0.45, K = min(15, 5 * (POOL_MAX - 1))
// Channel: liveIntent >= 0.5 ? "in-app-banner" : "push"
// Store top 2 scoring reasons as human-readable "Why?" chips on every notification
// Bot join probability (seeded PRNG): pJoin = clamp(0.15 + 0.60 * score(u), 0, 0.90)
```

### 3.2 SpeakPay Ranking (`src/lib/domain/speakpay.ts`)
- **Hinglish Parser (`src/lib/ai/parser.ts`):** Rule-based parser + lexicon (`anda`→egg, `chai`→tea, `kuch spicy`→spice:high, `under 150`→maxPrice:150, `2`/`do`→qty:2, `usual`/`daily`/`hamesha`→isUsual:true, `from <X>`→restaurantHint). Upgraded by Gemini function calling when `GEMINI_API_KEY` is present; rule-based parser is always the instant fallback.
- **Hard Filters:** Open at `now`, deliverable to `u.dropZone`, respects Taste DNA `diet` & `allergens`, respects parsed `maxPrice`.
- **Composite Score:** `0.30*tasteFit + 0.25*ratingNorm + 0.20*etaScore + 0.15*valueScore + 0.10*reliability + (isPastUsual ? 0.50 : 0)`. For first-time users (no history/quiz), `tasteFit` falls back gracefully to campus popularity & protein/diet defaults (never NaN, never empty).
- **Top-2 Diverse Selection:**
  - `Option 1`: Highest overall score (`tag = isPastUsual ? "Your Usual" : "Top Match"`).
  - `Option 2`: Best candidate **from a different restaurant** with `score >= 0.60 * opt1.score`, picked on the complementary axis: if Option 1 is not cheapest → lowest total price (`tag = "Best Value"`); else → shortest ETA (`tag = "Fastest"`).
  - **Zero-Coin Guarantee:** Works identically when `coins === 0`; never requires Coins.

### 3.3 Delivery Pool Economics — Surplus-Derived, Non-Arbitrary (`src/lib/domain/economics.ts`)
All constants live in `src/config/economics.ts` (editable live in Judge Console):

| Constant | Default | Economic Basis |
|---|---|---|
| `F_SOLO` | ₹40 | Standard student-facing delivery fee for campus-distance solo order |
| `RIDER_SOLO` | ₹42 | Swiggy solo rider trip payout (industry benchmark ₹30–₹50) |
| `RIDER_ADD_SHARED` | ₹6 | Marginal rider effort per extra meal in **Mode A (1 pickup, 1 drop)** |
| `RIDER_ADD_RIDE` | ₹12 | Marginal rider payout per extra private drop in **Mode B (same gate)** |
| `SHARED_FEE_ADD` | ₹10 | Marginal customer fee per extra person in Mode A (`(40 + (N-1)*10) / N`; tuned so N=2..6 strictly beats solo even at 100% Coin redemption) |
| `STUDENT_SURPLUS_SHARE` | `0.65` | 65% of real logistics surplus returned to students; **35% kept by Swiggy** |
| `ANCHOR_WEIGHT` | `1.5` | First-mover weight for seeding the pool vs. `1.0` per Joiner |
| `POOL_MAX` | `6` | Rider thermal bag limit |
| `COIN_DAILY_CAP` | `40` | Daily anti-gaming earn cap per student |
| `REDEMPTION_RATE` | `0.70` | Expected Coin redemption rate (P&L tested even at `1.00`!) |

**Exact Formulas (for $N \in [2..6]$):**

1. **Mode A — Shared Bag (1 Combined Order, Direct Fee Split + Coupon Unlock + Anchor Starter Bonus):**
   ```ts
   riderCostA(N)        = RIDER_SOLO + (N - 1) * RIDER_ADD_SHARED      // N=4 → ₹60 vs ₹168 solo!
   totalFeeA(N)         = F_SOLO + (N - 1) * SHARED_FEE_ADD            // N=4 → ₹64
   perPersonFeeA(N)     = Math.ceil(totalFeeA(N) / N)                  // N=2:₹24, N=3:₹19, N=4:₹16, N=5:₹15, N=6:₹14
   cashSavedPerStudent  = F_SOLO - perPersonFeeA(N)                    // N=4 → ₹24 cash saved each!
   couponShare(u)       = combinedSubtotal >= coupon.min ? round(coupon.discount * (u.subtotal / combinedSubtotal)) : 0
   surplusA(N)          = (N * RIDER_SOLO) - riderCostA(N)             // N=4 → ₹108 real rider cost saved
   anchorBonusCoinsA(N) = min(COIN_DAILY_CAP, round(0.10 * surplusA(N))) // N=4 → 11 Coins starter bonus
   swiggyDeliveryNetA(N)= totalFeeA(N) - riderCostA(N) - anchorBonusCoinsA(N) * REDEMPTION_RATE
   ```
2. **Mode B — Ride Along (Separate Private Orders on 1 Rider Trip, Surplus Paid as Locked Swiggy Campus Coins):**
   ```ts
   riderCostB(N)        = RIDER_SOLO + (N - 1) * RIDER_ADD_RIDE        // N=4 → ₹78 vs ₹168 solo!
   surplusB(N)          = (N - 1) * (RIDER_SOLO - RIDER_ADD_RIDE)      // N=2:₹30, N=3:₹60, N=4:₹90, N=5:₹120, N=6:₹150
   studentPoolB(N)      = Math.floor(STUDENT_SURPLUS_SHARE * surplusB(N)) // N=4 → ₹58 (65% of surplus)
   totalWeight(N)       = ANCHOR_WEIGHT + (N - 1) * 1.0                // N + 0.5
   anchorCoinsB(N)      = min(COIN_DAILY_CAP, Math.round(studentPoolB(N) * (ANCHOR_WEIGHT / totalWeight(N))))
   joinerCoinsB(N)      = min(COIN_DAILY_CAP, Math.round(studentPoolB(N) * (1.0 / totalWeight(N))))
   // Reference Mode B Coins: N=2 (12/8), N=3 (17/11), N=4 (19/13), N=5 (21/14), N=6 (23/15) — 100% formula-derived!
   swiggyDeliveryNetB(N)= (N * F_SOLO) - riderCostB(N) - (anchorCoinsB(N) + (N-1)*joinerCoinsB(N)) * REDEMPTION_RATE
   ```
3. **Auto-Recommendation (`recommendPoolMode`):**
   - Computes `advantageA = cashSavedPerStudent + couponShare` and `advantageB = joinerCoinsB`.
   - Recommends **Mode A (Shared Bag)** if same restaurant AND (`isFriend` OR `u.openToSharedBag`) AND (`advantageA >= advantageB` OR `u.subtotal < R.minOrder`); otherwise recommends **Mode B (Ride Along)**. Always displays both side-by-side!
4. **Mandatory Unit Test Invariants (for every $N \in \{2, 3, 4, 5, 6\}$):**
   - Every participant's net cost is strictly `< F_SOLO`.
   - `swiggyDeliveryNetA(N) > N * (F_SOLO - RIDER_SOLO)` AND `swiggyDeliveryNetB(N) > N * (F_SOLO - RIDER_SOLO)` **even when `REDEMPTION_RATE = 1.0`**!
   - `anchorCoins` & `joinerCoins` never exceed `COIN_DAILY_CAP`.

### 3.4 Mess Skip Prediction & Taste Tribes (`src/lib/domain/mess.ts`, `tribes.ts`)
- **Normalization:** Lowercase, strip quantities/punctuation, synonym map (`lauki`/`ghiya`/`bottle gourd` → `lauki`; `baingan`/`brinjal`/`eggplant` → `brinjal`; `tinda`, `kadhi`, `bhindi`, `paneer`, `rajma`, `chole`, `dal makhani`, `aloo gobhi`, etc.).
- **Questionnaire Generation:** Extract top 15 distinct main dishes by monthly frequency → student rates each `Love (+1) / OK (0) / Skip (-1)`.
- **Taste Tribes:** Deterministic seeded k-means++ over cosine distance (`k = clamp(round(sqrt(n/2)), 3, 6)`). Tribe name = top 1–2 Skip dishes in cluster (`"Lauki-Skippers"`, `"Brinjal-Skippers"`); fallback `"<TopLove>-Lovers"` if no common Skips.
- **Skip Probability:**
  ```ts
  pSkip(u, meal) = clamp(0.15 + 0.55 * maxDislike(u, meal.mainDishes) + 0.10 * isBadWeather + 0.10 * isExamWeek + 0.10 * (u.histSkipRate - 0.5), 0, 1)
  // maxDislike: Skip = 1.0, OK = 0.4, Love = 0.0
  // Alert ONLY if pSkip >= 0.60 (max 1 alert per meal; 9 AM digest + T-2h push)
  ```

### 3.5 Vibe Persona & Like-Minded Matching (`src/lib/domain/vibe.ts`)
```ts
sim(a, b) = 0.45 * jaccard(a.interests, b.interests)
          + 0.20 * (a.foodVibe === b.foodVibe ? 1 : 0)
          + 0.15 * budgetOverlap(a.budget, b.budget)
          + 0.20 * jaccard(a.availability, b.availability)
```
- Hard filters: same campus; `womenOnly` strictly enforced.
- Group formation: greedy clustering (size 4–6), stopping when minimum pairwise similarity `< 0.35`.
- Persona Label: Deterministic 30+ entry table (`topInterest × foodVibe × socialEnergy`), optionally polished by Gemini.

### 3.6 Envelope Optimizer (`src/lib/domain/envelopes.ts`)
- `portionsNeeded = headcount * hungerFactor` (`normal=1.0`, `hungry=1.15`, `very_hungry=1.30`).
- Budget strictly includes item total + delivery fee + ₹10 platform fee + 5% GST (`total <= maxBudget`).
- Respects veg/non-veg counts and negative constraints (`"biryani nahi"` excludes biryani!).
- Seeded greedy + 50 restarts across 4 themes (*Crowd-Pleaser*, *Max Food per ₹*, *Top-Rated*, *Wildcard*) → keeps up to 4 diverse valid Envelopes (pairwise item Jaccard `< 0.5`). Never violates budget.

### 3.7 Fixed-Budget Split Ledger (`src/lib/domain/split.ts`)
- Modes: `equal`, `itemized` (with shared starters/fees split evenly), `custom`.
- Minimum-transfer greedy settlement (largest debtor → largest creditor). Rounding remainder assigned cleanly to payer.
- Generates valid `upi://pay?pa=<vpa>&pn=<name>&am=<amount>&cu=INR&tn=<note>` + scannable QR code (`qrcode`).

### 3.8 Peer 5★ Reorder Nudges (`src/lib/domain/nudges.ts`)
- Rating ≥ 4★ generates a Campus Wall Reorder Card (named for mutual friends; anonymized campus stat otherwise).
- Earns `5 Coins` per peer conversion (daily cap `20 Coins`, distinct verified accounts only; auto-suppressed if restaurant had recent bad-delivery flag). Auto-attaches a live Pool badge if one is currently open!

### 3.9 ClubSync Sponsor Matcher (P1 — `src/lib/domain/clubs.ts`)
- `matchScore = 0.35*budgetFit + 0.30*cuisineFit + 0.20*distanceFit + 0.15*pastROI`. Returns top 3 co-sponsors with proposed % subsidy, expected verified QR check-ins, and printable GST invoice.

### 3.10 Shuttle-Synced Outing Scheduler (`src/lib/domain/outing.ts`)
- Anchors to `outboundShuttle` and `returnShuttle` from `src/data/seed/shuttle.json`.
- Timeline sequence: `shuttleOut (45m) → Dineout meal (65m) → Scenes event OR mall cinema showtime (90–140m) → optional dessert (30m) → returnTravel (45m) + 15m safety buffer <= returnShuttle`.
- Budget floor = `Math.min(...privateBudgets)` (individual budgets never displayed!). Returns top 3 feasible timelines + exact `leaveNowAt` timestamp.

---

## 4. TECHNICAL ARCHITECTURE (PINNED, OFFLINE-SAFE, ZERO-BLOAT)

### 4.1 Pinned Stack & Exact `package.json` Dependencies (Install ALL Upfront in Phase 0!)
- **Runtime:** Node `v22.23.5`, npm `10.9.9` (verified locally — DO NOT use `pnpm`).
- **Framework:** `next@15`, `react@19`, `react-dom@19`, `typescript@5`, `tailwindcss@4`, `@tailwindcss/postcss@4`.
- **Core Packages:** `zustand`, `zod`, `motion`, `lucide-react`, `qrcode`, `@types/qrcode`, `date-fns`, `@google/genai`, `clsx`, `tailwind-merge`.
- **Test / Dev:** `vitest`, `@vitejs/plugin-react`, `tsx`, `@types/node`, `@types/react`, `@types/react-dom`.
- **CRITICAL — NO `next/font/google`!** Do NOT import Google Fonts in Next.js because `next build` runs inside the offline sandbox and fails if Google Fonts cannot be fetched. Use clean native system UI sans (`-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, sans-serif`) in Tailwind v4 `@theme inline`.
- **CRITICAL — Tailwind CSS v4 Syntax:** Use `@import "tailwindcss";` and `@theme inline { ... }` inside `src/app/globals.css` with `@tailwindcss/postcss` in `postcss.config.mjs`. Do NOT create a legacy Tailwind v3 `tailwind.config.ts`.
- **CRITICAL — Zero External Image URLs:** Use crisp, vibrant **inline SVG dish & café artwork components** (`src/components/ui/FoodArtwork.tsx`) keyed by cuisine/category so ZERO images ever break offline or in headless Chrome screenshots!
- **No Database:** Stateless Next.js API routes + persisted client Zustand store (`localStorage`, namespaced per persona) + `BroadcastChannel` for live multi-tab sync. Deploys to Vercel with zero config!

### 4.2 Genuine MCP Architecture (JSON-RPC 2.0 + Swiggy Tool Mirror + Live Switch)
```
UI Action → Campus Brain → McpClient (InProcess or HTTP) → Trace Bus → Live Judge Trace Panel
                                  ├── /api/mcp/swiggy  (swiggy-sim OR live mcp.swiggy.com OAuth read-only)
                                  └── /api/mcp/campus  (12 new TEAM BIRYANI Campus MCP tools)
```
- **Implement a clean, zero-fragility JSON-RPC 2.0 MCP core (`src/lib/mcp/jsonrpc.ts`, ~120 lines)** directly using `zod` schemas (avoids MCP SDK v1/v2 breaking-change churn during a 3-hour sprint!). Supports `initialize`, `tools/list`, `tools/call`, and SSE parsing (`text/event-stream`) for live Swiggy compatibility.
- **Swiggy MCP Tool Catalog (`src/lib/mcp/servers/swiggy-sim/`):** Mirrors Swiggy Builders Club's published tools: `search_restaurants`, `get_restaurant_details`, `search_menu`, `get_addresses`, `get_food_cart`, `update_food_cart`, `fetch_food_coupons`, `apply_food_coupon`, `get_payment_options`, `place_food_order`, `search_dineout`, `get_available_slots`, `book_table`, `search_scenes`, `book_scene`.
- **Campus MCP Extension (`src/lib/mcp/servers/campus/`):** `rank_speakpay`, `create_delivery_pool`, `score_pool_candidates`, `join_delivery_pool`, `close_delivery_pool`, `parse_mess_menu`, `build_mess_quiz`, `compute_taste_tribes`, `predict_mess_skips`, `build_envelopes`, `plan_shuttle_outing`, `compute_split`, `match_vibe_groups`, `match_club_sponsors`.
- **Live Swiggy Mode Hook (P2):** `SWIGGY_MCP_MODE=live` adapter with OAuth 2.1 + PKCE scaffolding & hardcoded `LIVE_ORDERING=false` safety lock (read-only discovery only — never places real orders!).

### 4.3 Folder Layout
```
/                           (repo root: /Users/tanishshitanshu/Desktop/project_Swiggy)
  PLAN.md  EXECUTION_PROMPT.md  PROGRESS.md  NEXT_STEPS.md  AGENTS.md  CLAUDE.md  README.md  .env.example
  scripts/   checkpoint.sh  screenshot.sh  gen-seed.ts  build-deck.sh  doctor.ts
  docs/      strategy/  deck/  video/  research/  screenshots/
  src/
    app/
      layout.tsx  globals.css  page.tsx (→ /app/home)
      app/(tabs)/  layout.tsx  home/  plan/  community/  wallet/
      app/  speakpay/  pool/[id]/  mess/  mess/onboard/  envelopes/  envelopes/[id]/
            outing/  vibe/  clubs/  split/[id]/  onboarding/  notifications/
      judge/page.tsx
      api/mcp/swiggy/route.ts  api/mcp/campus/route.ts  api/ai/[task]/route.ts  api/weather/route.ts
    components/  ui/ (Button, Sheet, Card, Chip, Tabs, Toast, Avatar, Countdown, PhoneFrame, FoodArtwork, WhyChip)
                 + feature components (speakpay/, pool/, mess/, envelopes/, outing/, community/, wallet/, judge/)
    lib/
      mcp/     types.ts  jsonrpc.ts  client.ts  trace.ts  swiggy-tool-map.ts  servers/swiggy-sim/  servers/campus/
      domain/  types.ts  pool.ts  economics.ts  speakpay.ts  mess.ts  tribes.ts  vibe.ts  envelopes.ts  split.ts  outing.ts  coins.ts  nudges.ts  clubs.ts
      ai/      gemini.ts  parser.ts  lexicon.ts  moderation.ts
      sim/     rng.ts  clock.ts  simulator.ts  broadcast.ts
    config/    campus.ts  economics.ts  flags.ts
    data/seed/ restaurants.json  menus.json  students.json  mess-menu.json  shuttle.json  events.json  showtimes.json  clubs.json  coupons.json
    store/     useAppStore.ts (modular slices: persona, orders, pools, coins, mess, community, notifications, clock, trace)
  tests/unit/  *.test.ts (≥ 40 unit tests across all domain algorithms)
```

---

## 5. DESIGN SYSTEM ("AUTHENTIC SWIGGY FEEL")

- **Palette:** Swiggy Orange `#FC8019` · Hover `#E46F0E` · Soft Tint `#FFF5EC` · Deep Ink `#1B1E24` · Muted `#686B78` · Divider `#E9E9EB` · Swiggy Green `#1BA672` · Canvas `#F5F6F8` · Card `#FFFFFF`.
- **Layout:** Mobile-first `390×844` inside a sleek `PhoneFrame` on desktop; sticky bottom tab bar (**Home**, **Plan**, **Community**, **Wallet**) + floating orange **SpeakPay Mic** FAB.
- **Branding:** Clean lowercase bold orange wordmark **`swiggy`** + dark pill **`CAMPUS MODE`** + subtle **`TEAM BIRYANI`** badge in Judge Console *(do not scrape proprietary Swiggy SVG logo assets)*.
- **Explainability Everywhere:** Every calculated decision (SpeakPay Top-2, Pool notification, Mode A vs B recommendation, Mess Skip alert, Vibe Match %, Envelope pick) carries a clickable **`Why?`** chip revealing exact factors & formula.

---

## 6. DETERMINISTIC SEED DATA (`scripts/gen-seed.ts`, Seed `42`)

- **Campus Config (`src/config/campus.ts`):** Name placeholder `"Your College"` (outskirts campus, 18 km from city), Hostels A–F (Girls' Hostels E & F with `21:30` curfew), 3 Gate Drop Zones (`Main Gate`, `Block B Gate`, `Girls' Hostel Gate`).
- **30 Realistic Fictional Restaurants + ~400 Menu Items:** Includes *Melrose Biryani House* (with ₹75 off above ₹499 coupon), *Omelette Express*, *Campus Chai & Toast*, *Pizza Pronto*, *Pasta La Vista*, *Tandoori Tales*, *The Protein Bowl*, *Waffle Wala*, *Momo Mantra*, *Maggi Junction*, plus 4 City Mall Dineout cafés with live table slots. Every dish has `price`, `veg`, `serves`, `spice`, `tags`, `rating`, `prepMin`.
- **60 Simulated Students + 5 Named Demo Personas:**
  - **Tanish** *(gym/protein/coding, **0 past orders, 0 Coins**, rates **Lauki = Love**, **Brinjal = Skip** — proves first-time zero-Coin SpeakPay + zero false Lauki alert!)*
  - **Mohit** *(biryani loyalist, frequent Melrose Biryani orderer, mutual friend of Riya, pool anchor)*
  - **Riya** *(Girls' Hostel E, high Melrose affinity, Mohit's mutual friend, rates **Lauki = Skip** — proves Mess-Escape alert + live Pool banner!)*
  - **Sukhraj** *(weekend outing planner, budget ₹750)*
  - **Trishay** *(foodie/café-hopper, Taste DNA enthusiast)*
- **Golden-Path Determinism:** Today's simulated date in `mess-menu.json` has **Lauki Chana** for dinner (and tomorrow has **Baingan Bharta** so judges can test both *Lauki-Skippers* and *Brinjal-Skippers*!). Seeded bot PRNG is tuned so **exactly 2 bots** join Mohit's 5:55 PM Melrose Pool alongside Riya → `N = 4`!
- **Shuttle Schedule:** Outbound `09:00, 11:00, 13:00, 16:00`; Return `14:00, 17:00, 19:00, 21:00` (45 min transit).
- **8 Swiggy Scenes Events + 6 Mall Cinema Films × 4 Weekend Showtimes + 6 College Clubs** (Coding, Robotics, Dance, Music, Drama, Sports).

---

## 7. PHASED EXECUTION PLAN (TIMEBOXED FOR 3–4 HOUR AUTONOMOUS RUN)

> **CRITICAL AUTONOMOUS EXECUTION RULE:** Run **ALL** network/auth steps (`gh auth`, `gh repo create`, `npm install`, initial `git push`) **UPFRONT IN PHASE 0** (first 5 minutes while Tanish can approve once!). After Phase 0, **zero mid-build `npm install` calls** — every compile, test, build, and PDF render runs cleanly offline inside the sandbox!

| Phase | Budget | Tasks | Acceptance Gate |
|---|---|---|---|
| **0. Bootstrap & GitHub** | 10m | **T-001 (P0)** Write pinned `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts` directly (no interactive `create-next-app`) · **T-002 (P0)** Run `npm install` (all deps upfront!) · **T-003 (P0)** `gh auth status` → create private repo `team-biryani-swiggy-campus-mode` & initial `git push -u origin main` → write `REPO_URL` into §0 of `PLAN.md` *(if `gh` unauthenticated, commit locally, log in `NEXT_STEPS.md`, do NOT block!)* · **T-004 (P0)** Smoke test passes `npm run verify` | `npm run verify` green; repo pushed (or logged) |
| **1. Design System & Shell** | 20m | **T-010 (P0)** Tailwind v4 tokens (`globals.css`), offline system fonts, UI primitives (`Button`, `Sheet`, `Card`, `Chip`, `Tabs`, `Toast`, `Avatar`, `Countdown`, `PhoneFrame`, `FoodArtwork`, `WhyChip`) · **T-011 (P0)** Tab layout + route stubs for all 22 screens · **T-012 (P0)** Zustand store (`useAppStore`), Persona Switcher, Simulated Clock (`useSimClock`), Notifications Center · **T-013 (P0)** `BroadcastChannel` multi-tab sync | All routes render; persona switch & clock jump live; **Checkpoint #1** |
| **2. Seed Data & Real MCP** | 25m | **T-020 (P0)** `scripts/gen-seed.ts` → generate & commit all 9 seed JSON files · **T-021 (P0)** JSON-RPC 2.0 MCP core (`jsonrpc.ts`, `types.ts`, `trace.ts`) · **T-022 (P0)** `swiggy-sim` server (15 Swiggy tools) + `swiggy-tool-map.ts` · **T-023 (P0)** `campus` MCP server skeleton · **T-024 (P0)** `McpClient` (InProcess + HTTP transports) · **T-025 (P0)** Stateless routes `/api/mcp/swiggy`, `/api/mcp/campus`, `/api/weather` · **T-026 (P0)** MCP Trace Inspector UI | `tools/list` & `tools/call` verified via unit test + curl; **Checkpoint #2** |
| **3. SpeakPay (Voice→Pay)** | 25m | **T-030 (P0)** Hinglish lexicon & parser (`parser.ts`) + 10 unit tests · **T-031 (P0)** SpeakPay Top-2 ranker (works at 0 Coins & 0 history!) + unit tests · **T-032 (P0)** Voice overlay (Web Speech + text fallback) · **T-033 (P0)** Direct Payment Sheet (2 options, Why? chips, live pool badge, UPI Pay, tracking) · **T-034 (P1)** Optional Gemini parser route `/api/ai/parse` | §2.2 acceptance green; **Checkpoint #3** |
| **4. Live Delivery Pool** | 30m | **T-040 (P0)** Surplus-derived Pool Economics (Mode A & B) + 5-factor candidate scorer + unit tests enforcing §3.3 invariants · **T-041 (P0)** Campus MCP pool tools · **T-042 (P0)** Anchor Pool view (live countdown, participants, formula card) · **T-043 (P0)** Join Banner & Sheet (A-vs-B comparison + auto-recommendation + Why? chips) · **T-044 (P0)** Seeded campus bot simulator + multi-tab BroadcastChannel sync · **T-045 (P0)** Close breakdown + Swiggy Campus Coins wallet credit | §2.4 acceptance green; invariants proven; **Checkpoint #4** |
| **5. Mess Radar & Tribes** | 30m | **T-050 (P0)** Menu upload (CSV/paste/sample) + editable 30×4 grid · **T-051 (P0)** Auto-generated Top-15 dish swipe quiz · **T-052 (P0)** Seeded k-means Taste Tribes (`tribes.ts`) + unit tests · **T-053 (P0)** Personalized skip alerts (`pSkip ≥ 0.60`), 9 AM digest, Why? chip (Lauki vs Brinjal verified!) · **T-054 (P0)** Tribe → Pre-Formed Pool 1-tap CTA · **T-055 (P1)** Optional Gemini Vision OCR `/api/ai/ocr` · **T-056 (P1)** Post-meal skip feedback | §2.3 acceptance green; **Checkpoint #5** |
| **6. Envelopes & Split** | 25m | **T-060 (P0)** Group party constraint parser · **T-061 (P0)** Diverse 4-Envelope optimizer + unit tests · **T-062 (P0)** Unfolding Envelope cards + 60s Vote (bots + 2nd tab) · **T-063 (P0)** Fixed-Budget Splitwise Ledger + min-transfer UPI links + QR codes + unit tests | §2.5 acceptance green; **Checkpoint #6** |
| **7. Community, Vibe & Clubs** | 30m | **T-070 (P0)** Campus Wall (posts, data-URL photos, polls, reactions, comments, moderation) · **T-071 (P0)** 5★ Peer Reorder Cards (conversion Coins + live pool link) · **T-072 (P0)** Improved Vibe Section: Vibe DNA quiz → Persona label → top matches with overlap % · **T-073 (P0)** Vibe Groups (4–6) + 1-tap Dineout Vibe Outing → Split · **T-074 (P1)** ClubSync pages, sponsor match, QR check-in, printable GST invoice | §2.6 acceptance green; **Checkpoint #7** |
| **8. Shuttle Outing & City Run** | 20m | **T-080 (P0)** Shuttle scheduler + unit tests · **T-081 (P0)** Private budget input, 3 complete timelines (Dineout + Scenes/Cinema slot), vote & book · **T-082 (P0)** Shared live timeline + "Leave Now" shuttle alert via clock · **T-083 (P1)** City Run of the Week live progress bar | §2.7 acceptance green; **Checkpoint #8** |
| **9. Judge Console & Wallet** | 20m | **T-090 (P0)** Coins Wallet ledger (formula links, caps) · **T-091 (P0)** `/judge` desktop split-screen (PhoneFrame + MCP Trace + Persona/Clock + Bot toggle + Honesty footer) · **T-092 (P0)** Interactive CFO Economics Sandbox + Partner Demand Forecast · **T-093 (P1)** Guided Demo Autoplay of §14 | Full `/judge` cockpit operational; **Checkpoint #9** |
| **10. Visual QA, Polish & Docs** | 25m | **T-100 (P0)** Polish pass (spacing, empty/loading states, onboarding flow) · **T-101 (P0)** Start dev server & capture screenshots of key screens into `docs/screenshots/` via headless Chrome → **visually inspect with `read_file` & fix any layout bugs!** · **T-102 (P0)** Full `npm run verify` green (≥40 tests) · **T-103 (P0)** Executive `README.md` (pitch, MCP curl examples, architecture, run guide) | Visually verified screenshots; `verify` 100% green; **Checkpoint #10** |
| **11. Submission Assets** | 25m | **T-110 (P0)** 5-slide 16:9 HTML deck (`docs/deck/deck.html`) embedding real screenshots + `[[FILL]]` primary research slots → render `docs/deck/TEAM_BIRYANI_YourCollege.pdf` (<20 MB) via Chrome & inspect all 5 slides visually · **T-111 (P0)** 90–120s Video Storyboard & Narration Script (`docs/video/SCRIPT.md`) · **T-112 (P0)** Primary Research Kit (`docs/research/SURVEY.md`, `GATE_AUDIT.md`, `INTERVIEWS.md`, `results.csv`) | 5-slide PDF verified visually (<20 MB); **Checkpoint #11** |
| **12. Doctor & Final Handoff** | 10m | **T-120 (P0)** `scripts/doctor.ts` (`npm run doctor`) + `.env.example` · **T-121 (P0)** Final `PROGRESS.md`, `NEXT_STEPS.md`, checkpoint commit & push · **T-122 (P0)** Deliver final summary + single consolidated End-of-Build Asks (§12) | **MISSION COMPLETE — RANK 1 READY** |

**Cut Order if Running Low on Time/Budget** *(drop top-down ONLY if necessary)*: `T-093` → `T-074` → `T-083` → `T-056` → `T-055` → `T-034`.
**NEVER CUT:** MCP Trace + JSON-RPC endpoints, SpeakPay (2 options + 0 Coins), Delivery Pool (Mode A & B + formulas), Mess Radar (upload + quiz + Tribes + alerts), Envelopes + Split, Campus Wall + Vibe, Shuttle Outing, Judge Console core + CFO Sandbox, 5-slide Deck, or Checkpoints.

---

## 8. QUALITY GATES & VISUAL VERIFICATION

- **Mandatory Command:** `npm run verify` = `tsc --noEmit && vitest run && next build`. Must pass at the end of EVERY phase before checkpointing.
- **Unit Test Floor:** Minimum **40 passing unit tests** across `parser`, `speakpay`, `economics` (Mode A & B invariants for $N=2..6$ even at 100% redemption!), `pool` targeting caps/thresholds, `mess`/`tribes` k-means determinism & Lauki-vs-Brinjal alerting, `vibe` similarity & women-only constraint, `envelopes` budget/portion validity, `split` min-transfers, `outing` shuttle buffer feasibility, and `coins` caps.
- **Visual Verification:** Capture screenshots with local headless Chrome (`--user-data-dir=/tmp/cm-shot --window-size=430,932` for mobile screens, `1440,900` for `/judge`), inspect EVERY captured PNG via `read_file`, and fix any visual overlap or overflow before closing Phase 10 and Phase 11.

---

## 9. GIT & GITHUB PROTOCOL

- Local repo config (already enforced): `user.name = "Tanish Shitanshu"`, `user.email = "tanish.shitanshu@gmail.com"`.
- **ZERO AI Attribution:** Never include `Co-authored-by`, `Generated by`, or LLM mentions in commit messages, code comments, or UI.
- **Secret Protection:** `.env*` gitignored (except `.env.example`). `scripts/checkpoint.sh` scans staged diffs for API key patterns and aborts if matched.
- **Two-Step Checkpoint for Smooth Auto-Approval:**
  1. Run `bash scripts/checkpoint.sh "T-0xx: clear summary"` (sandboxed local commit).
  2. Run `git push origin main` as its own standalone command (outside sandbox if needed — prefix-matchable for one-click "Always Allow").
- If `gh` is unauthenticated during T-003, keep committing locally (zero work lost!), record in `NEXT_STEPS.md`, and surface it once in §12.

---

## 10. PERIODIC CHECKPOINT & SESSION-LIMIT HANDOFF PROTOCOL

Because no LLM can query exact remaining session credits proactively:
1. **Checkpoint at the end of EVERY phase (every ~20–30 minutes max):**
   - Update `PROGRESS.md` (status table, decisions, known gaps, top Handoff block).
   - Rewrite `NEXT_STEPS.md` (exact next 5–10 steps with file paths).
   - Run `bash scripts/checkpoint.sh "<Phase/Task>: summary"` then `git push origin main`.
2. **Immediate Emergency Handoff:** If ANY rate-limit, context-size, or credit warning appears — OR if approaching high turn count — **stop starting new features immediately**, ensure current files compile cleanly, update `PROGRESS.md` + `NEXT_STEPS.md`, run `checkpoint.sh` + `git push origin main`, and print this exact Handoff Report:
   ```text
   HANDOFF — TEAM BIRYANI — <ISO timestamp>
   Repo: <REPO_URL> @ <short-sha>   Branch: main
   Completed: <phases/tasks>
   In Progress: <task + exact file + remaining lines>
   Next 5 Concrete Steps: <ordered list>
   Known Gaps / Bugs: <honest list>
   Run Locally: npm install && npm run dev → http://localhost:3000/judge
   ```

---

## 11. SUBMISSION DELIVERABLES

1. **Working Web Prototype** (`src/` + `/judge` + `/api/mcp/*`) deployable to Vercel with zero env vars.
2. **5-Slide Executive Deck** (`docs/deck/deck.html` → `docs/deck/TEAM_BIRYANI_YourCollege.pdf`, <20 MB):
   - Slide 1: Campus Insight & Primary Research *(visible `[[FILL: N=…]]` badges — NEVER fabricate survey numbers!)*
   - Slide 2: Proposed Solution (`Swiggy Campus Mode` + MCP Architecture + `Campus Mode → DeskEats`)
   - Slide 3: User Journey *(4 crisp real screenshots from our prototype)*
   - Slide 4: Business Impact *(Mode A & B surplus table, CFO Sandbox metrics, Ad & Dineout lift)*
   - Slide 5: Execution Plan *(5-campus 4-week pilot, KPIs, safety guardrails, Phase 2 roadmap)*
3. **90–120s Demo Video Script** (`docs/video/SCRIPT.md`) synchronized second-by-second with §14's golden path.
4. **Primary Research Kit** (`docs/research/`) — 10-question Google Form script, 1-hour Gate Audit sheet, Rider/Café/Club interview guides, and `results.csv` template wired to regenerate Slide 1 via `npm run deck`.

---

## 12. END-OF-BUILD ASKS (CONSOLIDATED ONCE AT THE VERY END)

Do NOT interrupt mid-build for credentials! At Phase 12 (T-122), present ONE clean checklist for Tanish:
1. **GitHub Push (only if `gh` wasn't logged in):** `gh auth login && git push -u origin main`.
2. **Gemini API Key (optional upgrade):** Get free key at `aistudio.google.com` → add `GEMINI_API_KEY=...` to `.env.local` (upgrades Hinglish parsing, Vision Menu OCR, moderation, persona labels).
3. **Vercel Public Link (optional):** Import GitHub repo or run `npx vercel` (zero required env vars).
4. **Swiggy Builders Club OAuth (optional live demo):** Add `SWIGGY_MCP_MODE=live` credentials for read-only live Swiggy search.
5. **Personalization & Real Field Data:** Enter your college name, real hostel names, shuttle timings & teammate full names in `src/config/campus.ts`, paste real survey/gate-audit numbers into `docs/research/results.csv`, and run `npm run deck` to finalize `TEAM_BIRYANI_[College].pdf`.

---

## 13. FOUR-ROUND RED-TEAM CRITIQUE LOG (FLAWS CAUGHT & FIXED BEFORE BUILDING)

| Round / Critic | Flaw Exposed | Permanent Fix Baked Into This Plan |
|---|---|---|
| **R1: Hackathon Judge** | Static Figma mockups & random numbers fail scrutiny. | Real JSON-RPC MCP server + live Trace Inspector + 40+ unit tests + **"Why?"** chip on every recommendation. |
| **R1: Swiggy Business VP** | Arbitrary "25 vs 15 Coins" split & unverified delivery profit. | Replaced with **exact surplus math** ($S(N) = (N-1)(R_{\text{solo}}-R_{\text{add}})$, 35% Swiggy / 65% Students, 1.5× Anchor vs 1.0× Joiner) + Mode A vs B comparison; unit tests prove positive P&L even at 100% Coin redemption! |
| **R2: Product Critic** | Random "Lauki night" alerts & generic VibeTable feel fake. | Mess menu upload → auto-generated Top-15 dish swipe quiz → k-means **Taste Tribes** → targeted alerts ONLY for Skip-rated dishes (Lauki-Skippers vs Brinjal-Skippers!). Vibe DNA quiz discovers persona + links like-minded dinner groups inside Community. |
| **R2: First-Time User** | SpeakPay failing if user has 0 Coins or 0 past orders. | Guaranteed first-time & 0-Coin flow opening Payment Sheet directly with **Best 2 Diverse Options** + UPI Pay. |
| **R3: Senior DevOps** | `next/font/google` & Unsplash URLs crash offline sandbox builds; Tailwind v4 config errors; mid-build prompts stall unattended runs. | Offline system font stack; local crisp SVG dish artwork; explicit Tailwind v4 `@theme inline`; ALL `npm install` + `gh` + push upfront in Phase 0; standalone `git push` command for prefix auto-allow! |
| **R4: Risk & Compliance** | Fabricated survey stats disqualify teams; session limits wipe context; MCP SDK v2 churn wastes hours. | Obvious `[[FILL]]` deck placeholders + Research Kit; periodic 25-min checkpoints + `PROGRESS.md`/`NEXT_STEPS.md`; clean ~120-line zero-churn JSON-RPC 2.0 MCP core. |

---

## 14. DEFINITION OF DONE — GOLDEN PATH (100% KEYLESS FROM `/judge`)

1. **9:00 AM Preset (Mess Radar):** Riya (Lauki = *Skip*) sees *"Tonight's Dinner: Lauki Chana — `<N>` Lauki-Skippers are skipping"* with "Why?" showing her quiz response + 1-tap Mess-Escape Pool CTA. Switch to Tanish (Lauki = *Love*) → **zero Lauki alert**! Advance to tomorrow (Brinjal) → Tanish (Brinjal = *Skip*) gets the Brinjal alert!
2. **8:05 AM Preset as Tanish (0 orders, 0 Coins):** Speak/type `"bread omelette"` → Payment Sheet opens immediately with **2 distinct restaurant options** + Why? chips + UPI Pay → order tracking works!
3. **5:55 PM Preset as Mohit (Live Delivery Pool):** Orders from *Melrose Biryani House* → Anchor Pool opens. Tab 2 as **Riya** gets instant live banner (`BroadcastChannel`) with "Why?" chips + Mode A (*Shared Bag*) vs Mode B (*Ride Along*) savings comparison → joins in recommended Mode A → 2 seeded bots join (`N = 4`) → close breakdown shows exact formula, savings, Coins credited, and Swiggy P&L delta!
4. **Plan Tab (Prompt-to-Envelopes):** `"Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg"` → 4 valid diverse Envelopes strictly `≤ ₹2500` → unfold & vote → Fixed-Budget Splitwise Ledger with UPI deep links & QR codes.
5. **Outing Planner (as Sukhraj):** Private budgets → 3 complete shuttle-synced timelines (Dineout + Swiggy Scenes / Mall Cinema showtime slot) → vote & book → jump clock to **6:15 PM** → **"Leave now to catch the 7:00 PM shuttle!"** fires live!
6. **Community Hub:** Create Campus Wall post + inspect 5★ Peer Reorder Card (cross-linked to live pool) → take **Vibe DNA quiz** → receive persona label + like-minded matches → create Vibe Group → book Dineout Vibe Outing → Split.
7. **Judge Console:** Every action above appears live in the **MCP Trace Inspector**; CFO Economics Sandbox sliders update profit live; Partner View displays skip forecast.
8. **Ship Ready:** `npm run verify` green (≥40 tests), all screenshots visually inspected in `docs/screenshots/`, 5-slide `TEAM_BIRYANI_YourCollege.pdf` (<20 MB) rendered & visually verified, `PROGRESS.md` & `NEXT_STEPS.md` finalized, and all commits authored by **Tanish Shitanshu** pushed to GitHub.
