"use client";

import React, { useMemo, useState } from "react";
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
  Palette,
  ArrowUpRight,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CAMPUS_CONFIG, getHostelById, getDropZoneById } from "@/config/campus";
import { extractTopDishes, buildMessAlertsForDate } from "@/lib/domain/mess";
import { getStudentCoinBalance } from "@/lib/domain/coins";
import { formatDateISO, formatTimeHHMM } from "@/lib/sim/clock";
import { Card, Chip, WhyChip } from "@/components/ui/primitives";
import { FoodArtwork, CampusTicker, VoiceWaveBars, RadarBeacon } from "@/components/ui/FoodArtwork";
import { KineticHeroFoodOverlay, KineticFoodConveyor } from "@/components/ui/FoodMotionLayer";
import { VIBE_THEMES, applyVibeTheme, type VibeThemeId } from "@/components/ui/VibeThemeButton";
import { Countdown } from "@/components/ui/Countdown";
import restaurantsData from "@/data/seed/restaurants.json";
import type { Restaurant } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const restaurants = restaurantsData as Restaurant[];

const CRAVING_STORIES = [
  { key: "biryani", label: "Biryani", href: "/app/pool/new?restaurant=melrose_biryani" },
  { key: "egg", label: "Omelette", href: "/app/speakpay" },
  { key: "chai", label: "Chai", href: "/app/speakpay" },
  { key: "pizza", label: "Pizza", href: "/app/envelopes" },
  { key: "momos", label: "Momos", href: "/app/pool/new" },
  { key: "dessert", label: "Waffles", href: "/app/vibe" },
  { key: "healthy", label: "Protein", href: "/app/speakpay" },
  { key: "roll", label: "Rolls", href: "/app/speakpay" },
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

  const [activeTheme, setActiveTheme] = useState<VibeThemeId>("swiggy");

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
    "SpeakPay: Razorpay UPI + PayPal Sandbox",
    "Live Vibe Matching synced to backend DB",
    "Swiggy Genie Bot online 24×7",
    "0 Coins needed on first order",
  ];

  const handleThemePick = (id: VibeThemeId) => {
    setActiveTheme(id);
    applyVibeTheme(id);
  };

  return (
    <div className="px-3.5 py-3 space-y-4">
      {/* Location & Coins Studio Row */}
      <div className="flex items-start justify-between gap-2 animate-pop-in">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] font-black text-[var(--v-ink)]">
            <MapPin className="w-4 h-4 text-[var(--v-accent)] shrink-0" />
            <span className="truncate">{dropZone.name}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#1BA672]">
              <ShieldCheck className="w-3 h-3" />
              {CAMPUS_CONFIG.name} · {hostel.shortName}
            </span>
            {hostel.curfewHour && <Chip tone="danger">Curfew {hostel.curfewHour}</Chip>}
          </div>
        </div>
        <Link
          href="/app/wallet"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--v-surface)] border border-[var(--v-line)] text-[var(--v-ink)] shadow-xs shrink-0 hover:border-[var(--v-accent)] transition"
        >
          <Coins className="w-3.5 h-3.5 text-[var(--v-accent)]" />
          <span className="text-xs font-black">{coinBalance}</span>
        </Link>
      </div>

      {/* Sharp Editorial Ticker */}
      <CampusTicker items={tickerItems} />

      {/* Flagship Photographic Hero w/ Nano Banana Dark Obsidian Flat-Lay */}
      <Link
        href="/app/speakpay"
        className="block relative rounded-3xl overflow-hidden bg-[#121318] p-5 lg:p-7 text-white shadow-[0_22px_48px_rgba(0,0,0,0.28)] border border-white/10 active:scale-[0.99] transition animate-pop-in group"
      >
        <img
          src="/images/food/hero-feast.jpg"
          alt="Steaming biryani, wood-fired pizza slice, and iced coffee"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-90 transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E0F14]/95 via-[#0E0F14]/78 to-[#0E0F14]/15 pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="min-w-0 max-w-[490px]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[9.5px] font-black uppercase tracking-[0.14em]">
                <Sparkles className="w-3 h-3 text-[var(--v-accent)]" /> SpeakPay · Voice to Sandbox Pay
              </span>
              <VoiceWaveBars colorClass="bg-[var(--v-accent)]" className="h-3" />
            </div>
            <h1 className="text-xl lg:text-[26px] font-black mt-2.5 leading-[1.12] tracking-tight drop-shadow-sm">
              Crave it. Say it. Pay in 4 seconds.
            </h1>
            <p className="text-[11.5px] text-white/85 mt-1.5 font-medium max-w-[400px]">
              Best 2 campus picks → Razorpay UPI / PayPal Sandbox Checkout. Works even with 0 Coins.
            </p>
            <div className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full v-btn-accent text-[11px] font-black shadow-lg">
              <Mic className="w-3.5 h-3.5" /> Try &ldquo;Bread omelette&rdquo; <ArrowUpRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </Link>

      {/* Moving Vector Food Conveyor Ribbon */}
      <KineticFoodConveyor />

      {/* Gen Z Vibe Studio — Live Full-App Theme Switcher Section */}
      <div className="rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)] flex items-center justify-center">
              <Palette className="w-3.5 h-3.5 text-[var(--v-accent)]" />
            </span>
            <div>
              <div className="text-xs font-black tracking-tight text-[var(--v-ink)]">
                Gen Z Vibe Switch — Change the Entire App Palette
              </div>
              <div className="text-[10px] text-[var(--v-muted)]">
                Tap a drop mood to re-skin every screen instantaneously
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {VIBE_THEMES.map((t) => {
            const isActive = activeTheme === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleThemePick(t.id)}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer",
                  isActive
                    ? "border-[var(--v-accent)] bg-[var(--v-accent-soft)]"
                    : "border-[var(--v-line)] bg-[var(--v-surface-2)] hover:border-[var(--v-accent-border)]"
                )}
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-black text-[var(--v-ink)] truncate">{t.name}</div>
                  <div className="text-[9.5px] text-[var(--v-muted)] truncate">{t.vibe}</div>
                </div>
                <div className="flex -space-x-1 shrink-0">
                  {t.swatches.map((hex, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-3.5 rounded-full border border-white/80"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Craving Strip */}
      <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
        {CRAVING_STORIES.map((story) => (
          <Link key={story.key} href={story.href} className="flex flex-col items-center gap-1 shrink-0 group">
            <div className="p-[2px] rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] group-hover:border-[var(--v-accent)] transition">
              <FoodArtwork artworkKey={story.key} size="sm" className="w-12 h-12 rounded-[14px] text-xl border-0" />
            </div>
            <span className="text-[10px] font-extrabold text-[var(--v-ink-mid)]">{story.label}</span>
          </Link>
        ))}
      </div>

      {/* Active Order Strip */}
      {myActiveOrder && (
        <Link href="/app/speakpay" className="block">
          <Card className="p-3 border-[#1BA672]/40 bg-[#1BA672]/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RadarBeacon color="#1BA672" />
                <div>
                  <div className="text-[10px] font-black text-[#1BA672] uppercase tracking-wider">
                    Live Order · {myActiveOrder.status.replace("_", " ")}
                  </div>
                  <div className="text-xs font-extrabold text-[var(--v-ink)]">
                    {myActiveOrder.restaurantName} · ₹{myActiveOrder.total}
                  </div>
                </div>
              </div>
              <Chip tone="green">{myActiveOrder.etaMin} min</Chip>
            </div>
          </Card>
        </Link>
      )}

      {/* Open Delivery Pools */}
      {openPools.length > 0 && (
        <div className="space-y-2">
          {openPools.slice(0, 2).map((pool) => {
            const isMember = pool.participants.some((p) => p.studentId === me.id);
            const anchor = students.find((s) => s.id === pool.anchorId);
            const isFriend = anchor?.friends.includes(me.id) || me.friends.includes(pool.anchorId);
            const displayWho = isFriend && anchor ? anchor.firstName : "A student nearby";
            return (
              <Link key={pool.id} href={`/app/pool/${pool.id}`} className="block">
                <div className="relative p-3.5 rounded-2xl bg-hero-midnight shimmer-card text-white border border-white/10">
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <RadarBeacon color="#1BA672" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-[var(--v-accent)]">
                          {isMember ? "Your Active Delivery Pool" : "Live Campus Pool Open"}
                        </span>
                      </div>
                      <div className="text-xs font-black mt-0.5 truncate">
                        {isMember ? pool.restaurantName : `${displayWho} ordered from ${pool.restaurantName}`}
                      </div>
                      <div className="text-[10.5px] text-white/75">
                        {pool.participants.length}/6 joined · Save ₹22–₹24/student
                      </div>
                    </div>
                    <div className="text-right shrink-0 bg-white/10 px-2.5 py-1 rounded-xl border border-white/15">
                      <Countdown closesAt={pool.closesAt} className="text-sm font-black text-white" />
                      <div className="text-[8px] text-white/70 uppercase font-bold">Left</div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Mess Radar Status */}
      <div className="rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-extrabold text-[var(--v-ink)]">
            <CloudRain className="w-3.5 h-3.5 text-[var(--v-accent)]" />
            {weatherInfo.tempC}°C · {isBadWeather ? "Rainy/Chilly" : weatherInfo.condition}
          </div>
          <span className="text-[10px] font-mono font-bold text-[var(--v-muted)] flex items-center gap-1">
            <Clock className="w-3 h-3" /> {formatTimeHHMM(clockIso)}
          </span>
        </div>

        {messDigest.myAlert ? (
          <div className="rounded-xl bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <Chip tone="orange"><Flame className="w-2.5 h-2.5" /> Skip Alert</Chip>
                <WhyChip
                  title="Why am I seeing this Mess alert?"
                  reasons={[
                    messDigest.myAlert.reason,
                    `${messDigest.myAlert.tribeSkippingCount} members of ${messDigest.myAlert.tribeName} predicted skipping`,
                  ]}
                  formula="pSkip = 0.15 + 0.55×maxDislike + 0.10×weather + 0.10×exam + 0.10×(hist−0.5)"
                />
              </div>
              <div className="text-xs font-black text-[var(--v-ink)] mt-1">
                Dinner: {messDigest.myAlert.dish}
              </div>
              <div className="text-[10.5px] text-[var(--v-muted)]">
                {messDigest.myAlert.tribeSkippingCount} {messDigest.myAlert.tribeName} skipping too.
              </div>
            </div>
            <Link href="/app/mess" className="v-btn-accent px-3 py-1.5 rounded-xl text-[10.5px] font-black shrink-0">
              Escape
            </Link>
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--v-surface-2)] border border-[var(--v-line)] p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <RadarBeacon color="#1BA672" size="sm" />
                <span className="text-[10px] font-black text-[#1BA672] uppercase tracking-wider">
                  No Skip Alert for {me.firstName}
                </span>
              </div>
              <div className="text-xs font-black text-[var(--v-ink)] mt-0.5 truncate">
                Dinner: {messDigest.day?.meals.dinner[0]} (matched to your quiz)
              </div>
              <div className="text-[10px] text-[var(--v-muted)]">
                {messDigest.totalPredictedSkips} peers skipping · {topDishesCount} dishes mapped
              </div>
            </div>
            <Link href="/app/mess" className="text-[10.5px] font-black text-[var(--v-accent)] shrink-0">
              Radar →
            </Link>
          </div>
        )}
      </div>

      {/* 4 Architectural Campus Action Tiles (Zero Childish Pastels!) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          { href: "/app/envelopes", icon: PartyPopper, title: "Party Envelopes", sub: "Prompt → 4 packs → Split", meta: "01" },
          { href: "/app/outing", icon: Bus, title: "Shuttle Outing", sub: "Food + Movie + Leave Alert", meta: "02" },
          { href: "/app/mess", icon: UtensilsCrossed, title: "Mess & Tribes", sub: "Upload → Swipe → Alerts", meta: "03" },
          { href: "/app/vibe", icon: Users, title: "Vibe Squads", sub: "Live backend match → Outing", meta: "04" },
        ].map((tile) => {
          const Icon = tile.icon;
          return (
            <Link key={tile.href} href={tile.href} className="block group">
              <div className="p-3.5 h-full rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] hover:border-[var(--v-accent)] transition flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="w-8 h-8 rounded-xl bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)] text-[var(--v-accent)] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--v-muted)]">{tile.meta}</span>
                </div>
                <div>
                  <div className="text-xs font-black text-[var(--v-ink)] group-hover:text-[var(--v-accent)] transition">
                    {tile.title}
                  </div>
                  <div className="text-[10px] text-[var(--v-muted)] mt-0.5">{tile.sub}</div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Campus Favourite Kitchens */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-black text-[var(--v-ink)] flex items-center gap-1.5 tracking-tight">
            <Zap className="w-4 h-4 text-[var(--v-accent)]" /> Start a Delivery Pool Nearby
          </h2>
          <Link
            href="/app/pool/new"
            className="text-[10.5px] font-black text-[var(--v-accent)] flex items-center"
          >
            See All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
          {campusSpots.map((r) => (
            <Link key={r.id} href={`/app/pool/new?restaurant=${r.id}`} className="block group">
              <div className="p-2.5 rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] hover:border-[var(--v-accent)] flex items-center gap-3 transition">
                <FoodArtwork artworkKey={r.artworkKey} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-[13px] font-black text-[var(--v-ink)] truncate">{r.name}</div>
                    <span className="px-1.5 py-0.5 rounded-lg bg-[#1BA672] text-white text-[10px] font-black shrink-0">
                      {r.rating}★
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[var(--v-muted)] truncate">{r.cuisines.join(" · ")}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-extrabold text-[var(--v-ink-mid)]">
                      {r.prepMin + Math.round(r.distanceKm * 4)} mins
                    </span>
                    <Chip tone="orange">Pool → ₹16–₹25 fee</Chip>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="text-center text-[9.5px] font-mono text-[var(--v-muted)] pt-1 pb-2">
        TEAM BIRYANI · Swiggy Campus Mode · Live DB + Razorpay/PayPal Sandbox + Genie Bot
      </div>
    </div>
  );
}
