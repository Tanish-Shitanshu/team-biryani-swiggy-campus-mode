"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  MapPin,
  Mic,
  Sparkles,
  Users,
  UtensilsCrossed,
  Bus,
  PartyPopper,
  Flame,
  CloudRain,
  ChevronRight,
  Clock,
  Coins,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CAMPUS_CONFIG, getHostelById, getDropZoneById } from "@/config/campus";
import { extractTopDishes, buildMessAlertsForDate } from "@/lib/domain/mess";
import { getStudentCoinBalance } from "@/lib/domain/coins";
import { formatDateISO, formatTimeHHMM } from "@/lib/sim/clock";
import { Card, Chip, WhyChip } from "@/components/ui/primitives";
import {
  FoodArtwork,
  CampusTicker,
  VoiceWaveBars,
  RadarBeacon,
  FloatingFoodStickers,
} from "@/components/ui/FoodArtwork";
import { Countdown } from "@/components/ui/Countdown";
import restaurantsData from "@/data/seed/restaurants.json";
import type { Restaurant } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];

const CRAVING_STORIES = [
  { key: "biryani", label: "Biryani", href: "/app/pool/new?restaurant=melrose_biryani", ring: "from-[#FC8019] to-[#FF3D68]" },
  { key: "egg", label: "Omelette", href: "/app/speakpay", ring: "from-[#F59E0B] to-[#FC8019]" },
  { key: "chai", label: "Chai", href: "/app/speakpay", ring: "from-[#EA580C] to-[#F59E0B]" },
  { key: "pizza", label: "Pizza", href: "/app/envelopes", ring: "from-[#E11D48] to-[#FC8019]" },
  { key: "momos", label: "Momos", href: "/app/pool/new", ring: "from-[#0284C7] to-[#6366F1]" },
  { key: "dessert", label: "Waffles", href: "/app/vibe", ring: "from-[#DB2777] to-[#8B5CF6]" },
  { key: "healthy", label: "Protein", href: "/app/speakpay", ring: "from-[#10B981] to-[#0EA5E9]" },
  { key: "roll", label: "Rolls", href: "/app/speakpay", ring: "from-[#D97706] to-[#E11D48]" },
];

