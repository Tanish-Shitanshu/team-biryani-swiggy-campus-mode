<div align="center">

# 🧡 TEAM BIRYANI — Swiggy Campus Mode

### *Students eat at the same times — but Swiggy still sends one bike per order.*
**An Add-On Inside Swiggy for College Students · Shiv Nadar University (SNU) · Swiggy Food for Thought Challenge 2.0**

[![Live Production App](https://img.shields.io/badge/Live_Demo-Vercel_Production-FC8019?style=for-the-badge&logo=vercel&logoColor=white)](https://team-biryani-swiggy-campus-mode.vercel.app)
[![Judge Cockpit](https://img.shields.io/badge/Judge_Cockpit-CFO_Sandbox_%2B_MCP_Trace-111827?style=for-the-badge&logo=databricks&logoColor=FC8019)](https://team-biryani-swiggy-campus-mode.vercel.app/judge)
[![Tests](https://img.shields.io/badge/Tests-67%2F67_Passing-1BA672?style=for-the-badge&logo=vitest&logoColor=white)](#-verification--test-suite-6767-passing)
[![API Routes](https://img.shields.io/badge/Server_APIs-36_Live_Routes-4F46E5?style=for-the-badge)](#%EF%B8%8F-full-stack-architecture--36-api-routes)
[![MCP Tools](https://img.shields.io/badge/JSON--RPC_2.0-29_MCP_Tools-7C3AED?style=for-the-badge)](#real-json-rpc-20-mcp-endpoints)

[**🚀 Launch Live App**](https://team-biryani-swiggy-campus-mode.vercel.app/app/home) · [**🎛️ Open Judge Cockpit**](https://team-biryani-swiggy-campus-mode.vercel.app/judge) · [**🏗️ Architecture & SQL DDL**](docs/architecture/ARCHITECTURE.md)

<br/>

<img src="docs/screenshots/home-desktop.png" alt="Swiggy Campus Mode — Desktop Home in Swiggy Ember Theme" width="100%" />

*A tab inside the Swiggy app, only for verified students. It helps friends order together, plan group meals, and find good food through each other — **software only, ₹0 hardware, zero fleet overhaul**, built natively on **Swiggy MCP** across Food, Dineout, and Scenes.*

</div>

---

## 🎯 Campus Insight & Primary Research Validation

On campus, everyone orders at the exact same times — right after class, after a bad mess meal, or late at night. Yet every order still goes out alone. Students pay the full fee, riders wait at the hostel gate again and again, and Swiggy loses money on solo campus drops.

### What We Found on Campus *(Primary Research — Shiv Nadar University)*

| Validation Method | Key Finding | What It Proves |
| :--- | :---: | :--- |
| **Student Survey** | **5 in 10** | Students have skipped an order specifically because of the delivery fee |
| **Concept Test** | **~1 in 2** | Would happily wait **5 minutes** to pay **₹18** instead of **₹40** |
| **Hostel Gate Watch** | **6 in 10** | Evening delivery bikes arriving at the hostel gate carry **just one order** |
| **Rider Interviews** | **Gate Wait** *(~8–12 min)* | Waiting at the hostel security desk for single handoffs is riders' biggest time loss |

> **How Primary Research Changed Our Design:** *If the upfront delivery fee is what stops students from ordering, a coupon won't fix it. So our 5-minute pool **cuts the actual fee in cash first** (Mode A: Shared Bag), and **Campus Coins come second** (Mode B: Ride Along for private orders).*

### Market Context *(Secondary Research)*

| Metric | Scale | Source |
| :--- | :---: | :--- |
| **Indian Higher-Education Students** | **45M** | AISHE 2023–24, Ministry of Education |
| **Swiggy Student Rewards Footprint** | **3,500 campuses · 3 lakh students** | Swiggy Press Release *(Aug 2025)* |
| **Swiggy Campus Streaks Reach** | **4,800+ campuses** | Swiggy *(2025)* |

> **What's Missing Today:** Existing student offers help *one person at a time* — burning margin without fixing drop density. Nothing helps friends order together.

### The Four-Sided Friction → Solved in One 5-Minute Window

| Stakeholder | Today *(4 Orders, 4 Solo Bikes)* | With Swiggy Campus Mode *(4 Orders, 1 Bike)* |
| :--- | :--- | :--- |
| **Students** | **₹40 fee** on an ₹89 bread omelette (**45% of the meal**) → skipped orders | **₹18 fee** (**-55%**) or **19/13 Campus Coins** back + 4-second SpeakPay checkout |
| **Swiggy** | **-₹2/order** (`₹40` fee in vs `₹42` rider cost; `-₹8` across 4 solo bikes) | **+₹2.30/pool** in Shared Bag (**+₹10.30** vs solo) or **+₹41.40/pool** in Ride Along |
| **Riders** | **8–12 min** gate wait per solo handoff (`₹168` total payout across 4 bikes) | **1 pickup → up to 6 drops** at the same gate (**-64% rider cost**: `₹168 → ₹60`) |
| **Restaurants** | Fragmented solo tickets & empty weekday tables | Batched demand on bad mess nights, bulk ClubSync orders & 20-student City Runs |

### Why Swiggy Should Build This

Swiggy already owns the students, restaurants, riders, and MCP layer. Students start using **Swiggy Campus Mode** daily at 18 and stay loyal to Swiggy long after college:

```
  [ NEW · AGE 18–22 ]                         [ AFTER COLLEGE ]
  Swiggy Campus Mode             ───▶            Swiggy One
  Daily pooled habit · ₹5 nudge CAC           Long-term household loyalty
  Campus Coins spent strictly in Swiggy       Food · Dineout · Instamart
```

---

## 🧩 Proposed Solution — Three Pillars + Context Brain

1. **Daily Habit — *Pool it, pay less***
   - **5-Min Delivery Pool:** Runs silently *while the kitchen cooks* (zero delay). Friends who love that kitchen get one targeted ping (`relevance ≥ 0.45`, max 2/day). Joining within 5 minutes splits the rider via **Mode A (Shared Bag)** or **Mode B (Ride Along)**.
   - **SpeakPay:** Say or type Hinglish (`"bread omelette"`, `"2 anda paratha aur chai"`, `"order my usual biryani from Melrose"`) → Best 2 ranked campus picks → straight to Razorpay UPI / PayPal checkout in 4 seconds. Works on **Day 1 with 0 Coins & 0 past orders**.
   - **Mess Radar & Taste Tribes:** Snap one photo or upload the hostel mess chart → swipe 15 repeating dishes → deterministic k-means++ clustering (*Lauki-Skippers*, *Brinjal-Skippers*) → escape alerts sent **only** to students who hate tonight's dish (`pSkip ≥ 0.60`).
2. **Group Plans — *Plan group meals, split fairly***
   - **Prompt-to-Envelopes:** Type `"Biryani nahi, Italian, ₹2,500, 4 very hungry, 2 veg"` → Swiggy MCP generates 4 budget-capped meal packs to unfold and vote on in 30 seconds.
   - **Fixed-Budget Value-Aware Split:** Hard budget cap + itemized dish allocation + minimum-transfer Splitwise UPI links & QR codes — zero chasing friends for money.
   - **Shuttle Outing AI + City Run of the Week:** Private hidden per-head budgets → 3 complete Dineout + Movie / Swiggy Scenes timelines synced to campus shuttles with a **6:15 PM `"Leave Now"` alert**. At 20 student commits, **City Run** unlocks 35% off.
3. **Social Layer — *Find food through friends***
   - **5★ Peer Reorder Cards:** `"Mohit rated this 5★"` becomes a 1-tap Campus Wall reorder card linked to a live pool. Rater earns `+5 Coins` only when a distinct peer actually places a real order (`₹5` acquisition cost, server-guarded).
   - **Vibe Squads:** Group dinners with campus peers who share your food vibe and interests — complete with a strict **women-only safety toggle** and automatic splits.
   - **ClubSync:** Matches tech & cultural college club events with food/beverage sponsors via verified student QR check-ins and clean GST invoices.

### Smart Picks Under Everything *(Context Brain)*
Inspired by **Netflix's first-day taste quiz** and **Starbucks Deep Brew**, every screen adapts dynamically across five campus signals:
- **Taste quiz on day one** *(dietary rules, spice/protein tags, mess dislikes)*
- **Local and regional dishes** *(campus favorites & nearby specialties)*
- **Weather awareness** *(e.g. something warm in winter or rainy-evening combos)*
- **Local festivals and campus events** *(hackathons, fests, cultural nights)*
- **Time of day & exam week** *(late-night study fuel, curfew-safe drops)*

### A Normal College Day, Working Live in Our App

| Time | Module | Real Campus Flow *(Try It Live on `/judge`)* |
| :---: | :--- | :--- |
| **8:05 AM** | **SpeakPay** | Tanish (0 Coins, new user) says `"bread omelette"` → 2 ranked picks → pays by UPI in 4s |
| **9:00 AM** | **Mess Radar** | Riya hates *Lauki* → gets tonight's escape alert & pool; Tanish loves Lauki → **zero spam** |
| **5:55 PM** | **Delivery Pool** | Mohit orders Melrose Biryani → 8 fans pinged → at 4 joiners fee drops **`₹40 → ₹18`** |
| **7:30 PM** | **Party Envelopes** | `"Italian, ₹2,500, 4 hungry, 2 veg"` → 4 capped packs → live group vote → itemized UPI split |
| **Saturday** | **Shuttle Outing** | Food + Movie/Scenes timed to the 7 PM shuttle + 6:15 PM alert; 20 students unlock 35% off |
| **Anytime** | **Campus Wall & Clubs** | 5★ review becomes a 1-tap reorder card (`₹5` CAC); Coding Club unlocks sponsored meals + GST |

---

## 📸 Live Product Showcase

*Every screenshot below was captured directly from the live production deployment at [`team-biryani-swiggy-campus-mode.vercel.app`](https://team-biryani-swiggy-campus-mode.vercel.app).*

### 1. Gen Z 2-Theme Vibe Switch & Live Swiggy Genie Ordering Bot

Full-screen swipe-up curtain transitions the entire application palette between **Swiggy Ember** (Classic Saffron Studio) and **Hostel Neon** (Deep Purple Drop), paired with an always-on **Swiggy Genie Bot** wired to live MCP tools.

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
  <br/><sub><b>Swiggy Genie Ordering Bot (Live MCP Agent)</b> — Say or tap <i>"Order bread omelette"</i>, <i>"High protein under 200"</i>, or <i>"What's in mess tonight?"</i> to receive live MCP-ranked food cards with 1-tap Razorpay / PayPal checkout</sub>
</div>

---

### 2. Executive & Judge Cockpit (`/judge`)

Split-screen evaluator console pairing a live interactive mobile app with a **7-step Guided Golden-Path**, **Persona & Clock Switcher**, **Live MCP JSON-RPC Trace**, **Interactive CFO Economics Sandbox**, and **Live Database & REST Explorer**.

<table>
  <tr>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge.png" alt="Judge Cockpit — Guided Demo and Persona Controls" width="100%" />
      <br/><sub><b>Demo & Guided Golden-Path</b><br/>Switch across 5 named personas, 5 clock presets, rain/exam toggles & 60 simulated campus bots</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge-cfo.png" alt="Judge Cockpit — Interactive CFO Economics Sandbox" width="100%" />
      <br/><sub><b>Interactive CFO Sandbox</b><br/>Drag campuses, adoption, pool share & Coin redemption sliders live — verified N=4 Mode A & Mode B proof</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/judge-backend.png" alt="Judge Cockpit — Live Backend and REST API Explorer" width="100%" />
      <br/><sub><b>Live Backend & Data Inspector</b><br/>Real-time DB counts, atomic write counter, one-click REST probes across all 36 routes & audit log</sub>
    </td>
  </tr>
</table>

---

### 3. Instant Ordering, Pooled Logistics & Coins Loop *(Mobile PWA)*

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
      <br/><sub><b>Mess Upload Studio</b><br/>Snap noticeboard photo (OCR), upload <code>.csv</code>, or dictate by voice → rebuilds Top-15 quiz & k-means++ tribes</sub>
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
      <br/><sub><b>Vibe Squads</b><br/>Vibe DNA quiz → Persona label → like-minded Dineout dinner groups with women-only safety toggle & auto-split</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/community.png" alt="Verified Campus Wall" width="260" />
      <br/><sub><b>Verified Campus Wall</b><br/>Moderated feed (blocks phone/PII), live Mess-Escape polls & 5★ Peer Reorder Cards (+5 Coins, server-guarded)</sub>
    </td>
    <td width="33%" align="center">
      <img src="docs/screenshots/clubs.png" alt="ClubSync Auto-Sponsored Club Meals" width="260" />
      <br/><sub><b>ClubSync · Club Sponsorships</b><br/>Tech & non-tech clubs unlock brand/restaurant meal funding via verified student QR check-ins + instant GST invoice</sub>
    </td>
  </tr>
</table>

---

## 📊 Business Impact & Surplus-Derived Unit Economics

> **Core Financial Thesis:** *When students pool, campus orders make money — even if every single Coin gets spent.*

### Cost Model *(Verified in `src/lib/domain/economics.ts`)*
- **Solo Baseline:** `₹40` delivery fee vs `₹42` rider payout → **`-₹2.00` loss per solo order** (`-₹2 × N` solo counterfactual).
- **Mode A — Shared Bag** *(1 combined bag, 1 pickup, 1 gate drop — `+₹6` rider cost per extra meal)*:
  - `RiderCost(N) = ₹42 + (N - 1) × ₹6` *(drops from `₹42/order` solo → **`₹15/order` at N=4** → **`₹12/order` at N=6**)*
  - `PerPersonFee(N) = ceil((₹40 + (N - 1) × ₹10) / N)` + pro-rata restaurant coupon share
  - `AnchorBonusCoins = min(40, round(0.10 × (N × ₹42 - RiderCost(N))))`
- **Mode B — Ride Along** *(Separate private bills, same rider trip — `+₹12` rider cost per extra drop)*:
  - `RiderCost(N) = ₹42 + (N - 1) × ₹12` *(drops from `₹42/order` solo → **`₹17/order` at N=6**)*
  - `Surplus(N) = (N - 1) × (₹42 - ₹12)` → **65%** credited as locked **Swiggy Campus Coins** (`1.5×` Anchor / `1.0×` Joiner), **35%** retained by Swiggy.

### Verified Per-Pool P&L Table (`N = 2..6`, Assumes 70% Coin Redemption)

| Pool Size (`N`) | Rider Cost / Order *(Shared / Ride)* | Mode A: Fee / Student *(Cash Saved)* | Mode B: Anchor / Joiner Coins | Mode A: Swiggy Profit *(vs Solo)* | Mode B: Swiggy Profit *(vs Solo)* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **N = 2** | `₹24 / ₹27` *(vs ₹42)* | `₹25` *(save ₹15)* | `11 / 8 Coins` | `-₹0.80` (**+₹3.20**) | `+₹12.70` (**+₹16.70**) |
| **N = 3** | `₹18 / ₹22` *(vs ₹42)* | `₹20` *(save ₹20)* | `17 / 11 Coins` | `+₹1.10` (**+₹7.10**) | `+₹26.70` (**+₹32.70**) |
| **N = 4** | **`₹15 / ₹19.5`** *(vs ₹42)* | **`₹18`** *(save ₹22)* | **`19 / 13 Coins`** | **`+₹2.30`** (**+₹10.30**) | **`+₹41.40`** (**+₹49.40**) |
| **N = 5** | `₹13.2 / ₹18` *(vs ₹42)* | `₹16` *(save ₹24)* | `21 / 14 Coins` | `+₹4.20` (**+₹14.20**) | `+₹56.10` (**+₹66.10**) |
| **N = 6** | **`₹12 / ₹17`** *(vs ₹42)* | **`₹15`** *(save ₹25)* | `22 / 15 Coins` | `+₹5.40` (**+₹17.40**) | `+₹70.10` (**+₹82.10**) |

> **Unit-Tested Invariant:** Even at **100% Coin redemption**, both Mode A and Mode B strictly beat solo delivery P&L for every `N = 2..6` (`tests/unit/economics.test.ts`).

### 500-Campus Illustrative Scale Model *(Every Number Is Adjustable Live in `/judge` CFO Sandbox)*

| Annual Metric *(8.5 Active College Months / Year)* | Illustrative Output | Underlying Assumptions |
| :--- | :---: | :--- |
| **Annual Food & Dineout GOV** | **₹391.2 Cr** | 500 campuses × 2,200 students × 30% adoption × 6 orders/mo × ₹185 AOV + 35% Dineout lift |
| **Annual Net Contribution for Swiggy** | **₹88.1 Cr** | **+₹22.35 margin swing per pooled order** · **₹0 hardware CapEx** |
| **Annual Rider Cost Saved** | **₹21.02 Cr** | 50% pooled order share at average pool size `N = 4` |
| **Locked In-App Coin Liability** | **₹4.73 Cr** | 70% expected redemption, spent strictly on Swiggy |
| **Cost of an Order from a 5★ Card** | **₹5 / order** | Earned only when a distinct peer places a real verified order |

---

## 🚀 Phased Execution Plan, Pilot Scorecard & Risk Controls

*Nothing physical to build: no lockers, no student delivery staff, no changes at restaurants. Runs strictly on what Swiggy already has — Student ID checks, Swiggy MCP, and UPI checkout.*

### 3-Phase Stage-Gated Rollout

| Phase | Horizon & Footprint | Scope & Gate Criteria |
| :--- | :--- | :--- |
| **Phase 1 · Pilot** | **Weeks 1–4 · 5 Campuses** | Colleges with dense hostels, launched with **Swiggy Campus Catalysts**. Start with Pools, SpeakPay, Mess Radar & Envelopes. |
| **Stage Gate** | **End of Week 4** | Move on **only if**: **55%+ pools fill** · **Profit beats solo** · **Under 5% mute alerts**. |
| **Phase 2 · Scale** | **Months 2–5 · Top 200 Campuses** | Add Shuttle Outings, City Runs, Vibe Squads, ClubSync sponsors & paid meal-pack slots for restaurants. |
| **Phase 3 · National** | **Months 6–12 · 3,500+ Campuses** | Every Student Rewards campus, Coins usable on Instamart, multi-day trip budgets & seamless long-term retention on **Swiggy One** after college. |

### Pilot Investment & 4-Week Scorecard

<table>
  <tr>
    <td width="50%" valign="top">
      <b>4-Week Pilot Targets</b>
      <ul>
        <li><b>Pools with 2+ students:</b> <code>≥ 55%</code></li>
        <li><b>More orders per student / month:</b> <code>+35–50%</code></li>
        <li><b>Students who tap the mess alert:</b> <code>≥ 18%</code></li>
        <li><b>Coins that actually get used:</b> <code>65–75%</code></li>
        <li><b>Students who mute our alerts:</b> <code>&lt; 5%</code></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <b>What the Pilot Needs: ₹14–18 L Total</b>
      <ul>
        <li><b>6 engineers, 1 PM, 1 designer</b> for a 6-week MVP sprint</li>
        <li><b>₹3–4 L</b> to fund the first Coins · <b>₹0 hardware cost</b></li>
        <li>Reuses existing <b>Student Rewards ID</b> verification</li>
        <li>Reuses existing <b>Swiggy MCP</b> (Food, Dineout, Scenes)</li>
        <li>Reuses existing <b>cart, UPI intent & Campus Catalysts</b></li>
      </ul>
    </td>
  </tr>
</table>

### Built-In Risk Controls *(Enforced Directly in Code)*

| Risk | How Swiggy Campus Mode Handles It |
| :--- | :--- |
| **Pools don't fill** | Start in crowded hostels. The 5-minute window runs *while the kitchen cooks* — if no one joins, the order goes out normally with **zero delay**. |
| **Too many notifications** | Opt-in only, 5-factor relevance score `≥ 0.45`, strict **max 2 pings/day**, none late at night (`23:00–07:00`). |
| **People gaming Coins** | Hard **40 Coins/day** cap, **20% max off a bill**, and server-side guards crediting nudge rewards only from real, separate accounts. |
| **Safety & privacy** | Verified college IDs only, hidden private budgets, names shown to friends only, strict women-only Vibe toggle & PII-blocking moderated Wall (`422`). |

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

### Complete Backend API Surface *(36 Live Server Routes)*

| Domain | Endpoints | Key Server-Side Guarantees |
| :--- | :--- | :--- |
| **MCP Servers (2)** | `POST /api/mcp/swiggy` *(15 tools)* · `POST /api/mcp/campus` *(14 tools)* | Spec-compliant JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`); optional read-only OAuth 2.1 live Swiggy MCP bridge (`LIVE_ORDERING=false` hard-locked) |
| **Auth & Students (4)** | `/api/auth/send-otp` · `/api/auth/verify-otp` · `/api/auth/register` · `/api/students/[id]/taste` | Stateless HMAC-signed `otpToken` for serverless Vercel stability; collaborative live student onboarding |
| **Payments (3)** | `/api/payments` · `/api/payments/create-intent` · `/api/payments/[id]/confirm` | Server-managed Payment Intents (`razorpay_upi`, `paypal_sandbox`, `card_mock`), idempotent capture, context ref linkage, SHA-256 receipts & unknown-ID rejection |
| **Delivery Pools (3)** | `/api/pools` · `/api/pools/[id]/join` · `/api/pools/[id]/close` | 5-factor candidate scoring, clamped subtotals, mixed-mode per-participant settlement, pro-rata coupon shares & surplus Coin credit |
| **Orders, Splits & Wallet (4)** | `/api/orders` · `/api/splits` · `/api/splits/[id]/settle` · `/api/wallet/[studentId]` | Authoritative server-side menu pricing, daily 40-Coin earn cap, 20% redemption guard, strict split-sum reconciliation & server-side 5★ Coin anti-farming |
| **Mess Radar & Tribes (3)** | `/api/mess` · `/api/mess/rate` · `/api/mess/upload` | Photo OCR / CSV / voice menu ingestion, deterministic k-means++ Taste Tribe clustering & personalized `pSkip` digest |
| **Vibe, Wall & Clubs (7)** | `/api/vibe` · `/api/vibe/profile` · `/api/vibe/groups/[id]/join` · `/api/vibe/groups/[id]/book` · `/api/wall` · `/api/wall/[id]/interact` · `/api/clubs/[id]/checkin` | Menu-derived Dineout per-head cost estimation, women-only safety guard, PII-blocking Wall moderation (`422`), duplicate-safe QR check-ins |
| **Outings & City Runs (2)** | `/api/outings` · `/api/city-runs/[id]/commit` | Private budget floor enforcement, 15-min return shuttle buffer & 20-student City Run deal unlock |
| **Bot, AI, Catalog & Ops (8)** | `/api/bot/chat` · `/api/ai/[task]` · `/api/catalog` · `/api/weather` · `/api/analytics` · `/api/state` · `/api/state/reset` · `/api/health` | Live Swiggy Genie Bot tool routing, optional Gemini AI upgrades, admin-guarded `/api/state/reset`, live DB analytics & audit trail |

### Real JSON-RPC 2.0 MCP Endpoints

Test the live production server directly from your terminal:

```bash
# 1. Health check (36 routes, 29 MCP tools, live DB row counts)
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

Zero external keys are required to run, test, or evaluate any screen. Optional live AI/MCP upgrades activate seamlessly via `.env.local`:

| Capability | Zero-Key Production Default *(Always On)* | Optional Live Upgrade (`.env.local`) |
| :--- | :--- | :--- |
| **SpeakPay Hinglish Parser** | Deterministic regex/lexicon intent parser + multi-factor campus ranker | `GEMINI_API_KEY` → Gemini 2.5 Flash NL parsing with automatic fallback |
| **Swiggy Genie Ordering Bot** | Deterministic intent router invoking live MCP tools & backend DB | `GEMINI_API_KEY` → conversational Gemini synthesis over MCP tool outputs |
| **Mess Menu Upload OCR** | Structured CSV / pasted text / voice dictation parser + sample noticeboard loader | `GEMINI_API_KEY` → Gemini Vision OCR extraction directly from noticeboard photos |
| **Swiggy Catalog & Discovery** | 30 curated campus/city restaurants, 312 menu items, 8 Scenes, 6 showtimes, 65 students | `SWIGGY_MCP_MODE=live` → OAuth 2.1 + PKCE read-only bridge to `mcp.swiggy.com` (`LIVE_ORDERING=false` hard-locked) |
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

```bash
npm run verify   # Full CI gate: TypeScript check + 67 Vitest tests + Next.js production build
npm run test     # Run all 67 Vitest tests across 7 suites
npm run doctor   # Inspect environment, DB readiness & optional GEMINI / Swiggy MCP flags
```

---

## ✅ Verification & Test Suite (67/67 Passing)

`npm run verify` enforces strict TypeScript (`tsc --noEmit`), **67 automated tests across 7 suites**, and a clean Next.js 15 production build:

| Test Suite | Tests | Coverage |
| :--- | :---: | :--- |
| `tests/unit/backend.test.ts` | **19** | Authoritative server-side pricing, pool subtotal clamping, mixed-mode pro-rata coupon settlement, 5★ Coin anti-farming, split reconciliation, idempotent payment capture + SHA-256 receipts, OTP auth, Mess OCR persistence, Wall PII moderation, ClubSync QR deduplication |
| `tests/unit/economics.test.ts` | **14** | Mode A & Mode B student savings and Swiggy P&L invariants across every `N = 2..6` (even at 100% Coin redemption!), reference `N = 4` math (`₹90` surplus → `19/13` Coins), mode recommender & 500-campus macro swing |
| `tests/unit/speakpay.test.ts` | **12** | Hinglish query parsing (`"2 anda paratha aur chai"`, `"kuch spicy under 150"`), 0-Coin first-time user checkout, Top-2 ranking diversity & explainability chips |
| `tests/unit/features.test.ts` | **11** | Italian ₹2500 Envelopes constraint solver (excluding biryani), value-aware dish distribution & minimum-transfer UPI Splitwise, women-only Vibe safety guard, Shuttle Outing private budget floor, ClubSync sponsor matching & JSON-RPC 2.0 MCP tools |
| `tests/unit/mess.test.ts` | **5** | Top-15 dish extraction, deterministic k-means++ Taste Tribes, targeted skip alerts (`pSkip ≥ 0.60`) & zero spam for dish lovers |
| `tests/unit/pool.test.ts` | **5** | 5-factor peer relevance scoring, threshold `≥ 0.45`, daily cap of 2 pings/student & anchor exclusion |
| `tests/unit/smoke.test.ts` | **1** | Seed catalog, menu, student & club referential integrity |
| **Total** | **67 / 67** | **100% Green (`tsc --noEmit && vitest run && next build`)** |

---

## 📦 Clean Repository Map

| Path | Description |
| :--- | :--- |
| [`docs/architecture/ARCHITECTURE.md`](docs/architecture/ARCHITECTURE.md) | **System Architecture Overview** — Component diagram, all 36 API contracts & security hardening |
| [`docs/architecture/schema.sql`](docs/architecture/schema.sql) | **Production PostgreSQL DDL** — Normalized relational schema for Swiggy-scale deployment |
| [`docs/screenshots/`](docs/screenshots/) | **19 Live Production Screenshots** — Desktop (Ember, Neon, Genie Bot, Judge Cockpit) + Mobile PWA |
| [`src/`](src/) | **Full-Stack Next.js 15 App** — 19 UI routes, 36 API routes, 14 domain engines & atomic DB repository |
| [`tests/unit/`](tests/unit/) | **Automated Verification Suite** — 7 test files, 67/67 passing assertions |

---

## 👥 TEAM BIRYANI — Shiv Nadar University (SNU)

Built for **Swiggy Food for Thought Challenge 2.0**:

| Member | Role & Core Ownership |
| :--- | :--- |
| **Tanish Shitanshu** *(Team Lead)* | SpeakPay, Mess Radar & Taste Tribes, Prompt-to-Envelopes, Campus Wall, Full-Stack MCP Architecture & Live Production Deployment |
| **Sai Mohit Kotta** | 5-Min Delivery Pool, 5★ Peer Reorder Nudges, Closed-Loop Campus Coins & Split Ledger |
| **Sukhraj Singh Nandhra** | Shuttle Outing AI, City Run of the Week, Value-Aware Splits, Pro-Rata Pool Settlement & Server-Side Financial Guards (PR #1) |
| **Trishay Kaul** | Context Brain (Taste DNA, Regional Dishes, Weather, Festivals & Exam Week) |

---

<div align="center">
  <sub><b>TEAM BIRYANI · Shiv Nadar University</b> · Swiggy Campus Mode · Live at <a href="https://team-biryani-swiggy-campus-mode.vercel.app">team-biryani-swiggy-campus-mode.vercel.app</a></sub>
</div>
