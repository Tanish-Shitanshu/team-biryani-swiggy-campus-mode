# Architecture & Full-Stack System Design — TEAM BIRYANI (Swiggy Campus Mode)

## 1. End-to-End Stack Overview

```mermaid
flowchart LR
  UI["Mobile PWA UI + Judge Console<br/>(Next.js 15 App Router · React 19 · Tailwind v4)"]
  Store["Optimistic State & Multi-Tab Sync<br/>(Zustand + BroadcastChannel)"]
  REST["REST Backend API (12 routes)<br/>/api/{health,catalog,pools,orders,wallet,wall,mess,analytics,state/reset}"]
  MCP["JSON-RPC 2.0 MCP Layer<br/>/api/mcp/swiggy (15 tools) · /api/mcp/campus (14 tools)"]
  Domain["Deterministic Domain Engines (13 modules)<br/>SpeakPay · Economics · Pool · Mess/Tribes · Envelopes · Split · Outing · Vibe · Clubs"]
  DB[("Persistent Atomic Database<br/>src/lib/db/repository.ts → data/campus-mode-db.json<br/>(PostgreSQL DDL: docs/architecture/schema.sql)")]

  UI --> Store
  Store -->|write-through sync| REST
  UI --> MCP
  REST --> Domain
  MCP --> Domain
  REST --> DB
  MCP --> DB
```

## 2. Backend API Surface (16 Server Routes Total)

### REST Backend API (Zod-Validated, Persistent DB)
| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/health` | `GET` | Service status, MCP tool counts, DB engine & row counts |
| `/api/catalog` | `GET` | Restaurants, menus (`?area=&q=&veg=`), coupons, Scenes, movies, shuttle, clubs, City Runs |
| `/api/pools` | `GET`, `POST` | List Delivery Pools; open new pool + score & persist targeted notifications |
| `/api/pools/[id]/join` | `POST` | Join pool in Mode A (*Shared Bag*) or Mode B (*Ride Along*) |
| `/api/pools/[id]/close` | `POST` | Transactional settlement + surplus-derived Swiggy Campus Coins credit |
| `/api/orders` | `GET`, `POST` | Persistent order history; server-side bill recomputation + Coin cap guard |
| `/api/wallet/[studentId]` | `GET` | Authoritative Coin balance, daily cap usage, formula ledger |
| `/api/wall` | `GET`, `POST` | Campus Wall feed; server-side content moderation (`422` on violations) |
| `/api/mess` | `GET` | 30-day mess menu, Top-15 dishes, Taste Tribes, personalized skip alerts |
| `/api/mess/rate` | `POST` | Persist student dish rating & recompute k-means Taste Tribes |
| `/api/analytics` | `GET` | Live persisted GOV, Coin liability, rider surplus, audit log for `/judge` |
| `/api/state/reset` | `POST` | Reset runtime DB cleanly to deterministic seed state |

### JSON-RPC 2.0 MCP & Support Routes
| Endpoint | Methods | Purpose |
|---|---|---|
| `/api/mcp/swiggy` | `GET`, `POST` | 15 simulated Swiggy MCP tools (with OAuth live read-only adapter flag) |
| `/api/mcp/campus` | `GET`, `POST` | 14 Campus Mode MCP tools (SpeakPay, Pools, Mess, Envelopes, Vibe, Outing, Clubs) |
| `/api/weather` | `GET` | Live/fallback campus weather context |
| `/api/ai/[task]` | `POST` | Optional Gemini upgrade route with keyless rule-based fallback |

## 3. Data Layer & Production Migration Path
- **Prototype runtime:** Atomic write-rename JSON repository (`src/lib/db/repository.ts`) stored at `data/campus-mode-db.json` (auto-falls back to OS temp dir on read-only serverless hosts). Zero external DB required to boot or judge.
- **Production Swiggy scale:** Exact normalized relational DDL ready at [schema.sql](file:///Users/tanishshitanshu/Desktop/project_Swiggy/docs/architecture/schema.sql) for PostgreSQL / Aurora / Supabase drop-in migration.
- **Security & integrity:** Zod input validation on every write route, authoritative server-side order pricing, anti-gaming daily Coin caps, content moderation blocking PII/phone numbers, and immutable `auditLog` trail.
