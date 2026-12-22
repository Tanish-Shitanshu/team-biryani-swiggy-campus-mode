# Architecture & Full-Stack System Design — TEAM BIRYANI (Shiv Nadar University)

## 1. End-to-End Stack Overview

```mermaid
flowchart LR
  UI["Mobile PWA + Desktop Studio + Judge Cockpit<br/>(Next.js 15 App Router · React 19 · Tailwind v4 · 19 Routes)"]
  Store["Optimistic State & Multi-Tab Sync<br/>(Zustand + BroadcastChannel)"]
  REST["Zod-Validated REST APIs (34 Routes)<br/>Auth · Payments · Pools · Orders · Splits · Mess · Vibe · Wall · Clubs · Outings · Bot"]
  MCP["JSON-RPC 2.0 MCP Layer (2 Routes)<br/>/api/mcp/swiggy (15 tools) · /api/mcp/campus (14 tools)"]
  Domain["14 Deterministic Domain Engines<br/>SpeakPay · Economics · Pool · Mess/Tribes · Envelopes · Split · Outing · Vibe · Clubs · Pricing"]
  DB[("Persistent Atomic Database<br/>src/lib/db/repository.ts → data/campus-mode-db.json<br/>(Production PostgreSQL DDL: docs/architecture/schema.sql)")]

  UI --> Store
  Store -->|write-through sync| REST
  UI --> MCP
  REST --> Domain
  MCP --> Domain
  REST --> DB
  MCP --> DB
```

## 2. Backend API Surface (36 Live Server Routes)

### JSON-RPC 2.0 MCP Servers (2 Routes · 29 Tools)
| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/mcp/swiggy` | `GET`, `POST` | 15 mirrored Swiggy MCP tools (`search_restaurants`, `search_menu`, `book_table`, `search_scenes`, etc.) with optional OAuth 2.1 read-only live mode (`LIVE_ORDERING=false` hard-locked) |
| `/api/mcp/campus` | `GET`, `POST` | 14 Campus Mode extension tools (`rank_speakpay`, `score_pool_candidates`, `build_envelopes`, `predict_mess_skips`, `plan_shuttle_outing`, etc.) |

### Auth, Payments & Core Commerce REST APIs (14 Routes)
| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/auth/send-otp` | `POST` | Issue stateless HMAC-signed sandbox `+91` OTP token |
| `/api/auth/verify-otp` | `POST` | Verify OTP signature & code for collaborative student login |
| `/api/auth/register` | `POST` | Persist newly onboarded student profile, hostel & Taste DNA |
| `/api/students/[id]/taste` | `POST` | Update student Taste DNA / dietary preferences |
| `/api/payments` | `GET` | List persisted payment intents & SHA-256 receipts |
| `/api/payments/create-intent` | `POST` | Create server-side Payment Intent (`razorpay_upi`, `paypal_sandbox`, `card_mock`) with context ref |
| `/api/payments/[id]/confirm` | `POST` | Idempotent capture / simulated failure + SHA-256 receipt; rejects unknown IDs |
| `/api/pools` | `GET`, `POST` | List Delivery Pools; open pool + score & persist 5-factor targeted notifications |
| `/api/pools/[id]/join` | `POST` | Join pool in Mode A (*Shared Bag*) or Mode B (*Ride Along*) with server subtotal clamping |
| `/api/pools/[id]/close` | `POST` | Mixed-mode per-participant settlement, pro-rata coupon shares & surplus Coin credit |
| `/api/orders` | `GET`, `POST` | Persistent order history; authoritative menu pricing, delivery fee & 20% Coin cap guards |
| `/api/splits` | `GET`, `POST` | Persist value-aware itemized/equal Splitwise ledgers with strict sum reconciliation |
| `/api/splits/[id]/settle` | `POST` | Toggle settlement status per transfer |
| `/api/wallet/[studentId]` | `GET` | Authoritative Coin balance, daily 40-Coin cap usage & surplus formula ledger |

### Mess Radar, Social Graph, Outings & Platform APIs (20 Routes)
| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/mess` | `GET` | 30-day mess menu, Top-15 dishes, Taste Tribes & personalized `pSkip ≥ 0.60` alerts |
| `/api/mess/rate` | `POST` | Persist student dish rating (`love` / `ok` / `skip`) & recompute k-means++ Taste Tribes |
| `/api/mess/upload` | `POST` | Ingest noticeboard photo (OCR), `.csv`, pasted text or voice menu & rebuild Taste Quiz |
| `/api/vibe` | `GET` | Persona label, ranked like-minded campus matches & suggested Dineout squads |
| `/api/vibe/profile` | `POST` | Save Vibe DNA quiz responses & recompute campus compatibility |
| `/api/vibe/groups/[id]/join` | `POST` | Join/leave Vibe Squad with strict women-only safety enforcement |
| `/api/vibe/groups/[id]/book` | `POST` | Book Dineout table + create menu-derived itemized Splitwise ledger |
| `/api/wall` | `GET`, `POST` | Campus Wall feed, polls & 5★ Peer Reorder Cards; PII/phone moderation (`422` on violations) |
| `/api/wall/[id]/interact` | `POST` | Likes, moderated comments, poll votes & server-guarded 5★ reorder Coin conversions |
| `/api/clubs/[id]/checkin` | `POST` | Duplicate-safe ClubSync QR check-in counter for auto-sponsored club meals |
| `/api/outings` | `GET`, `POST` | Shuttle-synced Dineout + Movie / Swiggy Scenes outing planner & bookings |
| `/api/city-runs/[id]/commit` | `POST` | Toggle student commitment toward 20-student City Run of the Week deal unlock |
| `/api/bot/chat` | `POST` | Live Swiggy Genie Bot invoking MCP tools + optional Gemini synthesis |
| `/api/ai/[task]` | `POST` | Optional Gemini 2.5 Flash upgrade route with keyless deterministic fallback |
| `/api/catalog` | `GET` | 30 restaurants, 312 menu items, coupons, 8 Scenes, 6 showtimes, shuttle, clubs & City Runs |
| `/api/weather` | `GET` | Live / fallback campus weather context |
| `/api/analytics` | `GET` | Live persisted GOV, Coin liability, rider surplus & audit log for `/judge` |
| `/api/state` | `GET` | Full hydrated workspace state snapshot |
| `/api/state/reset` | `POST` | Admin-guarded deterministic seed reset (`x-reset-token` / `DEMO_RESET_TOKEN`) |
| `/api/health` | `GET` | Service status, MCP tool counts, DB engine & row counts |

## 3. Data Layer & Security Hardening
- **Prototype runtime:** Atomic write-rename JSON repository (`src/lib/db/repository.ts`) stored at `data/campus-mode-db.json` (auto-falls back to OS temp dir on read-only serverless hosts like Vercel).
- **Production Swiggy scale:** Normalized relational DDL ready at [schema.sql](schema.sql) for PostgreSQL / Aurora drop-in migration.
- **Financial & safety integrity:** Zod input validation on every write route, authoritative server-side menu pricing, pro-rata pooled coupon accounting, value-aware split reconciliation, server-side 5★ Coin anti-farming & daily earn caps, idempotent SHA-256 payment receipts, stateless HMAC OTP tokens, PII-blocking moderation, and immutable `auditLog` trail.
