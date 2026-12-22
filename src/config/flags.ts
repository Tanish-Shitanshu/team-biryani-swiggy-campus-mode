export const FEATURE_FLAGS = {
  seed: 42,
  defaultPersonaId: "tanish",
  goldenPathDate: "2026-12-22", // Lauki Chana dinner today, Baingan Bharta tomorrow
  goldenPathTomorrow: "2026-12-23",
  defaultClockIso: "2026-12-22T08:05:00+05:30",
  simulatedBotsDefault: true,
  mcpTransportDefault: "inprocess" as "inprocess" | "http",
  swiggyMcpMode: (process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sim") as "sim" | "live",
  liveOrderingEnabled: false, // Safety hard-lock
  isExamWeekDefault: false,
  goldenPathPoolTargetBots: 2, // Mohit + Riya + 2 bots = N=4
};

export const CLOCK_PRESETS = [
  { id: "speakpay", label: "8:05 AM", sub: "SpeakPay Breakfast", iso: "2026-12-22T08:05:00+05:30" },
  { id: "mess_digest", label: "9:00 AM", sub: "Lauki Digest", iso: "2026-12-22T09:00:00+05:30" },
  { id: "melrose_pool", label: "5:55 PM", sub: "Melrose Pool", iso: "2026-12-22T17:55:00+05:30" },
  { id: "leave_now", label: "6:15 PM", sub: "Shuttle Alert", iso: "2026-12-22T18:15:00+05:30" },
  { id: "tomorrow_brinjal", label: "Day+1 9AM", sub: "Brinjal Digest", iso: "2026-12-23T09:00:00+05:30" },
] as const;

// Shared demo-admin token guarding destructive endpoints (e.g. POST /api/state/reset).
// Kept as a plain constant so client and server bundles always agree; the
// server route additionally honors a CAMPUS_ADMIN_TOKEN env override.
export const DEMO_ADMIN_TOKEN = "team-biryani-judge-2026";
