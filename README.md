<div align="center">

# 🧡 TEAM BIRYANI — Swiggy Campus Mode

### *The Missing 4-Year College Counterpart to Swiggy DeskEats*
**Built Natively on Swiggy MCP · Full-Stack Next.js 15 + 36 Live Server APIs · ₹0 CapEx · Zero Fleet Overhaul**

[![Live Production App](https://img.shields.io/badge/Live_Demo-Vercel_Production-FC8019?style=for-the-badge&logo=vercel&logoColor=white)](https://team-biryani-swiggy-campus-mode.vercel.app)
[![Judge Cockpit](https://img.shields.io/badge/Judge_Cockpit-CFO_Sandbox_%2B_MCP_Trace-111827?style=for-the-badge&logo=databricks&logoColor=FC8019)](https://team-biryani-swiggy-campus-mode.vercel.app/judge)
[![Tests](https://img.shields.io/badge/Tests-67%2F67_Passing-1BA672?style=for-the-badge&logo=vitest&logoColor=white)](#-verification--test-suite-6767-passing)
[![API Routes](https://img.shields.io/badge/Server_APIs-36_Live_Routes-4F46E5?style=for-the-badge)](#%EF%B8%8F-full-stack-architecture--36-api-routes)
[![MCP Tools](https://img.shields.io/badge/JSON--RPC_2.0-29_MCP_Tools-7C3AED?style=for-the-badge)](#real-json-rpc-20-mcp-endpoints)

[**🚀 Launch Live App**](https://team-biryani-swiggy-campus-mode.vercel.app/app/home) · [**🎛️ Open Judge Cockpit**](https://team-biryani-swiggy-campus-mode.vercel.app/judge) · [**📑 5-Slide Pitch Deck (PDF)**](docs/deck/TEAM_BIRYANI_YourCollege.pdf) · [**📊 Editable Deck (PPTX)**](docs/deck/TEAM_BIRYANI_YourCollege.pptx) · [**🏗️ Architecture & SQL DDL**](docs/architecture/ARCHITECTURE.md)

<br/>

<img src="docs/screenshots/home-desktop.png" alt="Swiggy Campus Mode — Desktop Home in Swiggy Ember Theme" width="100%" />

*Swiggy Campus Mode running live in production — uniting **Food Delivery**, **Dineout**, **Swiggy Scenes**, **Campus Coins**, and **Swiggy MCP** inside one student-verified OS.*

</div>

---

## 🎯 Executive Summary (Swiggy Food for Thought Challenge 2.0)

> **Prompt:** *"What should Swiggy build next for India's college students?"*

| Dimension | TEAM BIRYANI's Thesis |
| :--- | :--- |
| **The Campus Problem** | India's **40M+ college students** face four daily frictions: prohibitive **₹40 delivery fees** on ₹140–₹200 meals, unpredictable hostel mess dislikes, **25-minute WhatsApp food debates**, and outskirts **campus shuttle anxiety** that kills weekend dining/event outings. |
| **The Swiggy Loophole** | Swiggy already dominates corporate offices with **DeskEats**, verifies students via **Student Rewards**, and operates **Dineout**, **Scenes**, and **Swiggy MCP** — yet loses **₹2/order** on solo hostel deliveries (`₹40` fee vs `₹42` rider payout) and lacks a 4-year daily social habit layer connecting its services. |
| **First-in-India Novelty** | Six tightly integrated, **surplus-funded** campus modules built purely on software over Swiggy's existing MCP & rider stack: **SpeakPay (4-sec Hinglish → UPI)**, **Zero-Delay 5-Min Delivery Pools (Mode A & Mode B)**, **Quiz-Driven Mess Radar & Taste Tribes**, **Prompt-to-Envelopes + Value-Aware Splitwise**, **Shuttle-Synced Outing AI**, and **Campus Wall + Vibe Squads + ClubSync**. |
| **3-Way Impact** | **Students** save ₹15–₹25 cash or earn 11–22 closed-loop Coins and cut decision time by 90% · **Colleges & Clubs** unlock automated sponsor funding & GST invoices · **Swiggy** captures an illustrative **₹391 Cr GOV**, **₹21 Cr rider cost savings**, and **₹88 Cr net contribution** across 500 campuses (**+₹22.35/pooled order** margin swing) with **₹0 hardware CapEx**. |

---

## 📸 Live Product Showcase

*Every screenshot below is captured directly from the live production deployment at [`team-biryani-swiggy-campus-mode.vercel.app`](https://team-biryani-swiggy-campus-mode.vercel.app).*

### 1. Gen Z 2-Theme Vibe Switch & Live Swiggy Genie Ordering Bot

Students switch the entire application palette in one tap via a full-screen swipe-up curtain between **Swiggy Ember** (Classic Saffron Studio) and **Hostel Neon** (Deep Purple Drop), with an always-on **Swiggy Genie Bot** connected to live MCP tools.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/home-desktop.png" alt="Swiggy Ember Desktop Theme" width="100%" />
      <br/><sub><b>Swiggy Ember (Classic Saffron Studio)</b> — Dynamic kinetic hero, live Mess ticker, studio food photography & 36-API status badge</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/home-neon.png" alt="Hostel Neon Dark Theme" width="100%" />
      <br/><sub><b>Hostel Neon (Deep Purple Drop)</b> — Complete dark-mode token overhaul across every card, sidebar, modal, and input</sub>
    </td>
  </tr>
</table>

<div align="center">
  <img src="docs/screenshots/bot-desktop.png" alt="Swiggy Genie Live MCP Ordering Bot" width="100%" />
  <br/><sub><b>Swiggy Genie Ordering Bot (Live MCP Agent)</b> — Say or tap <i>"Order bread omelette"</i>, <i>"High protein under 200"</i>, or <i>"What's in mess tonight?"</i> to receive live MCP-ranked food cards with 1-tap PayPal / Razorpay checkout</sub>
</div>

---

### 2. Executive & Judge Cockpit (`/judge`)

Built specifically for product leaders and hackathon evaluators: a split-screen command center combining a live interactive mobile viewport with a **7-step Guided Golden-Path**, **Persona & Clock Switcher**, **Live MCP JSON-RPC Trace**, **Interactive CFO Economics Sandbox**, and **Live Database & REST Explorer**.

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge.png" alt="Judge Cockpit — Guided Demo and Persona Controls" width="100%" />
      <br/><sub><b>Demo & Guided Golden-Path</b><br/>Switch across 5 named campus personas, 5 clock presets, rain/exam toggles & 60 simulated campus bots</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge-cfo.png" alt="Judge Cockpit — Interactive CFO Economics Sandbox" width="100%" />
      <br/><sub><b>Interactive CFO Sandbox</b><br/>Drag campuses, adoption, pool share & Coin redemption sliders live — verified N=4 Mode A & Mode B proof</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge-backend.png" alt="Judge Cockpit — Live Backend and REST API Explorer" width="100%" />
      <br/><sub><b>Live Backend & Data Inspector</b><br/>Real-time DB counts, atomic write counter, one-click REST probes across all 36 routes & server audit log</sub>
    </td>
  </tr>
</table>

---

### 3. Instant Ordering, Pooled Logistics & Coins Loop (Mobile Experience)

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/home.png" alt="Mobile Campus Home" width="260" />
      <br/><sub><b>Campus Home (Mobile PWA)</b><br/>Zero-clutter student cockpit with live Mess skips, studio food cravings & instant Vibe toggle</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/speakpay.png" alt="SpeakPay 4-Second Hinglish Checkout" width="260" />
      <br/><sub><b>SpeakPay · 4-Sec Checkout</b><br/>Hinglish voice/text → Best 2 ranked options with <i>Why?</i> explainability. Works at <b>0 Coins & 0 past orders</b></sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/payment-modal.png" alt="Razorpay UPI and PayPal Sandbox Checkout" width="260" />
      <br/><sub><b>Multi-Rail Sandbox Checkout</b><br/>Razorpay UPI, PayPal Sandbox (INR→USD) & Card 3DS Mock with server Payment Intents + SHA-256 receipts</sub>
    </td>
  </tr>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/pool.png" alt="Live 5-Minute Campus Delivery Pool" width="260" />
      <br/><sub><b>5-Min Campus Delivery Pool</b><br/>5-factor relevance scoring (zero spam, max 2 pings/day) + <b>Mode A (₹18/fee)</b> vs <b>Mode B (19/13 Coins)</b></sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/wallet.png" alt="Swiggy Campus Coins Formula Wallet" width="260" />
      <br/><sub><b>Closed-Loop Campus Coins</b><br/>100% funded by real rider surplus (no arbitrary drops), 40/day cap & strict 20% redemption guard inside Swiggy</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/login.png" alt="Mobile OTP Login and Onboarding" width="260" />
      <br/><sub><b>Mobile OTP Collaborative Login</b><br/>Stateless HMAC-verified <code>+91</code> OTP sign-in so any new student joins live pools & Vibe Squads</sub>
    </td>
  </tr>
</table>

---

### 4. Quiz-Driven Mess Radar, Party Envelopes & Shuttle Outings

<table>
  <tr>
    <td width="25%" align="center">
      <img src="docs/screenshots/mess.png" alt="Mess Radar and Taste Tribes" width="215" />
      <br/><sub><b>Mess Radar & Taste Tribes</b><br/>Personalized skip alerts only when <code>pSkip ≥ 0.60</code> (Lauki-Skippers alerted; Lauki-Lovers get zero spam)</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/mess-upload.png" alt="Mess Menu Photo OCR and CSV Upload Studio" width="215" />
      <br/><sub><b>Mess Upload Studio</b><br/>Snap noticeboard photo (OCR), upload <code>.csv</code>, or dictate by voice → auto-rebuilds Top-15 quiz & k-means++ tribes</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/envelopes.png" alt="Prompt-to-Envelopes Group Optimizer" width="215" />
      <br/><sub><b>Prompt-to-Envelopes</b><br/><i>"Biryani nahi, Italian, ₹2500, 4 hungry, 2 veg"</i> → 4 capped packs → vote → value-aware UPI Splitwise</sub>
    </td>
    <td width="25%" align="center">
      <img src="docs/screenshots/outing.png" alt="Shuttle-Synced Outing AI" width="215" />
      <br/><sub><b>Shuttle-Synced Outing AI</b><br/>Private per-head budget floor → Dineout + Movie / Swiggy Scenes + 15m return <i>"Leave Now"</i> alert</sub>
    </td>
  </tr>
</table>

---

### 5. Campus Social Graph — Vibe Squads, Verified Wall & ClubSync

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/vibe.png" alt="Vibe Squads Persona Matching" width="260" />
      <br/><sub><b>Vibe Squads (Improved VibeTable)</b><br/>Vibe DNA quiz → Persona label → like-minded Dineout dinner groups with women-only safety toggle & auto-split</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/community.png" alt="Verified Campus Wall" width="260" />
      <br/><sub><b>Verified Campus Wall</b><br/>AI/rule-moderated feed (blocks phone/PII), live Mess-Escape polls & 5★ Peer Reorder Cards (+5 Coins, server-guarded)</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/clubs.png" alt="ClubSync Auto-Sponsored Club Meals" width="260" />
      <br/><sub><b>ClubSync · Club Sponsorships</b><br/>Tech & non-tech clubs unlock brand/restaurant meal funding via verified student QR check-ins + instant GST invoice</sub>
    </td>
  </tr>
</table>

---

## 📊 Surplus-Derived Unit Economics (Zero Arbitrary Rewards)

Every rupee of savings and every Swiggy Campus Coin is **mathematically derived from real rider batching surplus** — verified in `src/lib/domain/economics.ts` and locked by 14 automated assertions in `tests/unit/economics.test.ts`.

### Exact Pooling Formulas (Default Config)
- **Solo Delivery Baseline:** Student fee `F_SOLO = ₹40` vs Rider payout `RIDER_SOLO = ₹42` → **`-₹2.00` net per solo order** (`-₹2 × N` across `N` solo orders).
- **Mode A — Shared Bag** *(1 combined bag, 1 pickup, 1 gate drop — maximizes instant student savings + coupon unlocks)*:
  - `RiderCost(N) = ₹42 + (N - 1) × ₹6`
  - `PerPersonFee(N) = ceil((₹40 + (N - 1) × ₹10) / N)` + pro-rata restaurant coupon share
  - `AnchorBonusCoins = min(40, round(0.10 × (N × ₹42 - RiderCost(N))))`
- **Mode B — Ride Along** *(Separate private bills on the same rider trip — 65% of real logistics surplus paid as locked Swiggy Coins, weighted 1.5× Anchor / 1.0× Joiner)*:
  - `RiderCost(N) = ₹42 + (N - 1) × ₹12`
  - `Surplus(N) = (N - 1) × (₹42 - ₹12)`
  - `StudentPool = floor(0.65 × Surplus)` → split `1.5 : 1.0` (`Anchor : Joiner`), capped at `40 Coins/day` and `20% max bill redemption`.

### Verified Per-Pool P&L Table (`N = 2..6`, 70% Expected Coin Redemption)

| Pool Size (`N`) | Solo Counterfactual (Swiggy Net) | Mode A: Fee / Student (Cash Saved) | Mode A: Anchor Bonus | Mode A: Swiggy Net | Mode B: Rider Surplus | Mode B: Anchor / Joiner Coins | Mode B: Swiggy Net |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **N = 2** | `-₹4.00` | `₹25` *(save ₹15)* | `4 Coins` | **`-₹0.80`** *(+₹3.20)* | `₹30` | `11 / 8 Coins` | **`+₹12.70`** *(+₹16.70)* |
| **N = 3** | `-₹6.00` | `₹20` *(save ₹20)* | `7 Coins` | **`+₹1.10`** *(+₹7.10)* | `₹60` | `17 / 11 Coins` | **`+₹26.70`** *(+₹32.70)* |
| **N = 4** | `-₹8.00` | `₹18` *(save ₹22)* | `11 Coins` | **`+₹2.30`** *(+₹10.30)* | `₹90` | `19 / 13 Coins` | **`+₹41.40`** *(+₹49.40)* |
| **N = 5** | `-₹10.00` | `₹16` *(save ₹24)* | `14 Coins` | **`+₹4.20`** *(+₹14.20)* | `₹120` | `21 / 14 Coins` | **`+₹56.10`** *(+₹66.10)* |
| **N = 6** | `-₹12.00` | `₹15` *(save ₹25)* | `18 Coins` | **`+₹5.40`** *(+₹17.40)* | `₹150` | `22 / 15 Coins` | **`+₹70.10`** *(+₹82.10)* |

> **Proven Unit-Test Invariant:** Swiggy strictly beats solo delivery P&L for **every `N = 2..6`** in **both Mode A and Mode B**, even under a worst-case **100% Coin redemption** stress test (`tests/unit/economics.test.ts`).

### 500-Campus Illustrative Scale Impact *(Synced to `/judge` CFO Sandbox)*

| Metric (8.5 Active Academic Months / Year) | Value | Assumptions |
| :--- | :---: | :--- |
| **Active Verified Students** | **330,000** | 500 campuses × 2,200 students × 30% adoption |
| **Annual Campus Orders** | **16.83M** | 6 orders / active student / month |
| **Annualized Delivery + Dineout GOV** | **₹391.2 Cr** | ₹311.4 Cr Delivery (`₹185` AOV) + ₹79.9 Cr Dineout (`+35%` lift) |
| **Annual Rider Logistics Saved** | **₹21.02 Cr** | 50% pooled order share at average `N = 4` |
| **Expected In-App Coin Liability** | **₹4.73 Cr** | 70% redemption, 100% locked inside Swiggy |
| **Net Incremental Contribution** | **₹88.1 Cr** | **+₹22.35 margin swing per pooled order** · **₹0 hardware CapEx** |

---

## 🏗️ Full-Stack Architecture & 36 API Routes

```mermaid
flowchart LR
  UI["Mobile PWA + Desktop Studio + Judge Cockpit<br/>Next.js 15 App Router · React 19 · Tailwind v4 · 19 Routes"]
  Store["Optimistic State & Multi-Tab Sync<br/>Zustand + BroadcastChannel"]
  MCP["JSON-RPC 2.0 MCP Servers (2 Routes)<br/>/api/mcp/swiggy (15 tools) · /api/mcp/campus (14 tools)"]
  REST["Zod-Validated REST APIs (34 Routes)<br/>Auth · Payments · Pools · Orders · Splits · Mess · Vibe · Wall · Clubs · Outings · Bot"]
  Domain["14 Deterministic Domain Engines<br/>SpeakPay · Economics · Pool · Mess/Tribes · Envelopes · Split · Outing · Vibe · Clubs · Pricing"]
  DB[("Atomic Persistent Repository<br/>src/lib/db/repository.ts → data/campus-mode-db.json<br/>Production SQL DDL: docs/architecture/schema.sql")]

  UI --> Store
  Store -->|write-through sync| REST
  UI --> MCP
  REST --> Domain
  MCP --> Domain
  REST --> DB
  MCP --> DB
```

### Complete Backend API Surface (36 Live Server Routes)

| Domain | Endpoints | Key Server-Side Guarantees |
| :--- | :--- | :--- |
| **MCP Servers (2)** | `POST /api/mcp/swiggy` *(15 tools)* · `POST /api/mcp/campus` *(14 tools)* | Spec-compliant JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`); optional read-only OAuth 2.1 live Swiggy MCP adapter (`LIVE_ORDERING=false` hard-locked) |
| **Auth & Students (4)** | `/api/auth/send-otp` · `/api/auth/verify-otp` · `/api/auth/register` · `/api/students/[id]/taste` | Stateless HMAC-signed `otpToken` for serverless Vercel stability; collaborative live student onboarding |
| **Payments (3)** | `/api/payments` · `/api/payments/create-intent` · `/api/payments/[id]/confirm` | Server-managed Payment Intents (`razorpay_upi`, `paypal_sandbox`, `card_mock`), idempotent capture, context ref linkage, SHA-256 receipts, unknown-ID rejection |
| **Delivery Pools (3)** | `/api/pools` · `/api/pools/[id]/join` · `/api/pools/[id]/close` | 5-factor relevance candidate scoring, clamped subtotals, mixed-mode per-participant settlement, pro-rata coupon shares & surplus Coin credit |
| **Orders, Splits & Wallet (4)** | `/api/orders` · `/api/splits` · `/api/splits/[id]/settle` · `/api/wallet/[studentId]` | Authoritative server-side menu pricing, daily 40-Coin earn cap, 20% redemption guard, strict split-sum reconciliation & server-side 5★ reorder Coin anti-farming |
| **Mess Radar & Tribes (3)** | `/api/mess` · `/api/mess/rate` · `/api/mess/upload` | Photo OCR / CSV / voice menu ingestion, deterministic k-means++ Taste Tribe clustering & personalized `pSkip` digest |
| **Vibe, Wall & Clubs (7)** | `/api/vibe` · `/api/vibe/profile` · `/api/vibe/groups/[id]/join` · `/api/vibe/groups/[id]/book` · `/api/wall` · `/api/wall/[id]/interact` · `/api/clubs/[id]/checkin` | Menu-derived Dineout per-head cost estimation, women-only group safety guard, PII/phone-blocking Wall moderation (`422`), duplicate-safe QR club check-ins |
| **Outings & City Runs (2)** | `/api/outings` · `/api/city-runs/[id]/commit` | Private budget floor enforcement, 15-min return shuttle buffer, 20-student City Run deal unlock |
| **Bot, AI, Catalog & Ops (8)** | `/api/bot/chat` · `/api/ai/[task]` · `/api/catalog` · `/api/weather` · `/api/analytics` · `/api/state` · `/api/state/reset` · `/api/health` | Live Swiggy Genie Bot tool routing, optional Gemini AI upgrades, admin-guarded `/api/state/reset`, live DB analytics & audit trail |

### Real JSON-RPC 2.0 MCP Endpoints

Test the live production deployment directly from your terminal:

```bash
# 1. Health check (36 routes, 29 MCP tools, DB row counts)
curl https://team-biryani-swiggy-campus-mode.vercel.app/api/health

# 2. List all 15 mirrored Swiggy MCP tools
curl -X POST https://team-biryani-swiggy-campus-mode.vercel.app/api/mcp/swiggy \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 3. Call Campus MCP SpeakPay ranker (Hinglish → Best 2 Options)
curl -X POST https://team-biryani-swiggy-campus-mode.vercel.app/api/mcp/campus \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"rank_speakpay","arguments":{"query":"bread omelette","studentId":"tanish"}}}'

# 4. Ask the live Swiggy Genie Bot directly
curl -X POST https://team-biryani-swiggy-campus-mode.vercel.app/api/bot/chat \
  -H "Content-Type: application/json" \
  -d '{"studentId":"tanish","message":"Order bread omelette"}'
```

---

## 🔍 Deterministic-First Engine vs. Optional AI Upgrades

Zero external keys are needed to run, test, or judge every feature. Optional live AI/MCP upgrades activate seamlessly via `.env.local`:

| Capability | Zero-Key Production Default *(Always On)* | Optional Live Upgrade (`.env.local`) |
| :--- | :--- | :--- |
| **SpeakPay Hinglish Parser** | Deterministic regex/lexicon intent parser + multi-factor campus ranker | Set `GEMINI_API_KEY` → Gemini 2.5 Flash NL parsing with automatic fallback |
| **Swiggy Genie Ordering Bot** | Deterministic intent router invoking live MCP tools & backend DB | Set `GEMINI_API_KEY` → conversational Gemini synthesis over MCP tool outputs |
| **Mess Menu Upload OCR** | Structured CSV / pasted text / voice dictation parser + sample noticeboard loader | Set `GEMINI_API_KEY` → Gemini Vision OCR extraction directly from hostel noticeboard photos |
| **Swiggy Catalog & Discovery** | 30 curated campus/city restaurants, 312 menu items, 8 Scenes, 6 showtimes, 65 seeded students | Set `SWIGGY_MCP_MODE=live` → OAuth 2.1 + PKCE read-only bridge to `mcp.swiggy.com` (`LIVE_ORDERING=false` hard-locked) |
| **Data Persistence** | Atomic write-rename JSON repository (`data/campus-mode-db.json`, `/tmp` fallback on serverless) | Drop-in PostgreSQL DDL ready at [`docs/architecture/schema.sql`](docs/architecture/schema.sql) |

---

## ⚡ Quick Start (Run Locally in 30 Seconds)

**Prerequisites:** Node.js `>= 20` and `npm`. Zero API keys required.

```bash
git clone https://github.com/Tanish-Shitanshu/team-biryani-swiggy-campus-mode.git
cd team-biryani-swiggy-campus-mode
npm install
npm run dev
```

Open in your browser:
- **Executive & Judge Cockpit:** `http://localhost:3000/judge`
- **Full-Screen Student App:** `http://localhost:3000/app/home`

### Useful Commands

```bash
npm run verify   # Full CI gate: TypeScript check + 67 Vitest unit/backend tests + Next.js production build
npm run test     # Run all 67 Vitest tests across 7 test suites
npm run doctor   # Inspect local environment, DB health, and optional GEMINI / Swiggy MCP flags
npm run deck     # Rebuild 5-slide submission PDF & editable PPTX from docs/deck/deck.html
```

---

## ✅ Verification & Test Suite (67/67 Passing)

`npm run verify` validates strict TypeScript (`tsc --noEmit`), **67 automated tests across 7 suites**, and a clean Next.js 15 production build:

| Test File | Tests | What It Proves |
| :--- | :---: | :--- |
| `tests/unit/backend.test.ts` | **19** | Authoritative server-side pricing, pool subtotal clamping, mixed-mode pro-rata coupon settlement, 5★ Coin anti-farming, split reconciliation, idempotent payment capture + SHA-256 receipts, OTP auth, Mess OCR persistence, Wall PII moderation, ClubSync QR deduplication |
| `tests/unit/economics.test.ts` | **14** | Mode A & Mode B student savings and Swiggy P&L invariants across every `N = 2..6` (even at 100% Coin redemption!), reference `N = 4` math (`₹90` surplus → `19/13` Coins), mode recommender & 500-campus macro swing |
| `tests/unit/speakpay.test.ts` | **12** | Hinglish query parsing (`"2 anda paratha aur chai"`, `"kuch spicy under 150"`), 0-Coin first-time user checkout, Top-2 ranking diversity & explainability chips |
| `tests/unit/features.test.ts` | **11** | Italian ₹2500 Envelopes constraint solver (excluding biryani), value-aware dish distribution & minimum-transfer UPI Splitwise, women-only Vibe safety guard, Shuttle Outing private budget floor, ClubSync sponsor matching & JSON-RPC 2.0 MCP tools |
| `tests/unit/mess.test.ts` | **5** | Top-15 dish extraction, deterministic k-means++ Taste Tribes, targeted skip alerts (`pSkip ≥ 0.60`), zero spam for dish lovers |
| `tests/unit/pool.test.ts` | **5** | 5-factor peer relevance scoring, threshold `≥ 0.45`, daily cap of 2 pings/student & anchor exclusion |
| `tests/unit/smoke.test.ts` | **1** | Seed catalog, menu, student & club referential integrity |
| **Total** | **67 / 67** | **100% Green (`tsc --noEmit && vitest run && next build`)** |

---

## 📦 Submission Deliverables & Repository Map

| Path | Description |
| :--- | :--- |
| [`docs/deck/TEAM_BIRYANI_YourCollege.pdf`](docs/deck/TEAM_BIRYANI_YourCollege.pdf) | **5-Slide Executive Pitch Deck (PDF)** — Problem, Loophole, Novelty, Prototype Proof, Unit Economics & 90-Day Rollout |
| [`docs/deck/TEAM_BIRYANI_YourCollege.pptx`](docs/deck/TEAM_BIRYANI_YourCollege.pptx) | **Editable Native PowerPoint Deck** — 16:9 native vector charts & tables |
| [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) | **System Architecture Overview** — Component diagram, API contracts & scaling path |
| [`docs/architecture/schema.sql`](docs/architecture/schema.sql) | **Production PostgreSQL DDL** — Normalized relational schema for Swiggy-scale deployment |
| [`docs/research/SURVEY.md`](docs/research/SURVEY.md) | **Primary Campus Research Kit** — 10-question student survey, 1-hour gate observation & club interview guide |
| [`docs/video/SCRIPT.md`](docs/video/SCRIPT.md) | **Demo Walkthrough Script** — Timed shot list & narration guide |
| [`docs/screenshots/`](docs/screenshots/) | **19 Live Production Screenshots** — Desktop (Ember, Neon, Genie Bot, Judge Cockpit) + Mobile PWA |

---

## 👥 TEAM BIRYANI

Built for **Swiggy Food for Thought Challenge 2.0**:

| Member | Core Focus & Contributions |
| :--- | :--- |
| **Tanish Shitanshu** | Product Architecture, SpeakPay 4-Sec Checkout, Mess Radar & Taste Tribes, Prompt-to-Envelopes, Vibe Squads, ClubSync, Swiggy Genie Bot, Full-Stack MCP & Vercel Production Deployment |
| **Mohit** | Social Group Delivery Pooling, 5★ Peer Reorder Nudges, Closed-Loop Swiggy Campus Coins Loop & Splitwise Flows |
| **Sukhraj Singh** | Shuttle-Synced Outing AI, City Run of the Week, Value-Aware Itemized Splits, Pooled Pro-Rata Coupon Settlement & Server-Side Financial Integrity Guards (PR #1) |
| **Trishay** | Context-Aware Personalization (Weather, Local Events, Mood & Taste DNA Onboarding) & Recommendation Mechanics |

---

<div align="center">
  <sub><b>TEAM BIRYANI</b> · Swiggy Campus Mode · Live at <a href="https://team-biryani-swiggy-campus-mode.vercel.app">team-biryani-swiggy-campus-mode.vercel.app</a></sub>
</div>
