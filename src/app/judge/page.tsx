"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Clock,
  Play,
  RefreshCcw,
  Sliders,
  Sparkles,
  Store,
  Terminal,
  Trash2,
  Users,
  CloudRain,
  GraduationCap,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CLOCK_PRESETS } from "@/config/flags";
import { computeMacroEconomics, computeModeA, computeModeB } from "@/lib/domain/economics";
import { buildMessAlertsForDate } from "@/lib/domain/mess";
import { formatDateISO, formatTimeHHMM } from "@/lib/sim/clock";
import { Button, Card, Chip, SwiggyWordmark, Tabs } from "@/components/ui/primitives";
import { CampusProviders } from "@/components/ui/MobileShell";
import { BackendInspector } from "@/components/judge/BackendInspector";
import { cn, formatINR } from "@/lib/utils";

const QUICK_ROUTES = [
  { label: "Home", href: "/app/home" },
  { label: "SpeakPay", href: "/app/speakpay" },
  { label: "New Pool", href: "/app/pool/new" },
  { label: "Mess Radar", href: "/app/mess" },
  { label: "Envelopes", href: "/app/envelopes" },
  { label: "Shuttle", href: "/app/outing" },
  { label: "Wall", href: "/app/community" },
  { label: "Vibe", href: "/app/vibe" },
  { label: "Clubs", href: "/app/clubs" },
  { label: "Wallet", href: "/app/wallet" },
];

const GUIDED_STEPS = [
  { label: "1. 8:05 AM · Tanish (0 Coins) SpeakPay", persona: "tanish", clock: "2026-12-22T08:05:00+05:30", route: "/app/speakpay", note: 'Type "bread omelette" → 2 options → straight to Pay.' },
  { label: "2. 9:00 AM · Riya (Lauki Skip Alert)", persona: "riya", clock: "2026-12-22T09:00:00+05:30", route: "/app/mess", note: "Riya gets Lauki alert; Tanish (Lauki Love) gets ZERO!" },
  { label: "3. Day+1 9AM · Tanish (Brinjal Alert)", persona: "tanish", clock: "2026-12-23T09:00:00+05:30", route: "/app/mess", note: "Proof that Mess alerts come from each student's quiz!" },
  { label: "4. 5:55 PM · Mohit Melrose Pool", persona: "mohit", clock: "2026-12-22T17:55:00+05:30", route: "/app/pool/new?restaurant=melrose_biryani", note: "Start pool → simulate bots → Mode A vs B breakdown." },
  { label: "5. Party Envelopes & Split", persona: "tanish", clock: "2026-12-22T19:30:00+05:30", route: "/app/envelopes", note: "Italian ₹2500, 4 very hungry, 2 veg → vote & split." },
  { label: "6. Sukhraj Shuttle Outing", persona: "sukhraj", clock: "2026-12-22T18:15:00+05:30", route: "/app/outing", note: "Private budgets → Food + Movie/Scenes + 6:15 PM Alert!" },
  { label: "7. Vibe Squads & Community", persona: "tanish", clock: "2026-12-22T16:00:00+05:30", route: "/app/vibe", note: "Persona match → Dineout group outing & Wall 5★ cards." },
];

