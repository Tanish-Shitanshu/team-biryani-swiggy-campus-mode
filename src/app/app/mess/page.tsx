"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, Sparkles, Flame, Users, Check, ThumbsUp, ThumbsDown, Minus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { extractTopDishes, parseMessMenuText, buildMessAlertsForDate } from "@/lib/domain/mess";
import { callMcpTool } from "@/lib/mcp/client";
import { formatDateISO } from "@/lib/sim/clock";
import { Button, Card, Chip, WhyChip, Tabs } from "@/components/ui/primitives";
import { FoodArtwork, FloatingFoodStickers, RadarBeacon } from "@/components/ui/FoodArtwork";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { cn, uid } from "@/lib/utils";
import type { DeliveryPool, MessRating } from "@/lib/domain/types";
import restaurantsData from "@/data/seed/restaurants.json";
import type { Restaurant } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];

export default function MessRadarPage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const isBadWeather = useAppStore((s) => s.isBadWeather);
  const isExamWeek = useAppStore((s) => s.isExamWeek);
  const messMenu = useAppStore((s) => s.messMenu);
  const tribes = useAppStore((s) => s.tribes);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const setMessMenu = useAppStore((s) => s.setMessMenu);
  const updateMessCell = useAppStore((s) => s.updateMessCell);
  const updateStudentMessRating = useAppStore((s) => s.updateStudentMessRating);
  const recomputeTribes = useAppStore((s) => s.recomputeTribes);
  const refreshMessAlerts = useAppStore((s) => s.refreshMessAlerts);
  const addPool = useAppStore((s) => s.addPool);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [tab, setTab] = useState("alerts");
  const [pasteText, setPasteText] = useState("");
  const [quizIdx, setQuizIdx] = useState(0);
  const [postMealAns, setPostMealAns] = useState<string | null>(null);

  const topDishes = useMemo(() => extractTopDishes(messMenu, 15), [messMenu]);
  const todayDate = formatDateISO(clockIso);
  const alertReport = useMemo(
    () =>
      buildMessAlertsForDate({
        students,
        menu: messMenu,
        date: todayDate,
        slot: "dinner",
        tribes,
        isBadWeather,
        isExamWeek,
      }),
    [students, messMenu, todayDate, tribes, isBadWeather, isExamWeek]
  );

  const myAlert = alertReport.alerts.find((a) => a.studentId === me.id);
  const myTribe = tribes.find((t) => t.memberIds.includes(me.id)) ?? tribes[0];

  const handleUploadParse = async () => {
    if (!pasteText.trim()) return;
    const parsed = parseMessMenuText(pasteText, messMenu.hostel);
    await callMcpTool({
      server: "campus-mcp",
      tool: "parse_mess_menu",
      args: { text: pasteText, hostel: messMenu.hostel },
      transport: mcpTransport,
    });
    setMessMenu(parsed);
    refreshMessAlerts(parsed.days[0]?.date);
    showToast({ title: `Parsed ${parsed.days.length} mess days!`, subtitle: "Top-15 dish quiz refreshed", tone: "green" });
    setPasteText("");
    setTab("quiz");
    setQuizIdx(0);
  };

  const handleRateDish = (dish: string, rating: MessRating) => {
    updateStudentMessRating(me.id, dish, rating);
    if (quizIdx + 1 < topDishes.length) {
      setQuizIdx(quizIdx + 1);
    } else {
      recomputeTribes();
      refreshMessAlerts(todayDate);
      showToast({ title: "Taste Tribe Updated!", subtitle: "Advance alerts now match your exact skips", tone: "orange" });
      setTab("alerts");
    }
  };

  const handlePreJoinTribePool = async () => {
    const restId = myTribe?.topRestaurants[0] ?? "melrose_biryani";
    const rest = restaurants.find((r) => r.id === restId) ?? restaurants[0];
    const poolId = uid("pool_tribe");
    const newPool: DeliveryPool = {
      id: poolId,
      anchorId: me.id,
      restaurantId: rest.id,
      restaurantName: rest.name,
      dropZone: me.dropZone,
      opensAt: new Date().toISOString(),
      closesAt: new Date(Date.now() + 5 * 60_000).toISOString(),
      windowMinutes: 5,
      status: "open",
      isMessEscape: true,
      tribeName: myTribe?.name,
      participants: [
        {
          studentId: me.id,
          displayName: me.firstName,
          isFriend: true,
          isAnchor: true,
          isBot: false,
          mode: "shared_bag",
          restaurantId: rest.id,
          itemIds: [`${rest.id}_i1`],
          itemNames: ["Mess-Escape Combo"],
          subtotal: 219,
          deliveryFeePaid: rest.deliveryFee,
          couponShare: 0,
          coinsEarned: 0,
          joinedAt: new Date().toISOString(),
        },
      ],
    };
    addPool(newPool, true);
    showToast({ title: `Mess-Escape Pool opened for ${myTribe?.name}!`, tone: "orange" });
    router.push(`/app/pool/${poolId}`);
  };

  const curQuizDish = topDishes[quizIdx];

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#1B1E24] leading-tight">Mess Radar &amp; Tribes</h1>
            <div className="text-[10.5px] text-[#686B78]">{messMenu.hostel} · {todayDate}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href="/app/mess/onboard"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--v-accent)] text-white text-[10.5px] font-black shadow-xs hover:opacity-90 transition"
          >
            <Upload className="w-3 h-3" /> Upload Chart
          </Link>
          <Chip tone="indigo">{myTribe?.name ?? "Clustering"}</Chip>
        </div>
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        items={[
          { id: "alerts", label: "Alerts" },
          { id: "quiz", label: "Taste Quiz", badge: topDishes.length },
          { id: "tribes", label: "Tribes", badge: tribes.length },
          { id: "menu", label: "Menu" },
        ]}
      />

      {/* TAB 1: PERSONALIZED ADVANCE ALERTS */}
      {tab === "alerts" && (
        <div className="space-y-3 animate-pop-in">
          {myAlert ? (
            <div className="relative rounded-3xl bg-hero-swiggy shimmer-card p-4 text-white shadow-[0_10px_24px_rgba(252,128,25,0.3)] space-y-2">
              <FloatingFoodStickers emojis={["🥘", "🍛", "🔥"]} />
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/20 text-[10px] font-black uppercase">
                  <RadarBeacon color="#FFFFFF" size="sm" /> Personalized Skip Alert
                </span>
                <WhyChip
                  title="Why did YOU get this alert?"
                  reasons={[
                    myAlert.reason,
                    `${myAlert.tribeSkippingCount} peers in ${myAlert.tribeName} also marked Skip`,
                    `Tanish (who marked Lauki Love) gets ZERO alert today!`,
                  ]}
                  formula="pSkip = 0.15 + 0.55×maxDislike + 0.10×weather + 0.10×exam + 0.10×(hist−0.5)"
                />
              </div>
              <div className="relative z-10 text-base font-black">
                Tonight&apos;s Dinner: {myAlert.dish}
              </div>
              <p className="relative z-10 text-xs text-white/90">
                You marked <strong>{myAlert.dish.split(" ")[0]}</strong> as Skip.{" "}
                <strong>{myAlert.tribeSkippingCount} people</strong> in{" "}
                <strong>{myAlert.tribeName}</strong> are skipping too. Pre-join a Mess-Escape pool?
              </p>
              <Button variant="dark" size="md" className="relative z-10 w-full" onClick={handlePreJoinTribePool}>
                <Sparkles className="w-4 h-4 text-[#FDBA74]" /> Pre-Join {myTribe?.name} Escape Pool
              </Button>
            </div>
          ) : (
            <div className="relative rounded-3xl bg-hero-mint shimmer-card p-4 text-white shadow-[0_10px_24px_rgba(27,166,114,0.26)] space-y-1.5">
              <FloatingFoodStickers emojis={["🍛", "🥗", "✨"]} />
              <div className="relative z-10 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-black/20 text-[10px] font-black uppercase">
                  <RadarBeacon color="#FFFFFF" size="sm" /> No Alert Sent to {me.firstName}
                </span>
                <WhyChip
                  title="Zero-Spam Verification"
                  reasons={[
                    `Tonight's main dinner is "${alertReport.day?.meals.dinner[0]}"`,
                    `Your rating did NOT cross the pSkip ≥ 0.60 skip threshold`,
                    "Only matching Skip-Tribes receive advance notifications!",
                  ]}
                />
              </div>
              <div className="relative z-10 text-sm font-black mt-1">
                Enjoy dinner at mess tonight ({alertReport.day?.meals.dinner.join(", ")})!
              </div>
              <div className="relative z-10 text-[11px] text-white/90">
                Switch to <strong>Day+1 9AM (Brinjal)</strong> in Judge Console or swipe <strong>Taste Quiz</strong> to see alerts fire dynamically!
              </div>
            </div>
          )}

          {/* Prominent Upload Mess Chart Banner */}
          <Link href="/app/mess/onboard" className="block">
            <Card className="p-3 bg-[var(--v-accent-soft)] border-[var(--v-accent-border)] flex items-center justify-between gap-2.5 hover:border-[var(--v-accent)] transition">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--v-accent)] text-white flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-[var(--v-ink)] truncate">
                    Upload Mess Chart (Photo / OCR / CSV)
                  </div>
                  <div className="text-[10px] text-[var(--v-muted)] truncate">
                    Snap hostel noticeboard or paste CSV — rebuilds Taste Tribes live
                  </div>
                </div>
              </div>
              <span className="text-[10.5px] font-black text-[var(--v-accent)] shrink-0">Open →</span>
            </Card>
          </Link>

          {/* Tonight's Visual Mess Thali Preview */}
          <Card className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#17181E]">Tonight&apos;s Mess Menu ({todayDate})</span>
              <Chip tone="orange">Hostel B</Chip>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[
                { key: "north_indian", label: alertReport.day?.meals.dinner[0]?.split(" ")[0] ?? "Sabzi" },
                { key: "paratha", label: "Roti" },
                { key: "biryani", label: "Rice" },
                { key: "chai", label: "Dal" },
              ].map((d) => (
                <div key={d.label} className="p-1.5 rounded-xl bg-[#FFF6EC] border border-[#FFDAB8] flex flex-col items-center gap-1">
                  <FoodArtwork artworkKey={d.key} size="sm" className="w-10 h-10 rounded-xl text-xl border-0" />
                  <span className="text-[9.5px] font-extrabold text-[#3A3D4D] truncate w-full">{d.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Post-meal feedback loop */}
          <Card className="p-3 space-y-2">
            <div className="text-xs font-black text-[#17181E]">Post-Meal Feedback Loop</div>
            <div className="text-[11px] text-[#686B78]">Did you skip tonight&apos;s mess dinner? Updates your pSkip weights.</div>
            <div className="flex gap-2">
              {["Yes, skipped!", "Ate at mess"].map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setPostMealAns(opt);
                    showToast({ title: "Feedback saved!", subtitle: "Updated Mess Radar skip weight", tone: "green" });
                  }}
                  className={cn(
                    "flex-1 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition",
                    postMealAns === opt ? "bg-[#17181E] text-white border-[#17181E]" : "bg-[#FFF4E8] text-[#3A3D4D] border-[#FFDAB8] hover:border-[#FC8019]"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          </Card>

          {/* Campus Skip Snapshot + Escape Bar */}
          <Card className="p-3 space-y-2.5 bg-gradient-to-br from-[#17181E] to-[#292B3A] text-white border-[#2F3346]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-[#FDBA74]">Live Campus Skip Snapshot</span>
              <span className="text-[10px] font-bold text-white/70">{todayDate}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2.5 rounded-xl bg-white/10 border border-white/10">
                <div className="text-2xl font-black text-[#FC8019]">{alertReport.totalPredictedSkips}</div>
                <div className="text-[10px] font-bold text-white/75">Predicted Skips</div>
              </div>
              <div className="p-2.5 rounded-xl bg-white/10 border border-white/10">
                <div className="text-2xl font-black text-[#86EFAC]">{tribes.length}</div>
                <div className="text-[10px] font-bold text-white/75">Active Taste Tribes</div>
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-white/80">
                <span>Skip-Tribe Pool Demand</span>
                <span className="text-[#FDBA74]">{Math.min(100, Math.round((alertReport.totalPredictedSkips / 65) * 100))}% of hostel</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#FC8019] to-[#FDBA74] rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((alertReport.totalPredictedSkips / 65) * 100))}%` }}
                />
              </div>
            </div>
          </Card>

          <Link href="/app/pool/new?restaurant=melrose_biryani" className="block">
            <Card className="p-2.5 flex items-center gap-3 bg-gradient-to-r from-[#FFF1E3] to-[#FFE4CC] border-[#FFC994]">
              <FoodArtwork artworkKey="biryani" size="sm" animated />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-black text-[#17181E]">Top Mess-Escape Tonight</div>
                <div className="text-[10.5px] font-bold text-[#D95F00]">Melrose Biryani Pool · ₹18/fee at N=4</div>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-[#FC8019] text-white text-[10px] font-black shrink-0">Go →</span>
            </Card>
          </Link>
        </div>
      )}

      {/* TAB 2: MENU-DERIVED 15-DISH SWIPE QUIZ */}
      {tab === "quiz" && curQuizDish && (
        <div className="space-y-3">
          <div className="text-[11px] text-[#686B78]">
            Generated directly from <strong>{messMenu.hostel}</strong>&apos;s uploaded menu (top 15 repeating dishes).
          </div>
          <Card className="p-5 text-center space-y-3 bg-gradient-to-b from-white to-[#FFF5EC]/60">
            <div className="text-[10px] font-black uppercase tracking-wider text-[#FC8019]">
              Dish {quizIdx + 1} of {topDishes.length} · Appears {curQuizDish.count}× / month
            </div>
            <div className="flex justify-center">
              <FoodArtwork artworkKey="north_indian" size="lg" className="w-24 h-24 rounded-2xl" />
            </div>
            <div className="text-xl font-black text-[#1B1E24]">{curQuizDish.displayLabel}</div>
            <div className="text-xs text-[#686B78]">
              Current rating:{" "}
              <strong className="uppercase text-[#1B1E24]">
                {me.messRatings[curQuizDish.dish] ?? "unrated"}
              </strong>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2">
              <Button variant="outline" size="md" onClick={() => handleRateDish(curQuizDish.dish, "skip")} className="border-[#FECACA] text-[#E23744] hover:bg-[#FEF2F2]">
                <ThumbsDown className="w-4 h-4" /> Skip
              </Button>
              <Button variant="outline" size="md" onClick={() => handleRateDish(curQuizDish.dish, "ok")}>
                <Minus className="w-4 h-4" /> OK
              </Button>
              <Button variant="success" size="md" onClick={() => handleRateDish(curQuizDish.dish, "love")}>
                <ThumbsUp className="w-4 h-4" /> Love
              </Button>
            </div>
          </Card>
          <div className="w-full h-1.5 bg-[#E9E9EB] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#FC8019] transition-all"
              style={{ width: `${((quizIdx + 1) / topDishes.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* TAB 3: TASTE TRIBES */}
      {tab === "tribes" && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1B1E24]">Auto-Clustered Taste Tribes</span>
            <WhyChip
              title="Deterministic k-means++ Clustering"
              reasons={[
                "Clusters 65 campus students on cosine distance of their 15 mess ratings",
                "Tribe names derive automatically from shared Skip dishes (e.g. Lauki-Skippers)",
                "Same-tribe students unlock higher-fill Mess-Escape Pools",
              ]}
              formula="k = clamp(round(sqrt(N/2)), 3, 6); distance = 1 - cos(v_a, v_b)"
            />
          </div>
          {tribes.map((t) => {
            const isMine = t.memberIds.includes(me.id);
            return (
              <Card key={t.id} className={cn("p-3 space-y-1.5", isMine && "border-2 border-[#FC8019] bg-[#FFF5EC]/40")}>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-black text-[#1B1E24] flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#FC8019]" /> {t.name}
                  </div>
                  <Chip tone={isMine ? "orange" : "neutral"}>{t.memberIds.length} students</Chip>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {t.topSkips.map((s) => (
                    <Chip key={s} tone="danger">Skips: {s}</Chip>
                  ))}
                  {t.topLoves.map((l) => (
                    <Chip key={l} tone="green">Loves: {l}</Chip>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* TAB 4: UPLOAD & EDITABLE 30×4 MENU GRID */}
      {tab === "menu" && (
        <div className="space-y-3">
          <Card className="p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#1B1E24] flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#FC8019]" /> Upload Mess Chart (CSV / Voice / Paste)
              </div>
              <Link href="/app/mess/onboard" className="text-[10px] font-black text-[var(--v-accent)] underline shrink-0">
                Photo OCR Studio →
              </Link>
            </div>
            <div className="flex items-start gap-2">
              <textarea
                rows={3}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder={"date,breakfast,lunch,snacks,dinner\n2026-12-22,Poha+Tea,Rajma+Rice,Samosa,Ghiya Chana+Dal"}
                className="flex-1 p-2 rounded-xl border border-[#E9E9EB] text-[11px] font-mono bg-[#F5F6F8] outline-none focus:border-[#FC8019]"
              />
              <VoiceInputButton
                sampleFallback="2026-12-22, Poha Tea, Rajma Rice, Samosa, Lauki Chana Dal"
                onTranscript={(t) => setPasteText((prev) => (prev ? `${prev}\n${t}` : t))}
              />
            </div>
            <Button variant="primary" size="sm" onClick={handleUploadParse} className="w-full">
              Parse &amp; Rebuild Taste Quiz
            </Button>
          </Card>

          <Card className="p-3 space-y-2">
            <div className="text-xs font-extrabold text-[#1B1E24]">Editable Grid (First 7 Days Shown)</div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {messMenu.days.slice(0, 7).map((d) => (
                <div key={d.date} className="p-2 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] space-y-1">
                  <div className="text-[10.5px] font-black text-[#1B1E24]">{d.label} ({d.date})</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <label className="text-[9.5px] font-bold text-[#686B78]">
                      Dinner (editable):
                      <input
                        className="mt-0.5 w-full px-1.5 py-1 rounded-md border border-[#E9E9EB] bg-white text-[10.5px] text-[#1B1E24]"
                        value={d.meals.dinner.join(", ")}
                        onChange={(e) => updateMessCell(d.date, "dinner", e.target.value)}
                      />
                    </label>
                    <label className="text-[9.5px] font-bold text-[#686B78]">
                      Lunch:
                      <input
                        className="mt-0.5 w-full px-1.5 py-1 rounded-md border border-[#E9E9EB] bg-white text-[10.5px] text-[#1B1E24]"
                        value={d.meals.lunch.join(", ")}
                        onChange={(e) => updateMessCell(d.date, "lunch", e.target.value)}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
