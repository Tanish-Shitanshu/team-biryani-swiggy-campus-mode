# FINAL POLISH & GAP-CLOSURE EXECUTION PLAN — TEAM BIRYANI (Swiggy Campus Mode)

> **Target:** Rank 1 — Swiggy Food for Thought Challenge 2.0  
> **Prepared for:** Autonomous execution by Gemini Helium (Medium)  
> **Rule:** Zero breaking regressions (`npm run verify` must pass with ≥60 tests, all existing MCP/REST APIs preserved, strict Git authorship `Tanish Shitanshu <tanish.shitanshu@gmail.com>`, zero AI attribution in commits/code/UI).

---

## 0. EXECUTIVE AUDIT — 9 REAL LOOPHOLES CAUGHT IN CODE

| # | Loophole Found in Current Code | Exact Files Affected | Complete Fix |
|---|---|---|---|
| **1** | **Mess Menu Upload buried & missing Photo/Camera OCR:** `/app/mess/onboard` is a 3-line redirect; upload hidden in Tab 4 CSV box; no image/camera `<input type="file">`; `POST /api/ai/ocr` ignores images; uploaded menus aren't saved to DB. | `src/app/app/mess/page.tsx`, `src/app/app/mess/onboard/page.tsx`, `src/app/api/ai/[task]/route.ts`, `src/app/api/mess/upload/route.ts` | Prominent top **`Upload Mess Chart (Photo / CSV)`** CTA on `/app/mess`, real Photo/Camera + CSV/TXT + Voice upload dropzone with image preview & animated OCR scan (Gemini Vision if key present, smart structured fallback offline), persisted via `POST /api/mess/upload`, immediately launching the Top-15 Swipe Quiz! |
| **2** | **No Mobile OTP Login / New Student Onboarding:** Users can only pick 5 preset personas; teammates cannot register themselves like real Swiggy. | `src/app/app/login/page.tsx`, `src/app/api/auth/{send-otp,verify-otp,register}/route.ts`, `src/lib/db/repository.ts`, `src/components/ui/MobileShell.tsx` | Real Swiggy-style **Mobile Number + Sandbox 6-digit OTP** login & 2-step **New Student Signup** (Name, `.edu`/college email, Dept, Hostel, Drop Zone, Veg/Egg/Non-Veg, UPI VPA, quick Vibe interests) persisted in `db.students` so new users join live Pools, Vibe Squads, and Campus Wall collaboratively! |
| **3** | **Vibe Switch has 4 cluttered themes, no full-screen swipe-up wipe, & incomplete dark styling:** Hardcoded `bg-[#FFF5EC]`, `bg-[#F5F6F8]`, `bg-[#E9F9F1]` across sub-pages look broken in dark mode. | `src/app/globals.css`, `src/components/ui/VibeThemeButton.tsx`, `src/app/app/home/page.tsx`, `src/components/ui/MobileShell.tsx` | Strip down to **ONLY 2 signature themes: `Swiggy Ember` ↔ `Hostel Neon` (deep ink + vivid purple/violet + electric accent)**. Add a **full-screen bottom-to-top liquid curtain swipe-up overlay animation** (`650ms`) on toggle, and complete CSS dark-mode overrides so **100% of every screen** transforms cleanly! |
| **4** | **Speech-to-Text missing everywhere outside SpeakPay:** Envelopes, Mess Radar, Swiggy Bot, Campus Wall, and Outing Planner lack voice input. | `src/components/ui/VoiceInputButton.tsx`, `envelopes/page.tsx`, `mess/page.tsx`, `SwiggyBotDrawer.tsx`, `community/page.tsx`, `outing/page.tsx`, `speakpay/page.tsx` | Build one reusable `VoiceInputButton` (`en-IN` Web Speech API + live listening wave + graceful click-to-sample fallback if mic blocked) and wire into all 6 screens! |
| **5** | **Unwired Payment Checkout on 5★ Reorder Cards, Pools, Envelopes & Splits:** Reorder cards didn't open checkout; Pool joins never hit `POST /api/pools/[id]/join`; Split `Pay UPI` link did nothing on laptop! | `community/page.tsx`, `pool/[id]/page.tsx`, `envelopes/page.tsx`, `split/[id]/page.tsx`, `src/app/api/splits/**` | Wire `PaymentCheckoutModal` (Razorpay UPI / PayPal Sandbox / Card) into 5★ Reorder Cards, Pool Anchor/Join checkout, Envelope Winner checkout, and Split Ledger **"Pay Now (Sandbox)"** button (persisting `settled: true` via `POST /api/splits/[id]/settle`)! |
| **6** | **Secondary interactions not persisted to DB:** Wall likes/comments/poll votes, Club QR check-ins, Taste DNA saves, and Split ledgers only lived in local Zustand. | `src/app/api/wall/[id]/interact/route.ts`, `src/app/api/clubs/[id]/checkin/route.ts`, `src/app/api/students/[id]/taste/route.ts`, `src/app/api/splits/route.ts` | Add clean Zod-validated REST persistence for all 4 + wire `window.print()` on ClubSync GST Invoice + add **Create Poll** toggle in Campus Wall composer! |
| **7** | **`GET /api/state` missing newly registered users, uploaded mess menu, splits & clubs:** Reloading or opening on a 2nd phone didn't pull new users or uploaded mess charts. | `src/app/api/state/route.ts`, `src/store/useAppStore.ts` | Return `students`, `messMenu`, `splits`, `clubs`, `vibeGroups`, `payments` from `GET /api/state` and hydrate cleanly on mount! |
| **8** | **UI Polish & Visual Consistency Across Sub-Pages:** Ensure zero leftover cartoon emojis (`🍽️`, `🪙`) where crisp Lucide icons or Nano Banana photos belong; make `/app/plan`, `/app/envelopes`, `/app/outing`, `/app/clubs`, `/app/community` look as studio-grade as `/app/home`. | `mess/page.tsx`, `wallet/page.tsx`, `envelopes/page.tsx`, `outing/page.tsx`, `plan/page.tsx`, `clubs/page.tsx` | Upgrade with Nano Banana `FoodArtwork` thumbnails, clean theme-reactive cards (`var(--v-surface)`, `var(--v-line)`), and crisp dark-mode contrast. |
| **9** | **Test Coverage & Demo Readiness:** Verify every new auth, OCR upload, payment, split, wall interaction, and club check-in endpoint via unit + live HTTP E2E tests. | `tests/unit/backend.test.ts`, `docs/screenshots/`, `docs/deck/TEAM_BIRYANI_YourCollege.pdf` | Expand `backend.test.ts` to ≥60 total passing tests, verify `npm run verify`, restart port `3100`, visually inspect Ember + Hostel Neon screenshots, rebuild 5-slide deck, commit & push! |