export default function HomePage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const isBadWeather = useAppStore((s) => s.isBadWeather);
  const isExamWeek = useAppStore((s) => s.isExamWeek);
  const weatherInfo = useAppStore((s) => s.weatherInfo);
  const messMenu = useAppStore((s) => s.messMenu);
  const tribes = useAppStore((s) => s.tribes);
  const pools = useAppStore((s) => s.pools);
  const coinTxs = useAppStore((s) => s.coinTxs);
  const orders = useAppStore((s) => s.orders);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const hostel = getHostelById(me.hostelId);
  const dropZone = getDropZoneById(me.dropZone);
  const coinBalance = getStudentCoinBalance(coinTxs, me.id);
  const openPools = pools.filter((p) => p.status === "open");
  const myActiveOrder = orders.find((o) => o.studentId === me.id && o.status !== "delivered");

  const messDigest = useMemo(() => {
    const date = formatDateISO(clockIso);
    const res = buildMessAlertsForDate({
      students,
      menu: messMenu,
      date,
      slot: "dinner",
      tribes,
      isBadWeather,
      isExamWeek,
    });
    const myAlert = res.alerts.find((a) => a.studentId === me.id);
    return { ...res, myAlert };
  }, [students, messMenu, clockIso, tribes, isBadWeather, isExamWeek, me.id]);

  const topDishesCount = useMemo(() => extractTopDishes(messMenu, 15).length, [messMenu]);
  const campusSpots = restaurants.filter((r) => r.area === "campus").slice(0, 6);

  const tickerItems = [
    `${messDigest.totalPredictedSkips} skipping mess tonight`,
    "5-min Pool saves ₹15–₹25/student",
    "SpeakPay: Bread omelette in 4s",
    "City Run: 16/20 at Roma Trattoria",
    "ClubSync: Free hackathon meal boxes",
    "0 Coins needed on first SpeakPay order",
  ];

  return (
    <div className="px-3.5 py-3 space-y-3.5">
      {/* Verified Campus Location & Coins Header */}
      <div className="flex items-start justify-between gap-2 animate-pop-in">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] font-black text-[#17181E]">
            <MapPin className="w-4 h-4 text-[#FC8019] shrink-0" />
            <span className="truncate">{dropZone.name}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#0E8F60] bg-[#E6FAF1] border border-[#B7EBCE] px-1.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              {CAMPUS_CONFIG.name} · {hostel.shortName}
            </span>
            {hostel.curfewHour && (
              <Chip tone="danger">Curfew {hostel.curfewHour}</Chip>
            )}
          </div>
        </div>
        <Link
          href="/app/wallet"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-[#17181E] to-[#2C2F40] text-white shadow-sm shrink-0 hover:scale-[1.03] transition"
        >
          <Coins className="w-3.5 h-3.5 text-[#FDBA74]" />
          <span className="text-xs font-black">{coinBalance}</span>
        </Link>
      </div>

      {/* Live Infinite Campus Ticker Tape */}
      <CampusTicker items={tickerItems} />

      {/* Animated SpeakPay Hero Card with Floating Food Stickers */}
      <Link
        href="/app/speakpay"
        className="block relative rounded-3xl bg-hero-swiggy shimmer-card p-4 text-white shadow-[0_12px_28px_rgba(252,128,25,0.34)] active:scale-[0.99] transition animate-pop-in"
      >
        <FloatingFoodStickers emojis={["🍳", "🍛", "🧋"]} />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/20 backdrop-blur text-[9.5px] font-black uppercase tracking-wider">
                <Sparkles className="w-3 h-3" /> SpeakPay · 4-Sec Checkout
              </span>
              <VoiceWaveBars colorClass="bg-white/90" className="h-3" />
            </div>
            <div className="text-[16px] font-black mt-1.5 leading-snug tracking-tight">
              &ldquo;Bread omelette&rdquo; or &ldquo;My usual roll&rdquo;
            </div>
            <div className="text-[10.5px] font-semibold text-white/90 mt-0.5">
              Best 2 picks → straight to UPI · Works with 0 Coins
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white text-[#FC8019] shadow-lg flex items-center justify-center shrink-0">
            <Mic className="w-6 h-6" />
          </div>
        </div>
      </Link>

      {/* Scrollable Gen Z Craving Stories Strip */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
        {CRAVING_STORIES.map((story) => (
          <Link key={story.key} href={story.href} className="flex flex-col items-center gap-1 shrink-0 group">
            <div className={`p-[2.5px] rounded-[20px] bg-gradient-to-tr ${story.ring} group-hover:scale-105 transition`}>
              <div className="p-[2px] bg-white rounded-[17px]">
                <FoodArtwork artworkKey={story.key} size="sm" className="w-11 h-11 rounded-[14px] text-xl border-0" />
              </div>
            </div>
            <span className="text-[10px] font-extrabold text-[#3A3D4D]">{story.label}</span>
          </Link>
        ))}
      </div>

      {/* Active Order Tracking Strip */}
      {myActiveOrder && (
        <Link href="/app/speakpay" className="block">
          <Card className="p-3 bg-gradient-to-r from-[#E6FAF1] to-[#DCFCE7] border-[#86EFAC]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RadarBeacon color="#1BA672" />
                <div>
                  <div className="text-[10px] font-black text-[#0E8F60] uppercase tracking-wider">
                    Live Order · {myActiveOrder.status.replace("_", " ")}
                  </div>
                  <div className="text-xs font-extrabold text-[#17181E]">
                    {myActiveOrder.restaurantName} · ₹{myActiveOrder.total}
                  </div>
                </div>
              </div>
              <Chip tone="green">{myActiveOrder.etaMin} min</Chip>
            </div>
          </Card>
        </Link>
      )}

      {/* Live Campus Delivery Pool Banner (Real-Time!) */}
      {openPools.length > 0 && (
        <div className="space-y-2">
          {openPools.slice(0, 2).map((pool) => {
            const isMember = pool.participants.some((p) => p.studentId === me.id);
            const anchor = students.find((s) => s.id === pool.anchorId);
            const isFriend = anchor?.friends.includes(me.id) || me.friends.includes(pool.anchorId);
            const displayWho = isFriend && anchor ? `${anchor.firstName}` : "A student nearby";
            return (
              <Link key={pool.id} href={`/app/pool/${pool.id}`} className="block">
                <Card className="relative p-3.5 bg-hero-midnight shimmer-card text-white border-[#2E3245]">
                  <FloatingFoodStickers emojis={["🍛", "⚡"]} />
                  <div className="relative z-10 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <RadarBeacon color="#1BA672" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">
                          {isMember ? "Your Active Delivery Pool" : "Live Campus Pool Open!"}
                        </span>
                      </div>
                      <div className="text-xs font-black mt-1 truncate">
                        {isMember ? pool.restaurantName : `${displayWho} ordered from ${pool.restaurantName}`}
                      </div>
                      <div className="text-[10.5px] text-white/80 mt-0.5">
                        {pool.participants.length}/6 joined · Save ₹22–₹24/student
                      </div>
                    </div>
                    <div className="text-right shrink-0 bg-white/10 backdrop-blur px-2.5 py-1 rounded-xl border border-white/15">
                      <Countdown closesAt={pool.closesAt} className="text-sm font-black text-[#FDBA74]" />
                      <div className="text-[8.5px] text-white/70 uppercase font-bold">Left</div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Weather + Personalized Mess Radar Card */}
      <Card className="p-3 bg-gradient-to-br from-white to-[#FFF4E8] border-[#FFDAB8]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-lg bg-[#EEF0FF] flex items-center justify-center">
              <CloudRain className="w-3.5 h-3.5 text-[#5046E5]" />
            </span>
            <span className="text-[11px] font-extrabold text-[#17181E]">
              {weatherInfo.tempC}°C · {isBadWeather ? "Rainy/Chilly" : weatherInfo.condition}
            </span>
          </div>
          <span className="text-[10px] font-extrabold text-[#D95F00] bg-[#FFF1E3] px-2 py-0.5 rounded-full flex items-center gap-1 border border-[#FFD1A6]">
            <Clock className="w-3 h-3" /> {formatTimeHHMM(clockIso)}
          </span>
        </div>

        {messDigest.myAlert ? (
          <div className="rounded-2xl bg-gradient-to-r from-[#FFF0E0] to-[#FFE2C6] border border-[#FFBE85] p-3 relative overflow-hidden">
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Chip tone="orange">
                    <Flame className="w-2.5 h-2.5" /> Skip Alert
                  </Chip>
                  <WhyChip
                    title="Why am I seeing this Mess alert?"
                    reasons={[
                      messDigest.myAlert.reason,
                      `${messDigest.myAlert.tribeSkippingCount} members of ${messDigest.myAlert.tribeName} predicted skipping`,
                      `Alert fires only when pSkip ≥ 0.60 (${messDigest.myAlert.probability})`,
                    ]}
                    formula="pSkip = 0.15 + 0.55×maxDislike + 0.10×weather + 0.10×exam + 0.10×(hist−0.5)"
                  />
                </div>
                <div className="text-xs font-black text-[#17181E] mt-1">
                  Dinner: {messDigest.myAlert.dish}
                </div>
                <div className="text-[10.5px] text-[#5C3A1E] font-semibold mt-0.5">
                  {messDigest.myAlert.tribeSkippingCount} {messDigest.myAlert.tribeName} skipping too.
                </div>
              </div>
              <Link
                href="/app/mess"
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FC8019] to-[#FF5E1A] text-white text-[10.5px] font-black shadow-sm shrink-0"
              >
                Escape
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-r from-[#E6FAF1] to-[#D1FAE5] border border-[#86EFAC] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <RadarBeacon color="#1BA672" size="sm" />
                <span className="text-[10px] font-black text-[#0E8F60] uppercase tracking-wider">
                  No Skip Alert for {me.firstName}
                </span>
              </div>
              <div className="text-xs font-black text-[#17181E] mt-0.5 truncate">
                Dinner: {messDigest.day?.meals.dinner[0]} (you like it!)
              </div>
              <div className="text-[10px] font-semibold text-[#166534]">
                {messDigest.totalPredictedSkips} peers skipping · {topDishesCount} dishes mapped
              </div>
            </div>
            <Link href="/app/mess" className="text-[10.5px] font-black text-[#0E8F60] bg-white px-2.5 py-1.5 rounded-xl border border-[#86EFAC] shrink-0">
              Radar →
            </Link>
          </div>
        )}
      </Card>

      {/* 4 Vibrant Gen Z Tinted Campus Feature Tiles (2-col mobile, 4-col laptop!) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:gap-3.5">
        <Link href="/app/envelopes" className="block group">
          <div className="relative overflow-hidden p-3 h-full rounded-2xl bg-gradient-to-br from-[#EEF0FF] via-[#E0E4FF] to-[#F3E8FF] border border-[#C7CBFF] shadow-xs group-hover:-translate-y-0.5 transition">
            <span className="absolute -right-1 -bottom-1 text-3xl opacity-25 select-none animate-float-slow">🍕</span>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#5046E5] to-[#7C3AED] text-white flex items-center justify-center mb-2 shadow-sm">
              <PartyPopper className="w-4 h-4" />
            </div>
            <div className="text-xs font-black text-[#1E1B4B]">Party Envelopes</div>
            <div className="text-[10px] font-semibold text-[#4338CA] mt-0.5">Prompt → 4 packs → Split</div>
          </div>
        </Link>
        <Link href="/app/outing" className="block group">
          <div className="relative overflow-hidden p-3 h-full rounded-2xl bg-gradient-to-br from-[#E6FAF1] via-[#D1FAE5] to-[#E0F2FE] border border-[#9FE3C4] shadow-xs group-hover:-translate-y-0.5 transition">
            <span className="absolute -right-1 -bottom-1 text-3xl opacity-25 select-none animate-float-delayed">🎬</span>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0E8F60] to-[#0EA5E9] text-white flex items-center justify-center mb-2 shadow-sm">
              <Bus className="w-4 h-4" />
            </div>
            <div className="text-xs font-black text-[#064E3B]">Shuttle Outing</div>
            <div className="text-[10px] font-semibold text-[#047857] mt-0.5">Food + Movie + Alert</div>
          </div>
        </Link>
        <Link href="/app/mess" className="block group">
          <div className="relative overflow-hidden p-3 h-full rounded-2xl bg-gradient-to-br from-[#FFF4E5] via-[#FFE5C9] to-[#FEF3C7] border border-[#FFCE99] shadow-xs group-hover:-translate-y-0.5 transition">
            <span className="absolute -right-1 -bottom-1 text-3xl opacity-25 select-none animate-float-bob">🥘</span>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FC8019] to-[#F59E0B] text-white flex items-center justify-center mb-2 shadow-sm">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="text-xs font-black text-[#7C2D12]">Mess &amp; Tribes</div>
            <div className="text-[10px] font-semibold text-[#C2410C] mt-0.5">Upload → Swipe → Alerts</div>
          </div>
        </Link>
        <Link href="/app/vibe" className="block group">
          <div className="relative overflow-hidden p-3 h-full rounded-2xl bg-gradient-to-br from-[#FFF0F3] via-[#FFE0E8] to-[#F5E8FF] border border-[#FBCFE8] shadow-xs group-hover:-translate-y-0.5 transition">
            <span className="absolute -right-1 -bottom-1 text-3xl opacity-25 select-none animate-float-slow">🧇</span>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#E11D48] to-[#9333EA] text-white flex items-center justify-center mb-2 shadow-sm">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-xs font-black text-[#881337]">Vibe Squads</div>
            <div className="text-[10px] font-semibold text-[#BE123C] mt-0.5">Match vibe → Dineout</div>
          </div>
        </Link>
      </div>

      {/* Campus Favourite Kitchens (Start a Pool!) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-black text-[#17181E] flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#FC8019]" /> Start a Delivery Pool Nearby
          </h2>
          <Link href="/app/pool/new" className="text-[11px] font-black text-[#D95F00] flex items-center bg-[#FFF1E3] px-2 py-0.5 rounded-full border border-[#FFD1A6]">
            See All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 lg:gap-3">
          {campusSpots.map((r, i) => (
            <Link key={r.id} href={`/app/pool/new?restaurant=${r.id}`} className="block group">
              <Card className="p-2.5 flex items-center gap-3 hover:border-[#FC8019] hover:-translate-y-0.5 transition-all bg-gradient-to-r from-white to-[#FFF9F2]">
                <FoodArtwork artworkKey={r.artworkKey} size="md" animated={i === 0} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13px] font-black text-[#17181E] truncate">{r.name}</div>
                    <span className="px-1.5 py-0.5 rounded-lg bg-[#1BA672] text-white text-[10px] font-black shrink-0 shadow-xs">
                      {r.rating}★
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#686B78] font-medium truncate">
                    {r.cuisines.join(" · ")}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-extrabold text-[#3A3D4D]">
                      {r.prepMin + Math.round(r.distanceKm * 4)} mins
                    </span>
                    <Chip tone="orange">Pool → ₹16–₹25 fee</Chip>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Honesty Footer */}
      <div className="text-center text-[9.5px] font-bold text-[#9A7B62] pt-1 pb-1">
        TEAM BIRYANI Prototype · Sandbox data via Simulated Swiggy MCP
      </div>
    </div>
  );
}
