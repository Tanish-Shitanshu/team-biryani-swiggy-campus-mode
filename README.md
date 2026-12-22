# TEAM BIRYANI — Swiggy Campus Mode

> **Swiggy Food for Thought Challenge 2.0** · Target: **Rank 1**  
> *"What should Swiggy build next for India's college students?"*  
> **Live App & Judge Cockpit:** https://team-biryani-swiggy-campus-mode.vercel.app

**Swiggy Campus Mode** is the missing 4-year college counterpart to Swiggy **DeskEats** — built natively on **Swiggy MCP** with **zero hardware CapEx** and **zero fleet overhaul**. It transforms Swiggy from a transactional coupon app into India's daily campus food companion across **Food Delivery, Dineout, and Scenes**.

---

## Core Modules (100% Keyless Demo Ready)

1. **SpeakPay (4-Sec Voice/Text → Best 2 Options → Direct UPI Pay):** Hinglish-aware (`"bread omelette"`, `"2 anda paratha aur chai"`, `"order my usual roll from Melrose"`). Works for **first-time users with 0 past orders and 0 Swiggy Coins**.
2. **Live Campus Delivery Pool (Surplus-Derived, Non-Arbitrary Economics):**
   - Relevance-targeted pings (5-factor score: affinity, live intent, Taste Tribe, time habit, mutual friend; cap 2 pings/day).
   - **Mode A (Shared Bag):** Direct delivery fee split + pro-rata coupon unlock + Anchor starter bonus Coins.
   - **Mode B (Ride Along):** Separate private invoice on the same rider trip; 65% of real rider logistics surplus paid as locked **Swiggy Campus Coins** (weighted 1.5× Anchor / 1.0× Joiner). Unit tests prove Swiggy strictly beats solo P&L for every `N = 2..6`, even at 100% Coin redemption!
3. **Mess Radar & Taste Tribes:** Upload monthly mess menu (CSV/paste/sample + editable grid) → auto-generates a **15-dish Love / OK / Skip swipe quiz** → deterministic k-means++ **Taste Tribes** (*Lauki-Skippers*, *Brinjal-Skippers*) → personalized advance skip alerts ONLY to matching skip tribes (`pSkip ≥ 0.60`).
4. **Prompt-to-Envelopes + Fixed-Budget Splitwise:** Natural Hinglish prompt (`"Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg"`) → 4 clickable budget-capped Meal Envelopes → 20–60s group vote → minimum-transfer Splitwise UPI deep links & QR codes.
5. **Campus Community Hub:** Verified **Campus Wall** (posts, polls, 5★ Peer Reorder Cards with conversion Coins), improved **Vibe Squads** (Vibe DNA quiz → Persona label → like-minded Dineout dinner groups with women-only safety toggle), and **ClubSync** (auto-sponsored tech/non-tech club meals + QR check-in + GST invoice).
6. **Shuttle-Synced Outing Planner + City Run of the Week:** Private per-head budgets → 3 complete Food + Swiggy Scenes / Movie Slot timelines synced to outskirts campus shuttles + `"Leave Now"` alert at 6:15 PM for the 7:00 PM shuttle!
7. **Executive & Judge Cockpit (`/judge`):** Live mobile preview, real-time **MCP Trace Inspector**, Persona Switcher, Simulated Clock Presets, interactive **CFO Economics Sandbox**, Partner Demand Forecast, and Guided Golden-Path Autoplay.

---

## Quick Start (Zero API Keys Required)

```bash
npm install
npm run dev
```

Open:
- **Judge & Executive Console (recommended):** http://localhost:3000/judge
- **Standalone Mobile App:** http://localhost:3000/app/home

Verify TypeScript, 67 unit & backend tests, and production build:
```bash
npm run verify
```

Check environment & optional upgrade status:
```bash
npm run doctor
```

---

## Real JSON-RPC 2.0 Swiggy MCP + Campus MCP Endpoints

Both endpoints are stateless, spec-compliant JSON-RPC 2.0 MCP servers:
- `POST /api/mcp/swiggy` — 15 mirrored Swiggy Builders Club tools (`search_restaurants`, `search_menu`, `book_table`, `search_scenes`, etc.)
- `POST /api/mcp/campus` — 14 new Campus Mode extension tools (`rank_speakpay`, `score_pool_candidates`, `build_envelopes`, `predict_mess_skips`, `plan_shuttle_outing`, etc.)

```bash
# List Swiggy MCP tools
curl -X POST http://localhost:3000/api/mcp/swiggy \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# Call Campus MCP SpeakPay ranker
curl -X POST http://localhost:3000/api/mcp/campus \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"rank_speakpay","arguments":{"query":"bread omelette","studentId":"tanish"}}}'
```

---

## Optional Environment Upgrades (`.env.local`)
Copy `.env.example` → `.env.local` only if you want optional live upgrades:
- `GEMINI_API_KEY` — Upgrades Hinglish parsing, Mess Menu Vision OCR, moderation & persona labels.
- `SWIGGY_MCP_MODE=live` — Connects read-only discovery to `mcp.swiggy.com` via OAuth 2.1 + PKCE (`LIVE_ORDERING=false` hard-locked).

---

## Repository & Submission Assets
- `docs/deck/TEAM_BIRYANI_YourCollege.pdf` & `.pptx` — Strict 5-slide submission deck (regenerated via `npm run deck`)
- `docs/architecture/ARCHITECTURE.md` & `schema.sql` — Full-stack architecture diagram & PostgreSQL DDL
- `docs/video/SCRIPT.md` — 90–120s demo video narration & shot list
- `docs/research/` — 10-question primary survey, 1-hour gate audit & interview guides

Built by **TEAM BIRYANI** — Tanish Shitanshu, Mohit, Sukhraj & Trishay.