---

## 1. EXACT IMPLEMENTATION SPECIFICATION (EXECUTE IN ORDER)

### Step 1 — 2-Theme System (`Swiggy Ember` ↔ `Hostel Neon`) + Full-Screen Swipe-Up Curtain
1. **`src/app/globals.css`:**
   - Keep **ONLY two theme definitions**:
     - `:root, [data-vibe-theme="ember"]` (also alias `[data-vibe-theme="swiggy"]` to `ember` for backwards compat) — crisp warm studio ivory `#F6F4F0`, `#FFFFFF` cards, obsidian `#111216` ink, Swiggy `#FC8019` accent.
     - `[data-vibe-theme="neon"]` (also alias `acid` → `neon`) — **Hostel Neon**: deep midnight violet-ink `#090714`, card surface `#131026`, elevated surface `#1C1736`, crisp hairline `#342862`, primary glowing violet `#A855F7` + Swiggy electric tangerine `#FF6B2C` + neon mint `#22D3EE` highlights, `#F8FAFC` ink!
   - Add **comprehensive `[data-vibe-theme="neon"]` dark-surface overrides** so EVERY legacy Tailwind utility across ALL 16 screens adapts cleanly (`bg-white`, `bg-[#F5F6F8]`, `bg-[#FFF5EC]`, `bg-[#FFF4E8]`, `bg-[#FFF1E3]`, `bg-[#FFF6EC]`, `bg-[#FFF7F0]`, `bg-[#E9F9F1]`, `bg-[#E6FAF1]`, `bg-[#EEF2FF]`, `text-[#1B1E24]`, `text-[#17181E]`, `text-[#3D4152]`, `text-[#3A3D4D]`, `text-[#686B78]`, `border-[#E9E9EB]`, `border-[#FFDAB8]`, `border-[#EFE1D3]`, inputs & selects!). **Test visually so ZERO bright white boxes or dark-on-dark unreadable text exist in Hostel Neon!**
   - Add **`@keyframes theme-curtain-swipe`** (`0% { transform: translateY(105%); border-radius: 36% 36% 0 0; } 42% { transform: translateY(0%); border-radius: 0; } 60% { transform: translateY(0%); opacity: 1; } 100% { transform: translateY(-105%); opacity: 0.92; }`) — full-viewport liquid curtain that sweeps **bottom → top** in `720ms`, flipping `document.documentElement.dataset.vibeTheme` cleanly at `310ms` while the curtain covers the screen!
