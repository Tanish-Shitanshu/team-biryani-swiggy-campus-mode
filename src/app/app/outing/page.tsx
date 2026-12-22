"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bus, Lock, Film, Sparkles, ExternalLink, BellRing, Trophy, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { callMcpTool } from "@/lib/mcp/client";
import { Button, Card, Chip, WhyChip } from "@/components/ui/primitives";
import { FloatingFoodStickers } from "@/components/ui/FoodArtwork";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { cn, formatINR } from "@/lib/utils";
import shuttleData from "@/data/seed/shuttle.json";
import type { OutingPlan, ShuttleSchedule } from "@/lib/domain/types";

const shuttle = shuttleData as ShuttleSchedule;

export default function OutingPlannerPage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const outingPlans = useAppStore((s) => s.outingPlans);
  const bookedOutingId = useAppStore((s) => s.bookedOutingId);
  const cityRuns = useAppStore((s) => s.cityRuns);
  const setOutingPlans = useAppStore((s) => s.setOutingPlans);
  const voteOutingPlan = useAppStore((s) => s.voteOutingPlan);
  const bookOutingPlan = useAppStore((s) => s.bookOutingPlan);
  const toggleCityRunCommit = useAppStore((s) => s.toggleCityRunCommit);
  const setClockIso = useAppStore((s) => s.setClockIso);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [groupSize, setGroupSize] = useState(5);
  const [myBudget, setMyBudget] = useState(750);
  const [outTime, setOutTime] = useState("11:00");
  const [retTime, setRetTime] = useState("19:00");
  const [loading, setLoading] = useState(false);

  const handlePlan = async () => {
    setLoading(true);
    try {
      // Simulate hidden private budgets from group members — planner uses minimum without exposing who!
      const hiddenGroupBudgets = [myBudget, 900, 820, 750, 850].slice(0, groupSize);
      const res = await callMcpTool<{ effectiveBudgetPerHead: number; plans: OutingPlan[] }>({
        server: "campus-mcp",
        tool: "plan_shuttle_outing",
        args: {
          privateBudgets: hiddenGroupBudgets,
          groupSize,
          outboundShuttle: outTime,
          returnShuttle: retTime,
        },
        transport: mcpTransport,
      });
      setOutingPlans(res.data.plans);
      showToast({
        title: `Built ${res.data.plans.length} shuttle-synced plans!`,
        subtitle: `Private budget floor respected · 15m return buffer`,
        tone: "indigo",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (plan: OutingPlan) => {
    const dineoutStep = plan.timeline.find((t) => t.type === "dineout");
    if (dineoutStep?.refId) {
      await callMcpTool({
        server: "swiggy-sim",
        tool: "book_table",
        args: { restaurantId: dineoutStep.refId, slot: dineoutStep.start, guests: groupSize },
        transport: mcpTransport,
      });
    }
    const scenesStep = plan.timeline.find((t) => t.type === "scenes");
    if (scenesStep?.refId) {
      await callMcpTool({
        server: "swiggy-sim",
        tool: "book_scene",
        args: { eventId: scenesStep.refId, seats: groupSize },
        transport: mcpTransport,
      });
    }
    bookOutingPlan(plan.id);
    showToast({
      title: `Booked ${plan.title}!`,
      subtitle: `Leave Now alert armed for ${plan.leaveNowAt}`,
      tone: "green",
    });
  };

  const bookedPlan = outingPlans.find((p) => p.id === bookedOutingId);

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <Link href="/app/plan" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
          <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
        </Link>
        <div>
          <h1 className="text-base font-black text-[#1B1E24]">Shuttle-Synced Outing AI</h1>
          <div className="text-[10.5px] text-[#686B78]">Dineout + Scenes / Movie Slot + Return Alert</div>
        </div>
      </div>

      {/* Inputs */}
      <div className="relative rounded-3xl p-3.5 space-y-2.5 bg-hero-indigo shimmer-card text-white shadow-[0_10px_24px_rgba(80,70,229,0.28)]">
        <FloatingFoodStickers emojis={["🚌", "🎬", "🍕"]} />
        <div className="relative z-10 flex items-center justify-between gap-2 bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5">
          <span className="text-[10.5px] font-bold text-white/90 truncate">
            Voice-fill: &ldquo;5 friends budget 750 return 7 PM&rdquo;
          </span>
          <VoiceInputButton
            size="sm"
            label="Speak"
            className="bg-white/20 text-white border-white/30"
            sampleFallback="5 friends budget 750 return 19:00"
            onTranscript={(t) => {
              const gMatch = t.match(/(\d+)\s*(?:friends|people|ppl)/i);
              const bMatch = t.match(/budget\s*(\d{3,4})/i);
              const rMatch = t.match(/return\s*(\d{1,2})(?::(\d{2}))?\s*(pm|am)?/i);
              if (gMatch) setGroupSize(Math.min(10, Math.max(2, Number(gMatch[1]))));
              if (bMatch) setMyBudget(Number(bMatch[1]));
              if (rMatch) {
                let h = Number(rMatch[1]);
                if (rMatch[3]?.toLowerCase() === "pm" && h < 12) h += 12;
                const formatted = `${String(h).padStart(2, "0")}:${rMatch[2] ?? "00"}`;
                if (shuttle.return.includes(formatted)) setRetTime(formatted);
              }
              showToast({ title: "Parsed outing from voice!", subtitle: t, tone: "indigo" });
            }}
          />
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-2">
          <label className="text-[10.5px] font-bold text-white/90">
            Group Size
            <input
              type="number"
              min={2}
              max={10}
              value={groupSize}
              onChange={(e) => setGroupSize(Number(e.target.value))}
              className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl border border-white/25 bg-white text-xs font-extrabold text-[#17181E]"
            />
          </label>
          <label className="text-[10.5px] font-bold text-white/90 flex flex-col">
            <span className="flex items-center gap-1"><Lock className="w-2.5 h-2.5 text-[#FDBA74]" /> My Private Budget</span>
            <input
              type="number"
              step={50}
              value={myBudget}
              onChange={(e) => setMyBudget(Number(e.target.value))}
              className="mt-0.5 w-full px-2.5 py-1.5 rounded-xl border border-white/25 bg-white text-xs font-extrabold text-[#17181E]"
            />
          </label>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2 bg-white/10 border border-white/20 rounded-xl px-2.5 py-1.5">
          <span className="text-[10.5px] font-bold text-white/90 truncate">
            Voice-fill: &ldquo;5 friends budget 750 return 7 PM&rdquo;
          </span>
          <VoiceInputButton
            size="sm"
            label="Speak"
            className="bg-white/20 text-white border-white/30"
            sampleFallback="5 friends budget 750 return 19:00"
            onTranscript={(t) => {
              const gMatch = t.match(/(\d+)\s*(?:friends|people|ppl)/i);
              const bMatch = t.match(/budget\s*(\d{3,4})/i);
              const rMatch = t.match(/return\s*(\d{1,2})(?::(\d{2}))?\s*(pm|am)?/i);
              if (gMatch) setGroupSize(Math.min(10, Math.max(2, Number(gMatch[1]))));
              if (bMatch) setMyBudget(Number(bMatch[1]));
              if (rMatch) {
                let h = Number(rMatch[1]);
                if (rMatch[3]?.toLowerCase() === "pm" && h < 12) h += 12;
                const formatted = `${String(h).padStart(2, "0")}:${rMatch[2] ?? "00"}`;
                if (shuttle.return.includes(formatted)) setRetTime(formatted);
              }
              showToast({ title: "Parsed outing from voice!", subtitle: t, tone: "indigo" });
            }}
          />
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-2">
          <label className="text-[10.5px] font-bold text-white/90">
            Outbound Shuttle
            <select value={outTime} onChange={(e) => setOutTime(e.target.value)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-white/25 bg-white text-xs font-extrabold text-[#17181E]">
              {shuttle.outbound.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="text-[10.5px] font-bold text-white/90">
            Return Shuttle
            <select value={retTime} onChange={(e) => setRetTime(e.target.value)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-white/25 bg-white text-xs font-extrabold text-[#17181E]">
              {shuttle.return.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>

        <div className="relative z-10 text-[10px] text-white/90 font-semibold">
          Individual budgets stay completely hidden — planner uses min(budgets) silently!
        </div>

        <Button variant="primary" size="md" className="relative z-10 w-full" onClick={handlePlan} disabled={loading}>
          <Sparkles className="w-4 h-4" />
          {loading ? "Building Complete Timelines…" : "Generate 3 Shuttle-Fit Plans"}
        </Button>
      </div>

      {/* Booked Live Timeline + Trigger Alert Demo */}
      {bookedPlan && (
        <Card className="p-3 bg-[#1B1E24] text-white border-[#1B1E24] space-y-2">
          <div className="flex items-center justify-between">
            <Chip tone="green"><CheckCircle2 className="w-2.5 h-2.5" /> Confirmed Timeline</Chip>
            <Chip tone="orange"><BellRing className="w-2.5 h-2.5" /> Leave {bookedPlan.leaveNowAt}</Chip>
          </div>
          <div className="text-sm font-black">{bookedPlan.title}</div>
          <Button
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => setClockIso("2026-12-22T18:15:00+05:30", true)}
          >
            Jump Clock to 6:15 PM (Fire Leave-Now Alert!)
          </Button>
        </Card>
      )}

      {/* 3 Generated Plans */}
      {outingPlans.length > 0 && (
        <div className="space-y-3">
          {outingPlans.map((p) => {
            const voted = p.votes.includes(me.id);
            const isBooked = bookedOutingId === p.id;
            return (
              <Card key={p.id} className={cn("p-3 space-y-2.5", isBooked && "border-2 border-[#1BA672]")}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Chip tone={p.theme.includes("Movie") ? "indigo" : "orange"}>
                        {p.theme.includes("Movie") ? <Film className="w-2.5 h-2.5" /> : <Bus className="w-2.5 h-2.5" />}
                        {p.theme}
                      </Chip>
                      <WhyChip title="Why This Plan Fits" reasons={p.why} />
                    </div>
                    <div className="text-sm font-black text-[#1B1E24] mt-1">{p.title}</div>
                    <div className="text-[10.5px] text-[#686B78]">
                      {p.rating}★ · {p.outboundShuttle} → {p.returnShuttle} · Leave {p.leaveNowAt}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-[#1B1E24]">{formatINR(p.perHeadCost)}</div>
                    <div className="text-[9.5px] text-[#686B78]">per head</div>
                  </div>
                </div>

                {/* Vertical Timeline */}
                <div className="space-y-1.5 pl-2 border-l-2 border-[#E9E9EB]">
                  {p.timeline.map((step, i) => (
                    <div key={i} className="flex items-start justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-mono text-[10px] font-bold text-[#FC8019] mr-1.5">{step.start}</span>
                        <span className="font-bold text-[#1B1E24]">{step.title}</span>
                        <div className="text-[10px] text-[#686B78] ml-10 flex items-center gap-1.5">
                          {step.subtitle}
                          {step.externalUrl && (
                            <a
                              href={step.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#4F46E5] font-bold inline-flex items-center gap-0.5 underline"
                            >
                              Book seats (ext) <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                      {step.costPerHead > 0 && (
                        <span className="font-bold text-[#3D4152] shrink-0">₹{step.costPerHead}</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button variant={voted ? "secondary" : "outline"} size="sm" onClick={() => voteOutingPlan(p.id, me.id)}>
                    {voted ? `Voted (${p.votes.length})` : `Vote (${p.votes.length})`}
                  </Button>
                  <Button variant={isBooked ? "success" : "primary"} size="sm" onClick={() => handleBook(p)}>
                    {isBooked ? "Booked!" : "Book Plan"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* City Run of the Week */}
      <div className="space-y-2 pt-1">
        <div className="text-xs font-black uppercase tracking-wider text-[#686B78] flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-[#1BA672]" /> City Run of the Week
        </div>
        {cityRuns.map((run) => {
          const joined = run.committedIds.includes(me.id);
          const unlocked = run.committedIds.length >= run.targetCount;
          const pct = Math.min(100, Math.round((run.committedIds.length / run.targetCount) * 100));
          return (
            <Card key={run.id} className="p-3 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Chip tone={unlocked ? "green" : "orange"}>
                    {unlocked ? `${run.discountPct}% UNLOCKED!` : `${run.targetCount - run.committedIds.length} more needed`}
                  </Chip>
                  <div className="text-xs font-extrabold text-[#1B1E24] mt-1">{run.restaurantName}</div>
                  <div className="text-[10.5px] text-[#686B78]">{run.dealText} · {run.dayLabel}</div>
                </div>
                <span className="text-xs font-black text-[#158A5E]">{run.committedIds.length}/{run.targetCount}</span>
              </div>
              <div className="w-full h-2 bg-[#F5F6F8] rounded-full overflow-hidden">
                <div className="h-full bg-[#1BA672] transition-all" style={{ width: `${pct}%` }} />
              </div>
              <Button
                variant={joined ? "outline" : "success"}
                size="sm"
                className="w-full"
                onClick={() => toggleCityRunCommit(run.id, me.id)}
              >
                {joined ? "Committed (Tap to Leave)" : "Commit to Unlock Student Deal"}
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
