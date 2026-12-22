import { NextResponse } from "next/server";
import { z } from "zod";
import { loadDatabase, appendAudit, saveDatabase, getVibeOverviewFromDb } from "@/lib/db/repository";
import { rankSpeakPayOptions } from "@/lib/domain/speakpay";
import { buildMessAlertsForDate } from "@/lib/domain/mess";
import { getStudentCoinBalance } from "@/lib/domain/coins";
import { formatDateISO } from "@/lib/sim/clock";

export const runtime = "nodejs";

const ChatSchema = z.object({
  studentId: z.string().min(1).default("tanish"),
  message: z.string().min(1).max(400),
  nowIso: z.string().optional(),
});

export interface BotCard {
  type: "order_option" | "pool_cta" | "nav_cta";
  title: string;
  subtitle: string;
  price?: number;
  tag?: string;
  restaurantId?: string;
  restaurantName?: string;
  itemId?: string;
  itemName?: string;
  artworkKey?: string;
  href?: string;
  ctaLabel: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ChatSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }
    const { studentId, message } = parsed.data;
    const nowIso = parsed.data.nowIso ?? "2026-12-22T08:05:00+05:30";
    const db = loadDatabase();
    const student = db.students.find((s) => s.id === studentId) ?? db.students[0];
    const q = message.toLowerCase();
    const cards: BotCard[] = [];
    let toolUsed = "campus-mcp:rule-agent";
    let reply = "";

    // Intent 1: Coins / Wallet balance
    if (/(coin|wallet|balance|reward)/.test(q)) {
      const bal = getStudentCoinBalance(db.coinTxs, student.id);
      toolUsed = "db:wallet_ledger";
      reply = `${student.firstName}, you currently have ${bal} Swiggy Campus Coins (1 Coin = ₹1, redeemable up to 20% on Food, Dineout & Instamart). ${
        bal === 0
          ? "SpeakPay still works immediately with 0 Coins — or join a Delivery Pool to earn 11–22 surplus-backed Coins!"
          : "Want to spend them on a quick meal right now?"
      }`;
      cards.push({
        type: "nav_cta",
        title: `${bal} Swiggy Campus Coins`,
        subtitle: "Zero arbitrary rewards · backed by real rider surplus",
        href: "/app/wallet",
        ctaLabel: "Open Wallet",
      });
    }
    // Intent 2: Mess menu / Lauki / Brinjal / Dinner
    else if (/(mess|lauki|brinjal|baingan|hostel dinner|skip)/.test(q)) {
      const dateStr = formatDateISO(nowIso);
      const digest = buildMessAlertsForDate({
        students: db.students,
        menu: db.messMenu,
        date: dateStr,
        slot: "dinner",
        tribes: db.tribes,
        isBadWeather: false,
        isExamWeek: false,
      });
      const myAlert = digest.alerts.find((a) => a.studentId === student.id);
      toolUsed = "campus-mcp:mess_radar";
      reply = myAlert
        ? `Heads up ${student.firstName}! Tonight's mess dinner is ${myAlert.dish} — you marked it Skip, and ${myAlert.tribeSkippingCount} peers in ${myAlert.tribeName} are skipping too. Want a Mess-Escape pool?`
        : `Good news ${student.firstName}: tonight's mess dinner is ${digest.day?.meals.dinner.join(", ")}. No skip alert triggered for you — though ${digest.totalPredictedSkips} other students are skipping.`;
      cards.push({
        type: "nav_cta",
        title: `Mess Radar · ${dateStr}`,
        subtitle: `${digest.totalPredictedSkips} predicted skips tonight`,
        href: "/app/mess",
        ctaLabel: "Open Mess Radar",
      });
      cards.push({
        type: "pool_cta",
        title: "Melrose Biryani Escape Pool",
        subtitle: "5-min window · ₹18/fee at N=4",
        href: "/app/pool/new?restaurant=melrose_biryani",
        ctaLabel: "Start Pool",
      });
    }
    // Intent 3: Vibe matching / meet people / squad
    else if (/(vibe|match|friend|squad|group|people|meet|date|hangout)/.test(q)) {
      const vibe = getVibeOverviewFromDb(student.id);
      toolUsed = "campus-mcp:vibe_matcher";
      const top = vibe.matches.slice(0, 2);
      reply = `Your live Vibe Persona is "${vibe.personaLabel}". Top like-minded peers right now: ${top
        .map((m) => `${m.firstName} (${m.score}% match)`)
        .join(" and ")}. You have ${vibe.groups.length} active Dineout squads open to join!`;
      cards.push({
        type: "nav_cta",
        title: vibe.personaLabel,
        subtitle: `${vibe.matches.length} matched peers · ${vibe.groups.length} squads`,
        href: "/app/vibe",
        ctaLabel: "Explore Vibe Squads",
      });
    }
    // Intent 4: Pool / split delivery
    else if (/(pool|share delivery|split delivery|cheap delivery)/.test(q)) {
      const openPools = db.pools.filter((p) => p.status === "open");
      toolUsed = "campus-mcp:pool_engine";
      reply =
        openPools.length > 0
          ? `There are ${openPools.length} live campus pools open right now! Joining cuts your delivery fee from ₹40 down to ₹15–₹25 (Shared Bag) or earns 11–22 Coins (Ride Along).`
          : `No pools open this second — start one in 1 tap! Your pool runs concurrently with kitchen prep so zero delay for you, and we ping only high-affinity hostel peers.`;
      cards.push({
        type: "pool_cta",
        title: openPools[0]?.restaurantName ?? "Melrose Biryani House",
        subtitle: openPools[0] ? `${openPools[0].participants.length}/6 joined` : "Open a 5-min Delivery Pool",
        href: openPools[0] ? `/app/pool/${openPools[0].id}` : "/app/pool/new?restaurant=melrose_biryani",
        ctaLabel: openPools[0] ? "Join Pool" : "Start Pool",
      });
    }
    // Intent 5: Party envelopes / Shuttle outing
    else if (/(party|envelope|budget|italian|shuttle|movie|outing)/.test(q)) {
      const isOuting = /(shuttle|movie|outing)/.test(q);
      toolUsed = isOuting ? "campus-mcp:shuttle_planner" : "campus-mcp:envelope_builder";
      reply = isOuting
        ? `Got it! Open Shuttle Outings to enter hidden private budgets — I'll generate 3 complete Dineout + Scenes/Movie timelines synced to the 11 AM / 7 PM shuttle with a live Leave-Now alert.`
        : `Perfect party prompt! Open Prompt-to-Envelopes and I'll pack 4 budget-capped meal envelopes for your squad to unfold, vote on, and split via UPI QR.`;
      cards.push({
        type: "nav_cta",
        title: isOuting ? "Shuttle Outing AI" : "Prompt-to-Envelopes",
        subtitle: isOuting ? "Private budgets + Leave-Now alert" : "4 diverse packs + instant Splitwise",
        href: isOuting ? "/app/outing" : "/app/envelopes",
        ctaLabel: isOuting ? "Plan Outing" : "Build Envelopes",
      });
    }
    // Intent 6: Default — Real Food Ordering via SpeakPay!
    else {
      const ranked = rankSpeakPayOptions({
        query: message,
        student,
        restaurants: db.restaurants,
        menus: db.menus,
        nowIso,
      });
      toolUsed = "swiggy-mcp:rank_speakpay";
      if (ranked.options.length > 0) {
        reply = `Found the best ${ranked.options.length} live campus matches for "${message}". Tap Checkout on either option to pay via Razorpay UPI / PayPal Sandbox right here — zero browsing needed!`;
        for (const opt of ranked.options) {
          cards.push({
            type: "order_option",
            title: `${opt.qty}× ${opt.item.name}`,
            subtitle: `${opt.restaurant.name} · ${opt.item.rating}★ · ${opt.etaMin}m`,
            price: opt.totalBeforeCoins,
            tag: opt.tag,
            restaurantId: opt.restaurant.id,
            restaurantName: opt.restaurant.name,
            itemId: opt.item.id,
            itemName: opt.item.name,
            artworkKey: opt.item.artworkKey,
            ctaLabel: `Pay ₹${opt.totalBeforeCoins}`,
          });
        }
      } else {
        reply = `Tell me what you're craving (e.g. "bread omelette", "high protein under 200", "usual biryani") or ask about tonight's mess menu, pools, or Vibe matches!`;
      }
    }

    // Optional live Gemini prose polish when GEMINI_API_KEY is configured
    let provider = "keyless-mcp-agent";
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `You are Swiggy Genie, a crisp, witty (not cringy) campus food concierge for college students in India. Rewrite this factual response in 1-2 short energetic sentences without inventing any prices or facts:\nUser: ${message}\nFact: ${reply}`;
        const res = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
        });
        if (res.text?.trim()) {
          reply = res.text.trim();
          provider = "gemini-2.5-flash";
        }
      } catch {
        // Gracefully stick with factual rule-agent reply
      }
    }

    appendAudit(db, {
      source: "rest",
      action: "bot.chat",
      actorId: student.id,
      summary: `${toolUsed} handled "${message.slice(0, 48)}" (${provider})`,
    });
    saveDatabase(db);

    return NextResponse.json({
      reply,
      toolUsed,
      provider,
      cards,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bot error" },
      { status: 500 }
    );
  }
}