2. **`src/components/ui/VibeThemeButton.tsx`:**
   - Simplify strictly to **2 modes**: `ember` (*Swiggy Ember*) and `neon` (*Hostel Neon — Purple Drop*).
   - Clicking the single sleek pill toggle button (no dropdown needed — 1 click instant toggle!) spawns the full-screen swipe-up curtain portal (`fixed inset-0 z-[200] pointer-events-none`) colored in the target theme's rich gradient (deep purple `#4C1D95 → #7C3AED → #090714` for Neon, warm saffron `#FC8019 → #FF5E1A → #FFF4E8` for Ember) with a bold centered badge (*"HOSTEL NEON MODE"* / *"SWIGGY EMBER MODE"*), flips the theme at midpoint, and exits upward smoothly!
   - Update the Home Vibe Switch card in `src/app/app/home/page.tsx` to a sleek **2-button full-width Vibe Toggle Bar** (`Swiggy Ember` vs `Hostel Neon · Purple Drop`) triggering the exact same full-screen swipe-up curtain!

### Step 2 — Reusable Speech-to-Text (`VoiceInputButton.tsx`) Across 6 Screens
1. Create **`src/components/ui/VoiceInputButton.tsx`**:
   - Props: `onTranscript: (text: string) => void`, `sampleFallback?: string`, `size?: "sm" | "md"`, `label?: string`, `className?: string`.
   - Uses browser `SpeechRecognition || webkitSpeechRecognition` (`lang = "en-IN"`, `interimResults = true`).
   - Shows live red pulsing wave ring while listening + streams transcript straight into `onTranscript`.
   - If the browser/headless environment doesn't support Web Speech API or denies mic permission, smoothly simulates 600ms dictation using `sampleFallback` (with a subtle toast `"Simulated Hinglish voice input"`) so demos NEVER silently dead-click!
2. Wire `<VoiceInputButton />` into:
   - `src/app/app/speakpay/page.tsx` (upgrade existing mic button)
   - `src/app/app/envelopes/page.tsx` (next to party prompt textarea; fallback `"Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg"`)
   - `src/app/app/mess/page.tsx` (dictate quick mess dish line into upload/search; fallback `"2026-12-22,Aloo Paratha,Rajma Chawal,Samosa,Lauki Chana"`)
   - `src/components/ui/SwiggyBotDrawer.tsx` (right inside chat composer; fallback `"Order bread omelette"`)
   - `src/app/app/community/page.tsx` (right inside Campus Wall post composer; fallback `"Melrose Chicken Dum Biryani at Block B gate hit different today!"`)
   - `src/app/app/outing/page.tsx` (voice-fill outing bar: parses group size, budget & return time from spoken Hinglish like `"5 friends budget 750 return 7 PM"` and auto-populates the form + triggers plan generation!)

### Step 3 — Prominent Mess Menu Upload (Photo / Camera OCR + CSV + Paste) & DB Persistence
1. **Backend (`src/lib/db/repository.ts` + `src/app/api/mess/upload/route.ts` + `src/app/api/ai/[task]/route.ts`):**
   - Add `saveMessMenuInDb(menu: MessMenu, actorId?: string)` to `repository.ts` (persists `db.messMenu`, recomputes `db.tribes` on the newly extracted Top-15 dishes, writes `auditLog`).
   - Create `POST /api/mess/upload` accepting `{ hostel, text?, imageDataUrl?, days? }` — runs `parseMessMenuText` (or Gemini Vision OCR when `imageDataUrl` + `GEMINI_API_KEY` are present; keyless offline fallback generates a clean parsed 30-day hostel chart tagged `source: "ocr"` when an image is uploaded!), saves via `saveMessMenuInDb`, and returns `{ messMenu, topDishes, tribes, engine }`.
   - Upgrade `POST /api/ai/ocr` to accept optional `imageDataUrl` (base64 JPEG/PNG) and invoke Gemini 2.5 Flash multimodal vision if `GEMINI_API_KEY` is configured, else return realistic structured menu extraction!