function JudgeConsoleInner() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const isBadWeather = useAppStore((s) => s.isBadWeather);
  const isExamWeek = useAppStore((s) => s.isExamWeek);
  const simulatedBots = useAppStore((s) => s.simulatedBots);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const traceEvents = useAppStore((s) => s.traceEvents);
  const messMenu = useAppStore((s) => s.messMenu);
  const tribes = useAppStore((s) => s.tribes);
  const cityRuns = useAppStore((s) => s.cityRuns);

  const setPersona = useAppStore((s) => s.setPersona);
  const setClockIso = useAppStore((s) => s.setClockIso);
  const setBadWeather = useAppStore((s) => s.setBadWeather);
  const setExamWeek = useAppStore((s) => s.setExamWeek);
  const setSimulatedBots = useAppStore((s) => s.setSimulatedBots);
  const setMcpTransport = useAppStore((s) => s.setMcpTransport);
  const clearTrace = useAppStore((s) => s.clearTrace);
  const resetDemoState = useAppStore((s) => s.resetDemoState);

  const [rightTab, setRightTab] = useState("controls");
  const [iframeRoute, setIframeRoute] = useState("/app/home");
  const [guidedIdx, setGuidedIdx] = useState(0);

  // CFO Economics Sandbox state
  const [campuses, setCampuses] = useState(500);
  const [adoptionPct, setAdoptionPct] = useState(30);
  const [poolSharePct, setPoolSharePct] = useState(50);
  const [avgPoolSize, setAvgPoolSize] = useState(4);
  const [redemptionRate, setRedemptionRate] = useState(0.7);
  const [dineoutLiftPct, setDineoutLiftPct] = useState(35);

  const namedPersonas = students.filter((s) => s.isNamedPersona);

  const macro = useMemo(
    () =>
      computeMacroEconomics({
        campuses,
        studentsPerCampus: 2200,
        adoptionPct,
        ordersPerStudentMonth: 6,
        avgAov: 185,
        poolSharePct,
        avgPoolSize,
        commissionPct: 23,
        adPerOrder: 6,
        redemptionRate,
        dineoutLiftPct,
      }),
    [campuses, adoptionPct, poolSharePct, avgPoolSize, redemptionRate, dineoutLiftPct]
  );

  const modeARef = useMemo(() => computeModeA(avgPoolSize), [avgPoolSize]);
  const modeBRef = useMemo(() => computeModeB(avgPoolSize), [avgPoolSize]);

  const partnerForecast = useMemo(
    () =>
      buildMessAlertsForDate({
        students,
        menu: messMenu,
        date: formatDateISO(clockIso),
        slot: "dinner",
        tribes,
        isBadWeather,
        isExamWeek,
      }),
    [students, messMenu, clockIso, tribes, isBadWeather, isExamWeek]
  );

  const runGuidedStep = (idx: number) => {
    const step = GUIDED_STEPS[idx];
    if (!step) return;
    setGuidedIdx(idx);
    setPersona(step.persona);
    setClockIso(step.clock, true);
    setIframeRoute(step.route);
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
      {/* Top Bar */}
      <header className="px-5 py-3 border-b border-white/10 flex items-center justify-between gap-4 flex-wrap bg-[#0B1120]">
        <div className="flex items-center gap-3">
          <SwiggyWordmark />
          <span className="h-5 w-px bg-white/15" />
          <div>
            <div className="text-xs font-black tracking-wide text-[#FDBA74] uppercase">
              TEAM BIRYANI · Executive &amp; Judge Cockpit
            </div>
            <div className="text-[10.5px] text-white/60">
              Food for Thought Challenge 2.0 · Live MCP Prototype + CFO Sandbox
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Chip tone="green">
            <Activity className="w-2.5 h-2.5" /> {mcpTransport === "http" ? "HTTP JSON-RPC" : "In-Process MCP"}
          </Chip>
          <Chip tone="dark" className="border-white/20">
            <Clock className="w-2.5 h-2.5 text-[#FC8019]" /> {formatDateISO(clockIso)} · {formatTimeHHMM(clockIso)}
          </Chip>
          <Link
            href="/app/home"
            className="px-3 py-1.5 rounded-xl bg-[#FC8019] hover:bg-[#E46F0E] text-white text-xs font-extrabold transition"
          >
            Fullscreen App →
          </Link>
        </div>
      </header>

      {/* Main Split View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[430px_1fr] gap-5 p-3 sm:p-5 max-w-[1440px] w-full mx-auto">
        {/* Left Column: Live Phone Preview */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-1.5 w-full">
            {QUICK_ROUTES.map((rt) => (
              <button
                key={rt.href}
                onClick={() => setIframeRoute(rt.href)}
                className={cn(
                  "px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition cursor-pointer",
                  iframeRoute === rt.href
                    ? "bg-[#FC8019] text-white border-[#FC8019]"
                    : "bg-white/5 text-white/75 border-white/15 hover:bg-white/15"
                )}
              >
                {rt.label}
              </button>
            ))}
          </div>
          <div className="w-full max-w-[392px] h-[660px] sm:h-[740px] rounded-[36px] border-[8px] border-[#334155] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.55)] overflow-hidden">
            <iframe
              key={`${iframeRoute}_${personaId}`}
              src={iframeRoute}
              title="Swiggy Campus Mode Live Preview"
              className="w-full h-full border-0 bg-[#F5F6F8]"
            />
          </div>
        </div>

        {/* Right Column: Controls, MCP Trace, CFO Sandbox, Partner View */}
        <div className="space-y-4 min-w-0">
          <Tabs
            active={rightTab}
            onChange={setRightTab}
            className="bg-white/5 border-white/10"
            items={[
              { id: "controls", label: "Demo & Guided" },
              { id: "mcp", label: "MCP Trace", badge: traceEvents.length },
              { id: "backend", label: "Backend & Data" },
              { id: "cfo", label: "CFO Sandbox" },
              { id: "partner", label: "Partner View" },
            ]}
          />

          {/* TAB 1: DEMO CONTROLS & GUIDED AUTOPLAY */}
          {rightTab === "controls" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2.5">
                  <div className="text-xs font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Persona Switcher
                  </div>
                  <div className="space-y-1.5">
                    {namedPersonas.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setPersona(p.id)}
                        className={cn(
                          "w-full p-2 rounded-xl border text-left transition flex items-center justify-between cursor-pointer",
                          personaId === p.id
                            ? "bg-[#FC8019]/20 border-[#FC8019] text-white"
                            : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                        )}
                      >
                        <div>
                          <div className="text-xs font-extrabold">{p.firstName} ({p.dept})</div>
                          <div className="text-[10px] text-white/60">{p.tagline}</div>
                        </div>
                        {personaId === p.id && <Chip tone="orange">Active</Chip>}
                      </button>
                    ))}
                  </div>
                </Card>

                <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Simulated Clock &amp; Context
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {CLOCK_PRESETS.map((pr) => (
                      <button
                        key={pr.id}
                        onClick={() => setClockIso(pr.iso, true)}
                        className={cn(
                          "p-2 rounded-xl border text-left cursor-pointer transition",
                          clockIso === pr.iso
                            ? "bg-[#4F46E5]/30 border-[#818CF8]"
                            : "bg-white/5 border-white/10 hover:bg-white/10"
                        )}
                      >
                        <div className="text-xs font-black">{pr.label}</div>
                        <div className="text-[10px] text-white/65">{pr.sub}</div>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => setBadWeather(!isBadWeather)}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer",
                        isBadWeather ? "bg-[#4F46E5] border-[#818CF8]" : "bg-white/5 border-white/10 text-white/75"
                      )}
                    >
                      <CloudRain className="w-3.5 h-3.5" /> Rain: {isBadWeather ? "ON" : "OFF"}
                    </button>
                    <button
                      onClick={() => setExamWeek(!isExamWeek)}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer",
                        isExamWeek ? "bg-[#FC8019] border-[#FDBA74]" : "bg-white/5 border-white/10 text-white/75"
                      )}
                    >
                      <GraduationCap className="w-3.5 h-3.5" /> Exams: {isExamWeek ? "ON" : "OFF"}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                    <label className="flex items-center gap-2 font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={simulatedBots}
                        onChange={(e) => setSimulatedBots(e.target.checked)}
                        className="accent-[#1BA672]"
                      />
                      Simulated Campus Bots (60)
                    </label>
                    <button
                      onClick={resetDemoState}
                      className="text-[10.5px] font-bold text-[#FDBA74] inline-flex items-center gap-1 cursor-pointer hover:underline"
                    >
                      <RefreshCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>
                </Card>
              </div>

              {/* Guided Golden Path Walkthrough */}
              <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black uppercase tracking-wider text-[#34D399] flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5" /> Guided Golden-Path Demo (Video Recording Script)
                  </div>
                  <Button variant="primary" size="sm" onClick={() => runGuidedStep((guidedIdx + 1) % GUIDED_STEPS.length)}>
                    Next Step →
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                  {GUIDED_STEPS.map((st, idx) => (
                    <button
                      key={st.label}
                      onClick={() => runGuidedStep(idx)}
                      className={cn(
                        "p-2.5 rounded-xl border text-left transition cursor-pointer",
                        guidedIdx === idx ? "bg-[#1BA672]/20 border-[#34D399]" : "bg-white/5 border-white/10 hover:bg-white/10"
                      )}
                    >
                      <div className="text-xs font-extrabold">{st.label}</div>
                      <div className="text-[10px] text-white/65">{st.note}</div>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2: LIVE MCP TRACE INSPECTOR */}
          {rightTab === "mcp" && (
            <Card className="p-4 bg-[#0B1120] border-white/10 text-white space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xs font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" /> Real-Time Swiggy MCP + Campus MCP Trace
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMcpTransport(mcpTransport === "inprocess" ? "http" : "inprocess")}
                    className="px-2.5 py-1 rounded-lg bg-white/10 text-[10.5px] font-bold hover:bg-white/20 cursor-pointer"
                  >
                    Transport: {mcpTransport === "http" ? "HTTP JSON-RPC" : "In-Process"}
                  </button>
                  <button
                    onClick={clearTrace}
                    className="px-2 py-1 rounded-lg bg-white/10 text-[10.5px] font-bold hover:bg-white/20 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[#34D399] font-black">POST /api/mcp/swiggy</span> · 15 mirrored Swiggy tools (sim / live OAuth)
                </div>
                <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[#FDBA74] font-black">POST /api/mcp/campus</span> · 14 Campus Mode extension tools
                </div>
              </div>
              <div className="space-y-1.5 max-h-[460px] overflow-y-auto font-mono text-[11px]">
                {traceEvents.length === 0 ? (
                  <div className="text-center text-white/40 py-10">
                    Interact with the phone preview on the left to inspect live JSON-RPC MCP tool calls!
                  </div>
                ) : (
                  traceEvents.map((ev) => (
                    <div key={ev.id} className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">
                          <span className={ev.server === "campus-mcp" ? "text-[#FDBA74]" : "text-[#34D399]"}>
                            [{ev.server}]
                          </span>{" "}
                          {ev.tool}
                        </span>
                        <span className="text-[10px] text-white/55">{ev.ms}ms · {ev.transport}</span>
                      </div>
                      <div className="text-[10.5px] text-white/80">{ev.summary}</div>
                      <div className="text-[9.5px] text-white/45 truncate">{JSON.stringify(ev.args)}</div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {/* TAB 3: INTERACTIVE CFO ECONOMICS SANDBOX */}
          {rightTab === "cfo" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card className="p-3 bg-[#1E293B] border-white/10 text-white">
                  <div className="text-[10px] text-white/60 font-bold uppercase">Annualized GOV</div>
                  <div className="text-xl font-black text-[#FDBA74]">{formatINR(macro.totalGovCr)} Cr</div>
                  <div className="text-[9.5px] text-white/50">8.5 active mos/yr</div>
                </Card>
                <Card className="p-3 bg-[#1E293B] border-white/10 text-white">
                  <div className="text-[10px] text-white/60 font-bold uppercase">Delivery Saved</div>
                  <div className="text-xl font-black text-[#34D399]">{formatINR(macro.deliveryCostSavedCr)} Cr</div>
                  <div className="text-[9.5px] text-white/50">Rider surplus</div>
                </Card>
                <Card className="p-3 bg-[#1E293B] border-white/10 text-white">
                  <div className="text-[10px] text-white/60 font-bold uppercase">Coin Liability</div>
                  <div className="text-xl font-black text-white">{formatINR(macro.coinLiabilityCr)} Cr</div>
                  <div className="text-[9.5px] text-white/50">Locked in-app</div>
                </Card>
                <Card className="p-3 bg-[#1BA672] border-[#1BA672] text-white">
                  <div className="text-[10px] text-white/85 font-bold uppercase">Net Contribution</div>
                  <div className="text-xl font-black">{formatINR(macro.netContributionCr)} Cr</div>
                  <div className="text-[9.5px] text-white/90">+{formatINR(macro.perOrderSwingInr)}/pooled ord</div>
                </Card>
              </div>

              <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" /> Interactive Assumptions (Drag Live!)
                  </div>
                  <Chip tone="amber">Illustrative Model</Chip>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Campuses</span><strong>{campuses}</strong></div>
                    <input type="range" min={10} max={1500} step={10} value={campuses} onChange={(e) => setCampuses(Number(e.target.value))} className="w-full accent-[#FC8019]" />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Student Adoption %</span><strong>{adoptionPct}%</strong></div>
                    <input type="range" min={5} max={60} value={adoptionPct} onChange={(e) => setAdoptionPct(Number(e.target.value))} className="w-full accent-[#FC8019]" />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Pooled Orders %</span><strong>{poolSharePct}%</strong></div>
                    <input type="range" min={10} max={80} value={poolSharePct} onChange={(e) => setPoolSharePct(Number(e.target.value))} className="w-full accent-[#1BA672]" />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Avg Pool Size (N)</span><strong>{avgPoolSize}</strong></div>
                    <input type="range" min={2} max={6} value={avgPoolSize} onChange={(e) => setAvgPoolSize(Number(e.target.value))} className="w-full accent-[#1BA672]" />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Coin Redemption %</span><strong>{Math.round(redemptionRate * 100)}%</strong></div>
                    <input type="range" min={30} max={100} value={Math.round(redemptionRate * 100)} onChange={(e) => setRedemptionRate(Number(e.target.value) / 100)} className="w-full accent-[#4F46E5]" />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between"><span>Dineout Lift %</span><strong>{dineoutLiftPct}%</strong></div>
                    <input type="range" min={0} max={80} value={dineoutLiftPct} onChange={(e) => setDineoutLiftPct(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
                  </label>
                </div>
              </Card>

              <Card className="p-4 bg-[#1E293B] border-white/10 text-white">
                <div className="text-xs font-black uppercase tracking-wider text-[#34D399] mb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5" /> Per-Pool Proof at N={avgPoolSize}
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-black text-[#FDBA74]">Mode A: Shared Bag</div>
                    <div>Per-student fee: <strong>₹{modeARef.perPersonFee}</strong> (saves ₹{modeARef.cashSavedPerStudent})</div>
                    <div>Rider cost: ₹{modeARef.riderCost} vs ₹{avgPoolSize * 42} solo</div>
                    <div className="text-[#34D399] font-bold">Swiggy Net: {formatINR(modeARef.swiggyDeliveryNet)} vs {formatINR(modeARef.soloCounterfactual)} solo</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
                    <div className="font-black text-[#818CF8]">Mode B: Ride Along</div>
                    <div>Anchor / Joiner Coins: <strong>{modeBRef.anchorCoins} / {modeBRef.joinerCoins}</strong></div>
                    <div>Surplus: ₹{modeBRef.surplus} (65% to students)</div>
                    <div className="text-[#34D399] font-bold">Swiggy Net: {formatINR(modeBRef.swiggyDeliveryNet)} vs {formatINR(modeBRef.soloCounterfactual)} solo</div>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2B: LIVE PERSISTENT BACKEND & REST API EXPLORER */}
          {rightTab === "backend" && <BackendInspector />}

          {/* TAB 4: PARTNER DEMAND FORECAST */}
          {rightTab === "partner" && (
            <div className="space-y-4">
              <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1.5">
                  <Store className="w-4 h-4" /> Anonymized Restaurant Demand Forecast
                </div>
                <div className="p-3 rounded-xl bg-[#FC8019]/15 border border-[#FC8019]/40 text-sm font-bold">
                  Predicted skip demand tonight ({formatDateISO(clockIso)}):{" "}
                  <span className="text-[#FDBA74] text-lg font-black">{partnerForecast.totalPredictedSkips} students</span>{" "}
                  for <strong>{partnerForecast.day?.meals.dinner[0]}</strong>.
                </div>
                <div className="text-xs text-white/75">
                  Partner kitchens can bid for the featured <em>Mess-Escape Combo</em> slot — directly lifting Swiggy&apos;s high-margin Ad Take-Rate!
                </div>
              </Card>

              <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2">
                <div className="text-xs font-black uppercase tracking-wider text-[#34D399] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Active City Run Commitments
                </div>
                {cityRuns.map((cr) => (
                  <div key={cr.id} className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-extrabold">{cr.restaurantName}</div>
                      <div className="text-[10.5px] text-white/60">{cr.dealText}</div>
                    </div>
                    <Chip tone={cr.committedIds.length >= cr.targetCount ? "green" : "orange"}>
                      {cr.committedIds.length}/{cr.targetCount}
                    </Chip>
                  </div>
                ))}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Persistent Honesty Footer */}
      <footer className="px-5 py-2.5 border-t border-white/10 bg-[#0B1120] text-center text-[10.5px] text-white/60">
        TEAM BIRYANI Prototype · Sandbox data via Simulated Swiggy MCP · Live mode connects to{" "}
        <span className="font-mono text-white/80">mcp.swiggy.com</span> via OAuth 2.1 (read-only) · Zero real orders placed
      </footer>
    </div>
  );
}

export default function JudgePage() {
  return (
    <CampusProviders>
      <JudgeConsoleInner />
    </CampusProviders>
  );
}
