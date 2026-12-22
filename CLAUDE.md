# CLAUDE.md — Claude Code / Multi-LLM Handoff Instructions

Read `AGENTS.md`, `PLAN.md`, `PROGRESS.md`, and `NEXT_STEPS.md` in full before making any edits.

Key invariants:
- Team name: **TEAM BIRYANI** (ALL CAPS everywhere).
- All git commits must be authored solely by **Tanish Shitanshu `<tanish.shitanshu@gmail.com>`** with **ZERO** `Co-Authored-By` or AI attribution trailers. Always commit using `bash scripts/checkpoint.sh "<message>"` and push via standalone `git push origin main`.
- Do not modify or deviate from the frozen spec in `PLAN.md` §2 or formulas in §3 unless logging the rationale in `PROGRESS.md`.
- Every phase must pass `npm run verify` (`tsc --noEmit && vitest run && next build`) before checkpointing.
- On approaching session/context limits, update `PROGRESS.md` + `NEXT_STEPS.md`, run `bash scripts/checkpoint.sh "checkpoint: handoff"`, push to `origin main`, and output the exact Handoff Summary from `PLAN.md` §10.
