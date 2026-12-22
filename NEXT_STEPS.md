# NEXT STEPS — TEAM BIRYANI (Post-Build Personalization & Submission)

The complete keyless **Swiggy Campus Mode** prototype, MCP servers, 47 passing unit tests, Judge Console (`/judge`), screenshots, research kit, video script, and 5-slide PDF deck are built and verified.

Only Tanish's optional real-world personalization and submission steps remain:

1. **Collect Real Primary Campus Research (Mandatory for Slide 1):**
   - Run the 10-question survey (`docs/research/SURVEY.md`) and 1-hour hostel gate audit (8–9 PM weekday).
   - Record raw results in `docs/research/results.csv`.
   - Replace every visible `[[FILL: ...]]` badge in `docs/deck/deck.html` Slide 1 with your real measured numbers.
2. **Personalize Campus & Team Metadata:**
   - Update `src/config/campus.ts` with your real college name, hostel names, shuttle timings, and teammate full names.
   - Update footer/team text in `docs/deck/deck.html` if needed, rename output PDF to `TEAM_BIRYANI_<YourCollege>.pdf`, and regenerate via:
     ```bash
     npm run deck
     ```
3. **Optional API Key Upgrade (Not Required to Demo):**
   - Copy `.env.example` → `.env.local` and optionally add `GEMINI_API_KEY=...` (from Google AI Studio) to upgrade Hinglish parsing, Vision Menu OCR, and moderation beyond the built-in keyless engines.
4. **Optional Live Swiggy MCP Read-Only Demo:**
   - Configure Swiggy Builders Club OAuth credentials and set `SWIGGY_MCP_MODE=live` in `.env.local` (read-only search; live order placement stays hard-locked off).
5. **Optional Public Deploy Link for Judges:**
   - Deploy the GitHub repo directly on Vercel (zero required env vars) or run `npx vercel`.
6. **Record the 90–120s Demo Video:**
   - Open `/judge` → **Guided Demo** and record following `docs/video/SCRIPT.md` second-by-second.
7. **Re-verify Before Submitting:**
   - Run `npm run doctor` and `npm run verify` if you edit any config/source file after personalization.
8. **Raise the Money-Flow Fixes PR (current session's work):**
   - Run `npm run verify` locally (typecheck + expanded tests + build) and attach the output to the PR.
   - Branch: `fix/value-aware-money-flows`; stage `src/ tests/ PROGRESS.md NEXT_STEPS.md`; commit via `bash scripts/checkpoint.sh "fix(money): value-aware splits, pool settlement, server-priced orders, coin & payment guards"`.
   - PR base `main`; merge only with a green `npm run verify` run pasted into the PR body.
