# Progress — TEAM BIRYANI: Swiggy Campus Mode (Complete End-to-End Handoff)

> **Self-Contained Master Context for Teammates & Any AI Coding Agent (Claude, Gemini, Cursor, etc.)**  
> Hand this single file (`Progress.md`) plus the GitHub repository URL to any teammate or LLM, and they will have 100% of our strategy, ideation, rejected ideas, business case, unit economics, product specs, technical architecture, API surface, test coverage, commit history, and remaining submission steps — with zero prior chat history required.

---

## 1. Project Snapshot & Quick Start

| Field | Value |
|---|---|
| **Competition** | Swiggy Food for Thought Challenge 2.0 (`foodforthoughtchallenge.in`) — **Target: Rank 1** |
| **Official Problem Statement** | *"What should Swiggy build next for India's college students?"* (Scope: **Food Delivery & Swiggy Dineout** + Swiggy Scenes; Outcomes: **Driving Preference** & **Building Stickiness**) |
| **Submission Rubric** | **70% Business Case** (strict 5-slide PDF `< 20 MB`, named `TEAM_BIRYANI_<College>.pdf`) + **30% Prototype** (working web app + 90–120s demo video) |
| **Team** | **TEAM BIRYANI** *(always ALL CAPS)* — Tanish Shitanshu (Lead), Mohit, Sukhraj, Trishay |
| **GitHub Repo** | `https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode` (`main` @ `37afd16`) |
| **Build Status** | **COMPLETE & VERIFIED** — `tsc --noEmit` (0 errors) · **60/60 Vitest tests passing** · `next build` clean (43/43 pages/routes) |
| **API & UI Footprint** | **36 server API routes** (2 JSON-RPC 2.0 MCP servers with 29 total tools + 34 REST/support routes) · **19 App Router screens** · **11 custom studio food photos** (1.6 MB local) |
| **Keyless Readiness** | Runs **100% offline/keyless** out of the box (deterministic domain engines + atomic local JSON DB + simulated payment & OTP sandboxes) |
| **Live Local Server** | `http://localhost:3100/app/home` and `http://localhost:3100/judge` (production build via `next start`) |
| **Deployment Status** | Ready for Vercel (`vercel.json` configured, zero required env vars) — **NOT deployed yet** (waiting for Tanish's deploy command) |

### Run Locally in 60 Seconds
```bash
git clone https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode.git project_Swiggy
cd project_Swiggy
npm install
npm run verify   # Runs: tsc --noEmit && vitest run (60/60) && next build
npm run dev      # Opens on http://localhost:3000 (or npx next start --port 3100)
```
- **Campus App (Laptop + Mobile responsive):** `http://localhost:3000/app/home`
- **Judge & Executive Split-Screen Cockpit:** `http://localhost:3000/judge`
- **Mess Menu Upload Studio (Photo OCR / CSV / Voice):** `http://localhost:3000/app/mess/onboard`
- **Mobile OTP Login & New Student Registration:** `http://localhost:3000/app/login`
- **Health & Environment Check:** `npm run doctor`
- **Rebuild 5-Slide PDF Deck:** `npm run deck` → outputs `docs/deck/TEAM_BIRYANI_YourCollege.pdf`

---

## 2. Strategic Positioning & End-to-End Ideation Journey

### 2.1 Swiggy Research & Market Gap Discovered
Before writing any code, we audited Swiggy's active portfolio to ensure zero duplication and immediate strategic fit:
- **What Swiggy already has:** **DeskEats** (corporate tech-park office food delivery), **Swiggy Student Rewards** (3,500+ verified campuses — mostly coupon-based), **99 Store / Toing** (value meals), **Bolt** (10-min delivery), **Campus Streaks**, **Swiggy Dineout**, **Swiggy Scenes** (events/bookings), and **Swiggy MCP** (60+ published AI agent tools via Swiggy Builders Club).
- **What failed and why:** Swiggy shut down **Snacc** — proving CapEx-heavy hardware, physical lockers, dark-kitchen builds, or student-runner fleet overhauls are non-starters.
- **The 4-Way Unsolved Campus Gap:**
  1. **Students:** Solo delivery + platform fees kill affordability; group food orders waste 20–30 minutes on WhatsApp; disliked hostel mess nights cause sudden last-minute scramble; outskirts colleges struggle to sync weekend hangouts with campus shuttles.
  2. **Swiggy Unit P&L:** A solo campus delivery collects ~₹40 delivery fee but costs ~₹42 rider payout (negative delivery contribution on low-AOV orders), while Student Rewards burns coupons without fixing rider density.
  3. **Riders & Hostel Gates:** Solo drop-offs jam college security gates with 8–12 min idle wait times per bike, slashing rider hourly earnings.
  4. **Clubs & Nearby Cafés:** Tech/non-tech clubs struggle to secure food sponsors and clean GST bills, while nearby cafés sit half-empty on weekday afternoons.
- **Core Executive Pitch:** **Swiggy Campus Mode** is the missing 4-year college counterpart to **Swiggy DeskEats** — **₹0 hardware CapEx, zero fleet overhaul**, built natively on **Swiggy MCP**, capturing India's 45M college students at near-₹0 CAC and graduating them seamlessly into **DeskEats 2.0 (ages 22–27)** and **Swiggy One BLCK (ages 27+)**.

### 2.2 How Every Teammate's Ideas Were Synthesized
| Teammate | Original Contribution | How It Is Built in Swiggy Campus Mode |
|---|---|---|
| **Tanish** | Voice-to-pay for daily staples/usuals without weekly subscriptions (Hello Genie inspiration); Prompt-to-Envelopes party planner; Mess menu upload + taste questionnaire + Taste Tribes (zero random alerts); Community Wall + Vibe DNA matching + ClubSync; 2-theme Gen Z vibe switch + Swiggy ordering bot + real mobile login. | **SpeakPay** (4s Hinglish voice/text → Best 2 distinct restaurants → direct checkout; works with 0 Coins & 0 history); **Prompt-to-Envelopes** (4 budget-capped packs → vote → split); **Mess Radar & Taste Tribes** (Photo/CSV upload → Top-15 dish swipe quiz → k-means Tribes → targeted skip alerts); **Campus Wall + Vibe Squads + ClubSync**; **Ember ↔ Hostel Neon swipe curtain**, **Swiggy Genie Bot**, and **Mobile OTP Login**. |
| **Mohit** | Social group ordering & delivery split; peer notification nudges when someone orders from the same kitchen; 5★ social-proof reorder nudges; Splitwise-style group settlement. | **5-Min Live Delivery Pool** (relevance-targeted pings, never spam; Mode A *Shared Bag* vs Mode B *Ride Along* with formula-derived locked **Swiggy Campus Coins**); **5★ Peer Reorder Cards** on Campus Wall (+5 Coins strictly on real conversions); **Fixed-Budget Splitwise Ledger** (min-transfer UPI deep links, QR codes & Sandbox Pay). |
| **Sukhraj** | Outskirts campus AI outing planner synced to college shuttles (food + movie/event + private budgets + "Leave Now" alert) + weekly City Run group deal. | **Shuttle-Synced Outing AI** (hidden private budgets using `min(budgets)`, 3 complete Dineout + Scenes/Mall Cinema timelines with 15-min return buffer, live `"Leave Now"` alert via clock) + **City Run of the Week** (20+ student unlock bar). |
| **Trishay** | Location, mood, weather, and local event context personalization (Netflix onboarding + Starbucks Deep Brew inspiration). | **Campus Context Brain** (neutral Taste DNA + live Open-Meteo weather integration + exam week & mess context feeding alerts and rankings). |

### 2.3 Explicitly Rejected Ideas (DO NOT Re-Introduce)
1. **Religion & ethnicity profiling columns** *(from Trishay's initial notes)* → Strictly banned; replaced with neutral dietary/allergen tags (`veg`, `egg`, `non-veg`, `jain`).
2. **Starbucks Deep Brew restaurant IoT sensors / staffing / inventory automation** → Out of scope and heavy CapEx; requires restaurant hardware overhaul.
3. **Full Swiggy Instamart grocery catalog & checkout** → Competition rubric focuses on Food Delivery & Dineout; Instamart is retained strictly as an eligible **Swiggy Campus Coins redemption sink** (alongside Food & Dineout).
4. **Arbitrary `25 / 15` Coin splits** → Replaced with exact, unit-tested logistics surplus math (65% student / 35% Swiggy, 1.5:1 Anchor-to-Joiner weight).
5. **Native BookMyShow ticket checkout & RBI wallet escrow** → Replaced with seeded mall cinema showtime pairing + external `"Book Seats"` link, and zero-escrow `upi://pay` deep links + QR codes.
6. **4 cluttered color themes & childish cartoon icons** → Streamlined to **2 signature themes (`Swiggy Ember` ↔ `Hostel Neon`)** and **11 photorealistic studio food images**.

---

## 3. Business Case, Unit Economics & CFO Model (70% Rubric)

All economic parameters are centralized in `src/config/economics.ts` and tested in `tests/unit/economics.test.ts` (14 unit tests).

### 3.1 Locked Economic Parameters (`DEFAULT_ECONOMICS`)
| Parameter | Default | Basis |
|---|---|---|
| `F_SOLO` | ₹40 | Standard student-facing solo delivery fee |
| `RIDER_SOLO` | ₹42 | Solo campus rider trip payout (industry benchmark ₹30–₹50) |
| `RIDER_ADD_SHARED` | ₹6 | Extra rider effort per added meal in **Mode A (1 pickup, 1 drop)** |
| `RIDER_ADD_RIDE` | ₹12 | Extra rider payout per added private drop in **Mode B (same hostel gate)** |
| `SHARED_FEE_ADD` | ₹10 | Marginal customer fee per added person in Mode A |
| `STUDENT_SURPLUS_SHARE` | `0.65` | 65% of real logistics surplus returned to students; **35% kept by Swiggy** |
| `ANCHOR_WEIGHT` | `1.5` | First-mover weight for pool starter vs `1.0` per joiner |
| `POOL_MAX` | `6` | Thermal bag capacity cap |
| `COIN_DAILY_CAP` | `40` | Daily per-student Coin earn cap (anti-gaming) |
| `NUDGE_COIN_REWARD` / `CAP` | `5` / `20` | 5★ Reorder conversion reward (distinct verified accounts only) |
| `COIN_REDEEM_MAX_PCT` | `20%` | Max Coin redemption per order bill (`1 Coin = ₹1`, 30-day expiry, Swiggy-only) |
| `REDEMPTION_RATE` | `0.70` | Expected redemption rate (**unit tests prove profitability even at `1.00` / 100%!**) |
| `PLATFORM_FEE` / `TAX_RATE` | ₹10 / 5% | Included strictly inside all Envelope & Order total calculations |

### 3.2 Exact Delivery Pool Formulas & Verified Unit-Economics Table
- **Mode A — Shared Bag (One Combined Order, Direct Fee Split + Coupon Unlock + Anchor Starter Bonus):**
  - `riderCostA(N) = 42 + (N - 1) × 6`
  - `totalFeeA(N) = 40 + (N - 1) × 10` → `perPersonFeeA(N) = ceil(totalFeeA(N) / N)`
  - `surplusA(N) = (N × 42) - riderCostA(N)`
  - `anchorBonusCoinsA(N) = min(40, round(0.10 × surplusA(N)))`
  - `couponShare(u) = combinedSubtotal >= coupon.min ? round(coupon.discount × u.subtotal / combinedSubtotal) : 0`
- **Mode B — Ride Along (Separate Private Invoices, Same Rider Trip, Surplus Paid as Locked Swiggy Coins):**
  - `riderCostB(N) = 42 + (N - 1) × 12`
  - `surplusB(N) = (N - 1) × (42 - 12) = 30 × (N - 1)`
  - `studentPoolB(N) = floor(0.65 × surplusB(N))`
  - `anchorCoinsB(N) = min(40, round(studentPoolB(N) × 1.5 / (N + 0.5)))`
  - `joinerCoinsB(N) = min(40, round(studentPoolB(N) × 1.0 / (N + 0.5)))`

| Pool Size | Mode A Fee / Student | Mode B Anchor / Joiner Coins | Real Rider Cost Saved (A / B) | Swiggy Net vs. Solo at 70% Redemption (A / B) |
|---|---|---|---|---|
| **N = 2** | ₹25 (save ₹15) | 11 / 8 Coins | ₹36 / ₹30 | **+₹3.2 / +₹16.7** |
| **N = 3** | ₹20 (save ₹20) | 17 / 11 Coins | ₹72 / ₹60 | **+₹7.1 / +₹32.7** |
| **N = 4 ★** | **₹18 (save ₹22)** | **19 / 13 Coins** | **₹108 / ₹90** | **+₹10.3 / +₹49.4** |
| **N = 5** | ₹16 (save ₹24) | 21 / 14 Coins | ₹144 / ₹120 | **+₹14.2 / +₹66.1** |
| **N = 6** | ₹15 (save ₹25) | 22 / 15 Coins | ₹180 / ₹150 | **+₹17.4 / +₹82.1** |

*Unit-test proven invariants:* For every `N ∈ {2..6}`, every student pays strictly `< ₹40` AND Swiggy beats the solo counterfactual in both Mode A and Mode B **even at 100% Coin redemption**.

### 3.3 500-Campus Illustrative Scale Model & Rollout (Slides 4 & 5)
- **Assumptions (live-editable in `/judge → CFO Sandbox`):** 500 campuses, 2,200 students/campus, 30% adoption, 8.5 active academic months/year, 50% pooled orders, 70% Coin redemption, +35% Dineout lift.
- **Projected Impact:** **₹391.2 Cr** annualized GOV · **₹21.0 Cr** rider cost saved · **₹88.1 Cr/yr** net contribution (+₹22.35/order pooled swing, ₹4.7 Cr Coin liability) · **₹5 CAC** per 5★ Nudge order (vs ₹250+ paid ads) · **₹0 hardware CapEx**.
- **5 Revenue Levers:** Order frequency lift (SpeakPay + Mess Radar), locked Coin retention, featured Envelope/Mess-Escape ad take-rate, Dineout + Scenes growth (Shuttle Outings & City Runs), and ClubSync bulk event orders (₹5K–₹50K AOV).
- **3-Phase GTM:**
  1. **Weeks 1–4 (Pilot):** 5 dense hostel/outskirts campuses seeded via Swiggy Campus Catalysts (SpeakPay, Pools, Mess Radar, Envelopes).
  2. **Months 2–5 (Scale):** Top 200 campuses (Shuttle Outings, City Runs, Vibe Squads, ClubSync sponsorships, Envelope ads).
  3. **Months 6–12 (National):** 3,500+ Student Rewards campuses, Instamart Coin redemption expansion, auto-graduation into **Swiggy DeskEats 2.0**.
- **Guardrail KPIs:** Pool fill rate ≥ 55% · Orders/student/month +35–50% · Mess alert CTR ≥ 18% · Coin redemption 65–75% · Notification mute rate `< 5%` · Auto-hibernates at ₹0 idle burn during semester breaks.

---

## 4. Complete Product & Algorithmic Architecture (What We Built)

### 4.1 Core Domain Modules (`src/lib/domain/` & `src/lib/ai/`)
Every computed recommendation in the UI displays a clickable **`Why?`** chip (`WhyChip`) showing exact score components and formulas:

1. **SpeakPay (`speakpay.ts`, `ai/parser.ts`, `ai/lexicon.ts`):**
   - Hinglish rule-based parser (`anda`→egg, `chai`→tea, `kuch spicy`, `under 150`, `2`/`do`, `usual`/`daily`/`hamesha`, `from <X>`).
   - Score: `0.30*tasteFit + 0.25*ratingNorm + 0.20*etaScore + 0.15*valueScore + 0.10*reliability + (isPastUsual ? 0.50 : 0)`.
   - Returns **Best 2 options from 2 distinct restaurants** (`Top Match` / `Your Usual` + `Best Value` or `Fastest`) straight into checkout.
   - **Guaranteed 0-Coin & 0-history safe** (verified with brand-new persona **Tanish**).
2. **Live Delivery Pool (`pool.ts`, `economics.ts`):**
   - **Zero anchor delay:** Join window `W = clamp(prepETA - 8, 2, 5)` runs concurrently while the kitchen cooks.
   - **5-Factor Relevance Targeting (zero spam):**
     `score = 0.35*affinity + 0.30*liveIntent + 0.15*tribeMatch + 0.10*timeHabit + 0.10*socialTie` (threshold `≥ 0.45`, cap `2 pings/day`, `45m` post-order cooldown, quiet hours `23:00–07:00`, friends-only names).
   - **Auto-recommendation:** Compares exact `₹` cash savings + pro-rata coupon share (Mode A) vs Coin reward (Mode B) and highlights the best choice.
   - **Multi-user simulation:** Deterministic seeded bot joiner (`sim/rng.ts`) + cross-tab real-time sync via `BroadcastChannel` (`sim/broadcast.ts`).
3. **Mess Radar & Taste Tribes (`mess.ts`, `tribes.ts`):**
   - **Upload Studio (`/app/mess/onboard` + prominent buttons on `/app/mess`):** Camera/Photo OCR upload (`<input type="file" accept="image/*" capture="environment">`), `.csv`/`.txt` upload, paste textarea, voice dictation, and sample chart loader persisted via `POST /api/mess/upload`.
   - **Synonym Normalization:** `lauki`/`ghiya` → `lauki`, `baingan`/`brinjal` → `brinjal`, etc.
   - **Auto-Generated Swipe Quiz:** Extracts Top-15 repeating monthly dishes → `Love (+1) / OK (0) / Skip (-1)`.
   - **Deterministic k-means++ Clustering:** Cosine distance over 15-dish rating vectors (`k = clamp(round(sqrt(N/2)), 3, 6)`), naming tribes from shared skips (*Lauki-Skippers*, *Brinjal-Skippers*, etc.).
   - **Personalized Alerts:** `pSkip = clamp(0.15 + 0.55*maxDislike + 0.10*weather + 0.10*exam + 0.10*(histSkipRate - 0.5), 0, 1)`. Alerts fire ONLY when `pSkip ≥ 0.60` (e.g., Riya gets Lauki alert, Tanish gets ZERO alert on Lauki day and only gets alerted on Brinjal day!).
4. **Prompt-to-Envelopes & Fixed-Budget Splitwise (`envelopes.ts`, `split.ts`):**
   - Parses party constraints (exclusions like `"biryani nahi"`, cuisines, budget cap, headcount, hunger factor, veg/non-veg counts).
   - 50-restart seeded optimizer produces up to **4 diverse Meal Envelopes** (*Crowd-Pleaser*, *Max Food per ₹*, *Top-Rated*, *Wildcard*) with pairwise Jaccard `< 0.5`, strictly `≤ maxBudget` including delivery + ₹10 platform fee + 5% GST.
   - Winner opens Payment Checkout → persists **Split Ledger** (`equal` / `itemized` / `custom %`) with minimum-transfer greedy debt settlement, `upi://pay` deep links, scannable QR codes (`qrcode`), and live `Pay Sandbox` settlement.
5. **Campus Community Hub (`nudges.ts`, `vibe.ts`, `clubs.ts`, `ai/moderation.ts`):**
   - **Campus Wall (`/app/community`):** Verified feed, Post & Poll composer with voice input, server-side moderation blocking phone numbers/PII/abuse, 5★ Peer Reorder Cards wired to `PaymentCheckoutModal` (awards +5 Coins to rater strictly on distinct verified conversions, daily cap 20, suppressed on bad-delivery kitchens, cross-linked to open pools).
   - **Vibe Squads (`/app/vibe`):** Live backend-persisted Vibe DNA quiz → 30+ Persona labels → weighted similarity (`0.45*interests + 0.20*foodVibe + 0.15*budgetOverlap + 0.20*availability`) → strict `womenOnly` toggle → 4–6 student Dineout squads with live join & table booking (`/api/vibe/*`).
   - **ClubSync (`/app/clubs`):** Tech & non-tech clubs, 4-factor sponsor match (`0.35*budget + 0.30*cuisine + 0.20*distance + 0.15*ROI`), QR check-ins persisted via `/api/clubs/[id]/checkin`, and printable GST invoice (`window.print()`).
6. **Shuttle-Synced Outing AI & City Run (`outing.ts`):**
   - Voice-fill bar parsing group size, budget & return time; hidden private budgets (`Math.min(...privateBudgets)`); 3 complete timelines (`45m` outbound shuttle → `65m` Dineout → `90–140m` Scenes event or Mall Cinema showtime → optional dessert → `45m` return + `15m` safety buffer); live `"Leave Now"` alert triggered at `6:15 PM` for the `7:00 PM` shuttle; **City Run of the Week** commitment bar.
7. **Swiggy Genie Ordering Bot (`SwiggyBotDrawer.tsx` + `/api/bot/chat`):**
   - Floating live assistant across all app pages with voice input, quick prompts, and in-chat `PaymentCheckoutModal` checkout cards.
   - **Deterministic by default:** Regex intent routing across 6 paths (`wallet`, `mess`, `vibe`, `pool`, `party/outing`, default `rankSpeakPayOptions`) using live DB state. When `GEMINI_API_KEY` is configured, `gemini-2.5-flash` polishes only the conversational copy without altering factual cards/prices.
8. **Payment Gateway Sandbox (`PaymentCheckoutModal.tsx` + `/api/payments/*`):**
   - Supports **Razorpay UPI**, **PayPal Sandbox** (auto USD conversion @ ₹84/$), and **Test Card**, plus a **Simulate Bank Decline / Retry** toggle and **SHA-256 `receiptSignature`** verification.
   - Wired end-to-end across **SpeakPay**, **Swiggy Genie Bot**, **Delivery Pool joins**, **Party Envelope winners**, **Campus Wall 5★ Reorder Cards**, and **Split Ledger `Pay Sandbox`**.
9. **Mobile OTP Login & Collaborative New Student Signup (`/app/login` + `/api/auth/*`):**
   - Swiggy-style 3-step flow: `+91` 10-digit mobile validation → Sandbox 6-digit SMS OTP (shown on-screen with 1-tap auto-fill; `123456` also accepted for active sessions) → New Student Profile creation persisted to `db.students`, recomputing Taste Tribes & Vibe Groups so teammates can register themselves live and collaborate with preset personas.
10. **UI Polish, Motion & 2-Theme Swipe Curtain:**
    - **2 Themes Only:** `Swiggy Ember` (warm saffron studio ivory) ↔ `Hostel Neon` (deep purple/violet dark mode `#090714` / `#131026` / `#A855F7` / `#FF6B2C`) with comprehensive dark-mode CSS overrides (`src/app/globals.css`) and a **720ms bottom-to-top liquid curtain swipe animation** (`VibeThemeButton.tsx`).
    - **11 Custom Studio Food Photos** (`public/images/food/*.jpg`, 1.6 MB total): `hero-feast`, `biryani`, `omelette`, `pizza`, `momos`, `chai`, `waffles`, `healthy`, `roll`, `paratha`, `cafe`.
    - **Kinetic Motion (`DynamicCampusStage.tsx`):** Auto-advancing 4-slide hero carousel, orbiting food photo discs, live cycling campus pulse bar, and reverse-scrolling dish photo conveyor.
    - **Reusable Speech-to-Text (`VoiceInputButton.tsx`):** `en-IN` Web Speech API + graceful simulated Hinglish fallback wired across **SpeakPay, Swiggy Bot, Party Envelopes, Mess Radar/Upload, Campus Wall, and Shuttle Outing**.

---

## 5. Full-Stack Technical Architecture & Complete File Map

### 5.1 Tech Stack & Hard Engineering Constraints
- **Stack:** Next.js `15.3.3` (App Router) · React `19.1` · TypeScript `5.8` · Tailwind CSS `v4.1` (`@tailwindcss/postcss`, `@theme inline` in `globals.css` — NO v3 `tailwind.config.ts`) · Zustand `5.0` (persisted + backend-hydrated) · Zod `3.25` · Vitest `3.1` · `lucide-react` · `motion` · `qrcode` · `date-fns` · `@google/genai`.
- **Offline-Safe Rules (DO NOT BREAK):**
  - Never import `next/font/google` (breaks offline `next build` — uses clean native system sans stack).
  - Never use external stock-photo URLs (all imagery is local in `public/images/food/*.jpg` or inline SVG).
- **Persistence Layer (`src/lib/db/`):**
  - Prototype runtime: Atomic write-rename JSON database (`src/lib/db/repository.ts` → `data/campus-mode-db.json`, automatically falls back to `os.tmpdir()` on read-only serverless hosts like Vercel).
  - Seeded deterministically with Seed `42`: 65 students (5 named personas: **Tanish** [0 orders, 0 Coins, Lauki=Love, Brinjal=Skip], **Mohit**, **Riya** [Lauki=Skip, Girls Hostel E], **Sukhraj**, **Trishay** + 60 simulated bots), 30 restaurants, 312 menu items, 30 mess days, 6 Taste Tribes, 8 Scenes, 6 movies, 6 clubs, 2 City Runs, 3 starter wall posts, and an immutable `auditLog`.
  - Production drop-in SQL schema ready at `docs/architecture/schema.sql` (PostgreSQL / Aurora / Supabase).
- **Client State Sync:** Zustand (`src/store/useAppStore.ts`) hydrates on mount from `GET /api/state`, writes through to REST endpoints via `src/lib/api/sync.ts`, and syncs open browser tabs instantaneously via `BroadcastChannel` (`src/lib/sim/broadcast.ts`).

### 5.2 Complete API Surface — All 36 Server Routes (`src/app/api/`)

| Category | Endpoint | Methods | Purpose |
|---|---|---|---|
| **JSON-RPC 2.0 MCP** | `/api/mcp/swiggy` | `GET, POST` | 15 mirrored Swiggy Builders Club tools (`search_restaurants`, `search_menu`, `book_table`, `search_scenes`, etc.) + live `mcp.swiggy.com` OAuth adapter hook |
| | `/api/mcp/campus` | `GET, POST` | 14 Campus Mode MCP tools (`rank_speakpay`, `create_delivery_pool`, `score_pool_candidates`, `build_envelopes`, `predict_mess_skips`, `plan_shuttle_outing`, `match_vibe_groups`, `match_club_sponsors`, etc.) |
| **Auth (Mobile OTP)** | `/api/auth/send-otp` | `POST` | Validates Indian 10-digit phone, issues 6-digit sandbox OTP |
| | `/api/auth/verify-otp` | `POST` | Verifies OTP (`demoOtp` or `123456` for active session), returns existing student if registered |
| | `/api/auth/register` | `POST` | Registers new collaborative student in `db.students`, recomputes Tribes & Vibe Groups |
| **Payments Sandbox** | `/api/payments` | `GET` | Lists persisted payment transactions |
| | `/api/payments/create-intent` | `POST` | Creates Razorpay UPI / PayPal Sandbox (INR + USD) / Test Card payment intent |
| | `/api/payments/[id]/confirm` | `POST` | Captures (with SHA-256 `receiptSignature`) or fails payment intent |
| **Delivery Pools** | `/api/pools` | `GET, POST` | Lists pools; creates anchor pool + scores & persists targeted notifications |
| | `/api/pools/[id]/join` | `POST` | Joins pool in Mode A (*Shared Bag*) or Mode B (*Ride Along*) |
| | `/api/pools/[id]/close` | `POST` | Closes pool transactionally & credits surplus-derived Swiggy Campus Coins |
| **Orders & Wallet** | `/api/orders` | `GET, POST` | Lists orders; creates order with authoritative server-side pricing & Coin cap enforcement |
| | `/api/wallet/[studentId]` | `GET` | Authoritative Coin balance, daily cap usage & formula ledger |
| **Mess Radar** | `/api/mess` | `GET` | 30-day mess menu, Top-15 dishes, Taste Tribes & personalized skip alerts |
| | `/api/mess/rate` | `POST` | Persists student dish rating (`love`/`ok`/`skip`) & recomputes k-means Tribes |
| | `/api/mess/upload` | `POST` | Uploads Photo OCR (Gemini Vision or sandbox OCR) / CSV / pasted menu → saves & recomputes Tribes |
| **Vibe Matching** | `/api/vibe` | `GET` | Returns persona label, ranked compatible matches & open Dineout squads |
| | `/api/vibe/profile` | `POST` | Persists Vibe DNA quiz updates & recomputes matches/squads |
| | `/api/vibe/groups/[id]/join` | `POST` | Adds/removes student in a Vibe Squad |
| | `/api/vibe/groups/[id]/book` | `POST` | Books Dineout table for the Vibe Squad |
| **Community & Clubs** | `/api/wall` | `GET, POST` | Campus Wall feed; creates posts/polls with server-side PII/abuse moderation (`422` on violation) |
| | `/api/wall/[id]/interact` | `POST` | Persists likes, moderated comments, poll votes & 5★ reorder conversion Coins |
| | `/api/clubs/[id]/checkin` | `POST` | Persists deduplicated ClubSync QR check-ins |
| **Splits, Outings & Profile** | `/api/splits` | `GET, POST` | Lists and saves Fixed-Budget Splitwise Ledgers |
| | `/api/splits/[id]/settle` | `POST` | Toggles/persists individual transfer settlement |
| | `/api/outings` | `GET, POST` | Lists and saves booked shuttle outing timelines |
| | `/api/city-runs/[id]/commit` | `POST` | Toggles student commitment on City Run of the Week |
| | `/api/students/[id]/taste` | `POST` | Persists Taste DNA profile edits |
| **Bot, AI & System** | `/api/bot/chat` | `POST` | Swiggy Genie Bot (deterministic MCP/DB agent + optional Gemini prose polish) |
| | `/api/ai/[task]` | `POST` | Optional Gemini upgrade route (`parse`, `ocr`, `moderate`, `persona`) with keyless fallback |
| | `/api/catalog` | `GET` | Restaurants, menus (`?area=&q=&veg=`), coupons, Scenes, movies, shuttle, clubs, City Runs |
| | `/api/weather` | `GET` | Live Open-Meteo campus weather with offline fallback |
| | `/api/state` | `GET` | Full client hydration snapshot (`students`, `messMenu`, `pools`, `orders`, `payments`, `coinTxs`, `wallPosts`, `vibeGroups`, `splits`, `clubs`, `cityRuns`, `outingBookings`, `tribes`, `notifications`) |
| | `/api/state/reset` | `POST` | Resets runtime DB cleanly to deterministic seed state |
| | `/api/analytics` | `GET` | Live GOV, Coin liability, rider surplus, row counts & audit log for `/judge` |
| | `/api/health` | `GET` | Service status, mode flags, MCP tool counts & DB stats |

### 5.3 All 19 Frontend App Routes (`src/app/`)
- `/` (redirects → `/app/home`) · `/judge` (Desktop Split-Screen Judge & Executive Cockpit)
- `/app/home` · `/app/plan` · `/app/community` · `/app/wallet` (4 main bottom tabs)
- `/app/speakpay` · `/app/pool/[id]` (also `/app/pool/new`) · `/app/mess` · `/app/mess/onboard`
- `/app/envelopes` · `/app/envelopes/[id]` · `/app/split/[id]` · `/app/outing`
- `/app/vibe` · `/app/clubs` · `/app/login` · `/app/onboarding` · `/app/notifications`

### 5.4 Key UI Components (`src/components/`)
- `ui/MobileShell.tsx` — Full-responsive Laptop sidebar + topbar + Phone Preview mode + Mobile header/bottom dock + `CampusProviders` + `ToastOverlay`.
- `ui/DynamicCampusStage.tsx` — Auto-advancing 4-slide hero carousel, orbiting photo discs, live pulse bar, reverse photo conveyor.
- `ui/VibeThemeButton.tsx` — 2-theme toggle (`Swiggy Ember` ↔ `Hostel Neon`) + full-screen 720ms liquid swipe-up curtain portal.
- `ui/VoiceInputButton.tsx` — Reusable `en-IN` Web Speech API mic button with simulated Hinglish fallback.
- `ui/PaymentCheckoutModal.tsx` — Multi-gateway sandbox modal (Razorpay UPI / PayPal Sandbox / Card + Fail/Retry + SHA-256 receipt).
- `ui/SwiggyBotDrawer.tsx` — Floating live Swiggy Genie ordering assistant with in-chat payment checkout.
- `ui/FoodArtwork.tsx` — Maps cuisine/dish keys to our 11 local studio food photos (`public/images/food/*.jpg`) + `CampusTicker` + `RadarBeacon`.
- `ui/primitives.tsx` — `Button`, `Card`, `Chip`, `WhyChip`, `Tabs`, `Avatar`, `VegBadge`, `SwiggyWordmark`.
- `judge/BackendInspector.tsx` — Live DB metrics, 36-route REST API explorer, and real-time persistence audit log.

### 5.5 Documentation & Submission Assets (`docs/` & root)
- `docs/deck/deck.html` & `docs/deck/TEAM_BIRYANI_YourCollege.pdf` (1.9 MB, 5 slides 16:9, visually verified, real screenshots, CFO math synced, visible `[[FILL]]` slots on Slide 1).
- `docs/video/SCRIPT.md` — Second-by-second 90–120s narration & click storyboard.
- `docs/research/SURVEY.md` & `docs/research/results.csv` — 10-question primary survey, 1-hour gate audit & interview protocol.
- `docs/architecture/ARCHITECTURE.md` & `docs/architecture/schema.sql` — System diagram + PostgreSQL production DDL.
- `docs/screenshots/` — 13 verified screenshots (`home-desktop.png`, `home.png`, `speakpay.png`, `pool.png`, `mess.png`, `mess-upload.png`, `envelopes.png`, `outing.png`, `community.png`, `vibe.png`, `wallet.png`, `login.png`, `judge.png`).
- `docs/strategy/Swiggy_CampusMode_Final_Rank1_Blueprint.pdf` — Original finalized product blueprint PDF.
- `PLAN.md`, `FINAL_POLISH_PLAN.md`, `PROGRESS.md`, `NEXT_STEPS.md`, `AGENTS.md`, `CLAUDE.md`, `README.md`.

---

## 6. Chronological Build History & Test Verification

### 6.1 Complete Commit Log (`main` == `origin/main`)
| Commit | Summary |
|---|---|
| `f6fc6be` | Initialize master execution plan (`PLAN.md`) & handoff scaffold |
| `9b506b2` | Align section cross-references in `PLAN.md` |
| `3344036` | Complete full Swiggy Campus Mode prototype (Phases 0–12), MCP servers, 47 unit tests, Judge Console & 5-slide deck |
| `ca7512a` | Vibrant Swiggy Campus theme with live motion, tickers & food visuals |
| `607bf2f` | Persistent atomic DB repository, 12 REST APIs, Judge Backend Inspector & backend integration tests (52 tests) |
| `00a963c` | Full-width responsive laptop + mobile shell, 19 API routes & `vercel.json` deploy config |
| `10b5c37` | Payment gateway sandbox (Razorpay UPI / PayPal / Card), live Vibe backend, Swiggy Genie Bot & theme engine |
| `e154db6` | 11 custom photorealistic studio food images across all screens & deck |
| `2920562` | Kinetic motion stage: auto-advancing hero carousel, orbiting food discs, live pulse bar & photo conveyor |
| `cf060ca` | Clean up duplicate Finder copy images |
| `37afd16` | **Latest HEAD:** 2-theme swipe-up curtain (`Ember ↔ Hostel Neon`), Mobile OTP Auth & Signup, Mess Photo OCR Upload Studio, reusable Speech-to-Text across 6 screens, full payment & DB persistence wiring (**60/60 tests, 36 API routes, rebuilt 1.9 MB PDF deck**) |

### 6.2 Verified Test Suite (7 Files · 60/60 Passing via `npm run verify`)
| Test File | Tests | What It Proves |
|---|---|---|
| `tests/unit/smoke.test.ts` | 1 | Environment & harness sanity |
| `tests/unit/economics.test.ts` | 14 | Mode A & B formulas for `N=2..6`, strict positive Swiggy P&L even at **100% Coin redemption**, Coin daily caps, auto-recommendation rules |
| `tests/unit/speakpay.test.ts` | 12 | Hinglish parser edge cases, Top-2 distinct restaurant guarantee, **0-Coin & 0-history safety** |
| `tests/unit/pool.test.ts` | 5 | 5-factor candidate scoring, `≥ 0.45` threshold, daily ping cap, cooldown, friends-only privacy |
| `tests/unit/mess.test.ts` | 5 | Dish synonym normalization, Top-15 extraction, seeded k-means++ Tribe determinism, Lauki vs Brinjal targeted alerting |
| `tests/unit/features.test.ts` | 10 | 4-Envelope budget & veg/non-veg validity, Split min-transfers + UPI links, Shuttle 15-min buffer & hidden budget floor, Vibe women-only filter, 5★ Nudge caps, ClubSync scoring |
| `tests/unit/backend.test.ts` | 13 | Persistent DB disk writes, Pool lifecycle, server-side order recomputation + Coin cap guard, Wall PII/phone moderation, Mess rating + upload Tribe recompute, Mobile OTP send/verify/register & invalid OTP rejection, Payment intent create/capture/fail + SHA-256 receipt, Split save/settle, Wall like/comment/vote, ClubSync deduplicated QR check-in |

---

## 7. Deterministic vs. Optional AI / Live Upgrades (Full Honesty Matrix)

| Capability | Default Keyless Mode (Active Now) | With `.env.local` Upgrade |
|---|---|---|
| **Domain Math (Pools, Coins, Mess Tribes, Envelopes, Splits, Outing, Vibe, Clubs)** | **100% deterministic & unit-tested** | Unchanged — always deterministic & auditable |
| **Swiggy Genie Bot (`/api/bot/chat`)** | Deterministic 6-intent regex router + live DB / SpeakPay / Mess / Vibe engines (`keyless-mcp-agent`) | Add `GEMINI_API_KEY` → `gemini-2.5-flash` polishes prose only (never invents prices/cards) |
| **SpeakPay Hinglish Parser (`/api/ai/parse`)** | Deterministic Hinglish lexicon + regex parser | Add `GEMINI_API_KEY` → Gemini structured JSON extraction with rule fallback |
| **Mess Menu Photo OCR (`/api/mess/upload`, `/api/ai/ocr`)** | Structured sandbox OCR/CSV parser | Add `GEMINI_API_KEY` → Real `gemini-2.5-flash` multimodal Vision OCR from uploaded photo |
| **Swiggy MCP (`/api/mcp/swiggy`)** | 15 mirrored simulated Swiggy Builders Club tools (`SWIGGY_MCP_MODE=sim`) | Set `SWIGGY_MCP_MODE=live` + OAuth 2.1 creds → read-only live `mcp.swiggy.com` discovery (`LIVE_ORDERING=false` hard-locked) |
| **Weather (`/api/weather`)** | Live free Open-Meteo API with offline fallback | No key needed |
| **Payments & SMS OTP** | Full interactive Razorpay UPI / PayPal / Card sandbox + on-screen 6-digit OTP | Prototype sandbox (never moves real money or charges SMS) |

---

## 8. 90–120s Golden-Path Demo Script (Zero-Fail Sequence)

Open **`/judge`** (or **`/app/home`** + toggle **Ember ↔ Hostel Neon** to show the liquid swipe-up curtain):
1. **SpeakPay (8:05 AM, Tanish — 0 orders, 0 Coins):** Speak/type `"bread omelette"` → Best 2 distinct kitchens open straight into Payment Checkout → show `Why?` chip → capture Razorpay UPI / PayPal Sandbox receipt → show live **MCP Trace** on right.
2. **Mess Radar & Tribes (9:00 AM, Riya vs Tanish):** Show Riya's **Lauki Chana** Skip alert (`Why?` cites her quiz + Tribe count) + prominent **Upload Mess Chart (Photo / OCR / CSV)** studio → switch to Tanish (**zero Lauki alert!**) → jump to Day+1 Brinjal (**Tanish gets alert!**).
3. **Live Delivery Pool (5:55 PM, Mohit → Riya):** Mohit starts Melrose Biryani Pool (zero delay) → show 5-factor targeted peers → **Simulate Bots Join** (`N=4`) → Mode A (*Shared Bag*) vs Mode B (*Ride Along*) savings → **Close & Credit Coins** → check Coins Wallet formula ledger.
4. **Prompt-to-Envelopes & Split:** `"Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg"` → 4 budget-capped packs → unfold & vote → Pay & lock winner → Splitwise Ledger with QR + `Pay Sandbox`.
5. **Shuttle Outing (Sukhraj):** Voice-fill or generate 3 shuttle-synced Food + Scenes/Movie timelines → book → **Jump Clock to 6:15 PM** → live `"Leave Now"` shuttle alert fires!
6. **Community Hub & Mobile Signup:** Campus Wall Poll + 5★ Reorder Card → Vibe Squads live match & women-only toggle → ClubSync GST invoice → show `/app/login` Mobile OTP signup & **Swiggy Genie Bot**.
7. **CFO Economics Sandbox (`/judge`):** Drag sliders to prove Swiggy stays contribution-margin positive even at 100% Coin redemption.

---

## 9. What Remains Before Final Hackathon Submission

Everything technical is **built, verified, and pushed**. Only real-world team inputs & final packaging remain:

1. **Collect Real Primary Campus Research (Mandatory for Slide 1 — NEVER Fabricate):**
   - Run the 10-question survey (`docs/research/SURVEY.md`, target `N ≥ 150`), the 1-hour weekday 8–9 PM hostel gate audit, and brief rider/café/club interviews.
   - Enter real numbers in `docs/research/results.csv`, replace all `[[FILL: ...]]` badges on Slide 1 of `docs/deck/deck.html`, and regenerate the PDF with `npm run deck`.
2. **Personalize College & Team Info:**
   - Update `src/config/campus.ts` with your real college name, actual hostel names/curfews, gate drop zones, and real shuttle timings (`src/data/seed/shuttle.json`).
   - Rename final PDF to `TEAM_BIRYANI_<YourCollege>.pdf` and verify it is `< 20 MB` (currently `1.9 MB`).
3. **Record the 90–120s Demo Video:**
   - Follow `docs/video/SCRIPT.md` (either on `/judge` at `1440×900` or in phone mode with narration).
4. **Deploy Public Demo URL (When Ready):**
   - Import `Tanish-Shitanshu/team-biryani-swiggy-campus-mode` into Vercel or run `npx vercel` (`vercel.json` is already configured; zero required env vars).
   - *(Optional)* Add `GEMINI_API_KEY` in `.env.local` / Vercel env vars if you want live Gemini Vision OCR + conversational bot polish during judging.
5. **Optional Minor Doc Cleanup (Nice-to-Have):**
   - Update the stale test/route numbers in `README.md` (currently mentions 47 tests) and `docs/architecture/ARCHITECTURE.md` (currently mentions 16 routes) to match the current **60 tests / 36 API routes**.

---

## 10. Strict Rules for Any Teammate or LLM Adding Changes

If a teammate or another LLM edits this repo, **follow these rules strictly**:
1. **Git Authorship:** Every commit MUST be authored strictly by `Tanish Shitanshu <tanish.shitanshu@gmail.com>` via `bash scripts/checkpoint.sh "<type>(<scope>): <message>"` followed by standalone `git push origin main`. **NEVER** include `Co-Authored-By`, `Generated by`, or any AI/model attribution anywhere in commits, code comments, or UI.
2. **Quality Gate:** Run `npm run verify` (`tsc --noEmit && vitest run && next build`) before every commit — all **60+ tests** must stay green.
3. **Offline-Safe Build:** Never import `next/font/google`, never reference external stock image URLs, and keep Tailwind CSS v4 (`@import "tailwindcss";` + `@theme inline` in `globals.css`).
4. **Product & Math Integrity:**
   - Never break the `N = 2..6` Delivery Pool P&L invariants (profitable even at 100% Coin redemption).
   - Never break 0-Coin / 0-history SpeakPay checkout.
   - Keep `Why?` explainability chips on every computed recommendation.
   - Keep `LIVE_ORDERING=false` hard-locked and never add religion/ethnicity fields.
   - Never fabricate primary survey numbers (`[[FILL]]` badges stay until real data is collected).
