# NEXT STEPS — TEAM BIRYANI (Swiggy Campus Mode)

> Always start from Step 1 below. Rewrite this file at every checkpoint so it always lists the next 5–10 concrete, immediately executable actions.

1. **T-001 — Write Core Config Files (No interactive `create-next-app`):**
   - Create `package.json` with pinned deps (`next@15`, `react@19`, `react-dom@19`, `typescript@5`, `tailwindcss@4`, `@tailwindcss/postcss@4`, `zustand`, `zod`, `motion`, `lucide-react`, `qrcode`, `@types/qrcode`, `date-fns`, `@google/genai`, `clsx`, `tailwind-merge`, `vitest`, `@vitejs/plugin-react`, `tsx`, `@types/node`, `@types/react`, `@types/react-dom`) and scripts (`dev`, `build`, `start`, `typecheck`, `test`, `verify`, `seed`, `deck`, `doctor`).
   - Create `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, minimal `src/app/layout.tsx`, `src/app/globals.css`, and `src/app/page.tsx`.
2. **T-002 — Install All Dependencies Upfront:**
   - Run `npm install` ONCE (with network allowed) so Phases 1–12 require zero further installs.
3. **T-003 — Create & Push Private GitHub Repo:**
   - Run `gh auth status` (outside sandbox). If authenticated, run `gh repo create team-biryani-swiggy-campus-mode --private --source . --push` and write the resulting HTTPS URL into `PLAN.md` §0 (`REPO_URL`).
   - If `gh` is not authenticated, keep committing locally, note `"Run gh auth login && gh repo create ..."` in `NEXT_STEPS.md` and `PROGRESS.md`, and proceed without blocking!
4. **T-004 — Verify Baseline Build & Tests:**
   - Create `tests/unit/smoke.test.ts` and run `npm run verify` (`tsc --noEmit && vitest run && next build`).
   - Update `PROGRESS.md` & `NEXT_STEPS.md`, run `bash scripts/checkpoint.sh "feat(bootstrap): Phase 0 Next 15 + Tailwind v4 + Vitest scaffold"`, then `git push origin main` (standalone command).
5. **Phase 1 (T-010..T-013) — Design System, Mobile Shell, Stores & Clock:**
   - Build Tailwind v4 Swiggy tokens (`src/app/globals.css`), offline system fonts, UI primitives (`src/components/ui/*` including `FoodArtwork.tsx` and `WhyChip.tsx`), `PhoneFrame`, mobile bottom-tab shell (`src/app/app/(tabs)/layout.tsx`), all 22 route stubs, Zustand store (`src/store/useAppStore.ts`), simulated clock, Persona Switcher, and `BroadcastChannel` sync bus.
6. **Phase 2 (T-020..T-026) — Seed Data & Real JSON-RPC Swiggy MCP + Campus MCP:**
   - Write `scripts/gen-seed.ts` (seed `42`) and commit all 9 seed JSON files under `src/data/seed/`.
   - Implement `src/lib/mcp/jsonrpc.ts`, `swiggy-sim` (15 Swiggy tools), `campus` MCP server, `McpClient`, stateless `/api/mcp/swiggy` & `/api/mcp/campus` routes, and the live MCP Trace Inspector panel.