2. **Frontend (`src/app/app/mess/page.tsx` + `src/app/app/mess/onboard/page.tsx`):**
   - Add a **high-visibility `Upload Chart` pill button right in the header of `/app/mess`** AND a dedicated **`Upload Mess Chart (Photo / CSV)`** banner card on Tab 1 (`Alerts`) so NO user or judge can ever miss it!
   - Upgrade Tab 4 (`Menu & Upload`) AND replace the redirect in `/app/mess/onboard/page.tsx` with a full dedicated upload studio featuring:
     - **Upload / Snap Mess Menu Photo** (`<input type="file" accept="image/*" capture="environment">`) showing a crisp thumbnail preview + animated scanning bar (`"Extracting 30 days & Top-15 dishes via OCR…"`) → populates editable grid → 1-tap **"Start 15-Dish Taste Quiz →"**!
     - **Upload `.csv` / `.txt` File** picker (`FileReader`) + Paste textarea + `<VoiceInputButton />` + **"Load Sample Hostel B Chart"** button.
     - Persists every uploaded menu and inline cell edit straight to `POST /api/mess/upload`!
   - Replace the plain `🍽️` emoji on the Quiz card with `FoodArtwork` matched dynamically to the dish name!

### Step 4 — Real Mobile OTP Login & New Student Onboarding (Collaborative Multi-User!)
1. **Backend (`src/lib/db/repository.ts` + `src/app/api/auth/*`):**
   - Add `otpSessions: Record<string, { phone: string; code: string; expiresAt: string }>` (in-memory or DB) and `phone?: string`, `collegeEmail?: string` optional fields on `Student` in `types.ts`.
   - **`POST /api/auth/send-otp`:** Validates 10-digit Indian mobile number (`^[6-9]\d{9}$`), generates deterministic/random 6-digit OTP, stores session (5m expiry), returns `{ ok: true, phone, demoOtp: code, existingStudentId }` (demo OTP clearly shown in a sandbox SMS banner so judges & teammates can log in without paid SMS!).
   - **`POST /api/auth/verify-otp`:** Verifies phone + 6-digit code → returns `{ verified: true, student: existingStudent | null }`.
   - **`POST /api/auth/register`:** Zod-validates `{ phone, name, collegeEmail, dept, year, hostelId, dropZone, veg, upiVpa, interests, foodVibe }`, creates a real `Student` record (`isNamedPersona: true` so they appear in the switcher & collaborate with Mohit/Riya/Tanish!), adds them to `db.students`, recomputes `db.tribes` and `db.vibeGroups`, appends `auditLog`, saves to disk, and returns `{ student }` (`201 Created`).
2. **Frontend (`src/app/app/login/page.tsx` + `MobileShell.tsx`):**
   - Build a sleek, authentic **Swiggy Campus Mobile Login & Sign-Up** screen at `/app/login` (with Nano Banana hero visual strip):
     - **Step 1:** Enter `+91` 10-digit mobile number → `Send OTP` → displays crisp *"Sandbox SMS received: `XXXXXX`"* pill with 1-tap Auto-Fill.
     - **Step 2:** Verify 6-digit OTP. If existing student → logs straight into `/app/home`. If new student → opens **Step 3: Quick Campus Profile** (Name, College `.edu`/`.ac.in` email, Hostel, Gate Drop Zone, Diet, UPI ID, 3 Vibe interests) → saves live to `POST /api/auth/register`, adds to Zustand `students`, switches active persona to the new user, and redirects to `/app/home` (or `/app/mess` quiz)!
   - Add a **"+ Sign In / New User"** button right in the Desktop sidebar, Mobile header (`LogIn` icon next to persona selector), AND inside `/app/onboarding` so anyone can either switch demo personas OR register as a brand-new real student!

### Step 5 — Close ALL Remaining Functional & Persistence Loopholes
1. **New Persistent Backend Routes:**
   - `POST /api/splits` & `GET /api/splits` & `POST /api/splits/[id]/settle` — persists Split Ledgers & settled transfers in `db.splitLedgers`!
   - `POST /api/wall/[id]/interact` — persists Wall likes (`action: "like"`), comments (`action: "comment"`), poll votes (`action: "vote"`), and 5★ reorder conversion Coin rewards (`action: "reorder"`) in `db.wallPosts` & `db.coinTxs`!
   - `POST /api/clubs/[id]/checkin` — persists ClubSync verified QR check-ins in `db.clubs`!
   - `POST /api/students/[id]/taste` — persists Taste DNA updates in `db.students`!
   - Update `GET /api/state` to also return `students`, `messMenu`, `splits`, `clubs`, `vibeGroups`, and `payments` — and update `hydrateFromBackend` in `useAppStore.ts` to merge newly registered students & uploaded mess charts cleanly!
