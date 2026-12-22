import fs from "fs";
import path from "path";

const envPath = path.resolve(process.cwd(), ".env.local");
const hasEnvLocal = fs.existsSync(envPath);
const hasGemini = Boolean(process.env.GEMINI_API_KEY);
const swiggyMode = process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sim";

console.log("=== TEAM BIRYANI · Swiggy Campus Mode Doctor ===");
console.log(`Node version:       ${process.version}`);
console.log(`.env.local present: ${hasEnvLocal ? "YES" : "NO (running 100% keyless — fully supported!)"}`);
console.log(`Gemini AI Upgrade:  ${hasGemini ? "ACTIVE (GEMINI_API_KEY set)" : "KEYLESS FALLBACK (deterministic Hinglish parser & rules)"}`);
console.log(`Swiggy MCP Mode:    ${swiggyMode.toUpperCase()} (${swiggyMode === "sim" ? "15 mirrored tools + 14 Campus MCP tools" : "read-only OAuth live"})`);
console.log(`Live Ordering Lock: HARD-LOCKED FALSE (safe sandbox mode)`);
console.log(`Seed Data Ready:    ${fs.existsSync(path.resolve(process.cwd(), "src/data/seed/restaurants.json")) ? "YES" : "NO (run npm run seed)"}`);
console.log("================================================");
console.log("Start demo:  npm run dev  →  http://localhost:3000/judge");