2. **Wire Real Payment Gateway & Backend Calls on Every Transactional Screen:**
   - **`community/page.tsx`:**
     - Clicking **`1-Tap Reorder (Rater +5 Coins)`** opens **`PaymentCheckoutModal`** → on capture, creates real Order (`placeOrder`), awards +5 conversion Coins to rater, and persists via `POST /api/wall/[id]/interact`!
     - Add a **Post / Create Poll** toggle in the composer + persist likes, comments, and poll votes!
   - **`pool/[id]/page.tsx`:**
     - Wire **`handleJoin`** to open **`PaymentCheckoutModal`** (for the student's order subtotal + pooled fee) AND call **`POST /api/pools/[id]/join`**!
     - Wire **`handleStartPool`** to also record the anchor order so it appears in Orders & Analytics!
   - **`envelopes/page.tsx`:**
     - Clicking **`Lock Winner & Split Bill`** opens **`PaymentCheckoutModal`** for the locked total → on capture, creates real Order + persists Split Ledger via `POST /api/splits` → opens `/app/split/[id]`!
   - **`split/[id]/page.tsx`:**
     - Next to `Pay UPI` & `QR`, add a **`Pay Sandbox`** button opening **`PaymentCheckoutModal`** for that transfer's exact ₹ amount → on capture, automatically marks the transfer **`Paid`** AND persists via `POST /api/splits/[id]/settle`!
   - **`clubs/page.tsx`:**
     - Persist QR check-ins to `POST /api/clubs/[id]/checkin` AND add a real **`Print / Save PDF`** button calling `window.print()` inside the GST Tax Invoice card!
   - **`onboarding/page.tsx`:**
     - Persist Taste DNA via `POST /api/students/[id]/taste` and add a crisp link to `/app/login` ("Switch / Register New Mobile Account").
   - **`src/components/judge/BackendInspector.tsx`:**
     - Update route counter dynamically (or to exact new route count `~35 APIs`) and add `/api/payments`, `/api/vibe?studentId=tanish`, `/api/splits` to the 1-click REST Explorer!

### Step 6 — Verification, Visual QA (BOTH Themes!), Deck Rebuild & Push
1. Add tests in `tests/unit/backend.test.ts` covering:
   - Mobile OTP `send-otp` → `verify-otp` → `register` new student persisted to disk & appearing in Vibe/Pool lists!
   - Mess menu upload persistence (`saveMessMenuInDb`) + Tribe recomputation!
   - Payment intent create + capture + simulated failure + SHA-256 receipt!
   - Split ledger create + transfer settle persistence!
   - Wall interaction (like, comment, poll vote) persistence!
2. Run **`npm run verify`** (`tsc --noEmit && vitest run && next build`) — must exit `0` with **≥60 passing tests** and zero TypeScript errors!
3. Restart `http://localhost:3100`, run live HTTP E2E curls covering `/api/auth/*`, `/api/mess/upload`, `/api/payments/*`, `/api/vibe/*`, `/api/splits/*`, `/api/bot/chat`, and clean `/api/state/reset`.
4. Capture & visually inspect fresh screenshots of:
   - `/app/home` (Laptop + Mobile, **both `Ember` and `Hostel Neon`!**)
   - `/app/mess` (showing prominent Upload Mess Chart button + Photo OCR studio!)
   - `/app/login` (Swiggy Mobile OTP Login!)
   - `/app/speakpay`, `/app/envelopes`, `/app/vibe`, `/app/pool/new`, `/judge`
   - Verify **ZERO white boxes or contrast bugs in Hostel Neon!**
5. Update `docs/deck/deck.html` Slide 3 test count & rebuild `docs/deck/TEAM_BIRYANI_YourCollege.pdf` (`npm run deck`).
6. Update `PROGRESS.md`, commit cleanly via `bash scripts/checkpoint.sh "<message>"` (strictly Tanish Shitanshu, zero AI mentions!), and run standalone `git push origin main` (`BypassSandbox: true`). Keep `http://localhost:3100` live!
