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
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CAMPUS_CONFIG, getHostelById, getDropZoneById } from "@/config/campus";
import { extractTopDishes, buildMessAlertsForDate } from "@/lib/domain/mess";
import { getStudentCoinBalance } from "@/lib/domain/coins";
import { formatDateISO, formatTimeHHMM } from "@/lib/sim/clock";
import { Card, Chip, WhyChip } from "@/components/ui/primitives";
import { FoodArtwork } from "@/components/ui/FoodArtwork";
import { Countdown } from "@/components/ui/Countdown";
import restaurantsData from "@/data/seed/restaurants.json";
import type { Restaurant } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];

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

  return (
    <div className="px-3.5 py-3 space-y-3.5">
      {/* Verified Campus Location & Coins Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-xs font-extrabold text-[#1B1E24]">
            <MapPin className="w-3.5 h-3.5 text-[#FC8019] shrink-0" />
            <span className="truncate">{dropZone.name}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#158A5E]">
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
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FFF5EC] border border-[#FFD8B5] shrink-0"
        >
          <Coins className="w-3.5 h-3.5 text-[#FC8019]" />
          <span className="text-xs font-black text-[#E46F0E]">{coinBalance}</span>
        </Link>
      </div>

      {/* SpeakPay Hero Bar */}
      <Link
        href="/app/speakpay"
        className="block rounded-2xl bg-gradient-to-r from-[#FC8019] to-[#FF9B42] p-3 text-white shadow-[0_6px_18px_rgba(252,128,25,0.28)] active:scale-[0.99] transition"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-wider opacity-95">
                SpeakPay · 4-Sec Voice to UPI
              </span>
            </div>
            <div className="text-sm font-extrabold mt-0.5 truncate">
              &ldquo;Bread omelette&rdquo; or &ldquo;My usual roll&rdquo;
            </div>
            <div className="text-[10.5px] opacity-90">
              Best 2 options → straight to Pay · Works with 0 Coins
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0">
            <Mic className="w-5 h-5 text-white" />
          </div>
        </div>
      </Link>

      {/* Active Order Tracking Strip */}
      {myActiveOrder && (
        <Link href="/app/speakpay" className="block">
          <Card className="p-3 bg-[#E9F9F1] border-[#B7EBCE]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black text-[#158A5E] uppercase tracking-wider">
                  Live Order · {myActiveOrder.status.replace("_", " ")}
                </div>
                <div className="text-xs font-extrabold text-[#1B1E24]">
                  {myActiveOrder.restaurantName} · ₹{myActiveOrder.total}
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
                <Card className="p-3 bg-[#1B1E24] text-white border-[#1B1E24]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#1BA672] animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">
                          {isMember ? "Your Active Delivery Pool" : "Live Campus Pool Open!"}
                        </span>
                      </div>
                      <div className="text-xs font-extrabold mt-0.5 truncate">
                        {isMember ? pool.restaurantName : `${displayWho} ordered from ${pool.restaurantName}`}
                      </div>
                      <div className="text-[10.5px] text-white/75 mt-0.5">
                        {pool.participants.length}/6 joined · Shared Bag saves ₹22–₹24/student
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <Countdown closesAt={pool.closesAt} className="text-sm text-[#FDBA74]" />
                      <div className="text-[9px] text-white/60 uppercase">Left</div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Quick Context Row: Weather + Personalized Mess Radar Card */}
      <Card className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <CloudRain className="w-3.5 h-3.5 text-[#4F46E5]" />
            <span className="text-[10.5px] font-bold text-[#3D4152]">
              {weatherInfo.tempC}°C · {isBadWeather ? "Rainy/Chilly" : weatherInfo.condition}
            </span>
          </div>
          <span className="text-[10px] font-semibold text-[#686B78] flex items-center gap-1">
            <Clock className="w-3 h-3" /> {formatTimeHHMM(clockIso)}
          </span>
        </div>

        {messDigest.myAlert ? (
          <div className="rounded-xl bg-[#FFF5EC] border border-[#FFD8B5] p-2.5">
            <div className="flex items-start justify-between gap-2">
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
                <div className="text-xs font-extrabold text-[#1B1E24] mt-1">
                  Dinner: {messDigest.myAlert.dish}
                </div>
                <div className="text-[10.5px] text-[#686B78] mt-0.5">
                  {messDigest.myAlert.tribeSkippingCount} {messDigest.myAlert.tribeName} are skipping too.
                </div>
              </div>
              <Link
                href="/app/mess"
                className="px-2.5 py-1.5 rounded-xl bg-[#FC8019] text-white text-[10.5px] font-extrabold shrink-0"
              >
                Escape
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#E9F9F1] border border-[#B7EBCE] p-2.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10px] font-black text-[#158A5E] uppercase tracking-wider">
                No Skip Alert for {me.firstName}
              </div>
              <div className="text-xs font-bold text-[#1B1E24] mt-0.5 truncate">
                Dinner: {messDigest.day?.meals.dinner[0]} (you didn&apos;t mark Skip!)
              </div>
              <div className="text-[10px] text-[#3D4152]">
                {messDigest.totalPredictedSkips} peers skipping · Quiz covers {topDishesCount} dishes
              </div>
            </div>
            <Link href="/app/mess" className="text-[10.5px] font-extrabold text-[#158A5E] shrink-0">
              Mess Radar →
            </Link>
          </div>
        )}
      </Card>

      {/* 4 Signature Campus Quick Tiles */}
      <div className="grid grid-cols-2 gap-2.5">
        <Link href="/app/envelopes" className="block">
          <Card className="p-3 h-full hover:border-[#FC8019] transition">
            <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-2">
              <PartyPopper className="w-4 h-4" />
            </div>
            <div className="text-xs font-extrabold text-[#1B1E24]">Party Envelopes</div>
            <div className="text-[10px] text-[#686B78] mt-0.5">Prompt → 4 packs → Vote &amp; Split</div>
          </Card>
        </Link>
        <Link href="/app/outing" className="block">
          <Card className="p-3 h-full hover:border-[#FC8019] transition">
            <div className="w-8 h-8 rounded-xl bg-[#E9F9F1] text-[#1BA672] flex items-center justify-center mb-2">
              <Bus className="w-4 h-4" />
            </div>
            <div className="text-xs font-extrabold text-[#1B1E24]">Shuttle Outing</div>
            <div className="text-[10px] text-[#686B78] mt-0.5">Food + Movie/Gig + Leave Alert</div>
          </Card>
        </Link>
        <Link href="/app/mess" className="block">
          <Card className="p-3 h-full hover:border-[#FC8019] transition">
            <div className="w-8 h-8 rounded-xl bg-[#FFF5EC] text-[#FC8019] flex items-center justify-center mb-2">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <div className="text-xs font-extrabold text-[#1B1E24]">Mess &amp; Tribes</div>
            <div className="text-[10px] text-[#686B78] mt-0.5">Upload chart → Swipe → Alerts</div>
          </Card>
        </Link>
        <Link href="/app/vibe" className="block">
          <Card className="p-3 h-full hover:border-[#FC8019] transition">
            <div className="w-8 h-8 rounded-xl bg-[#FEF2F2] text-[#E23744] flex items-center justify-center mb-2">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-xs font-extrabold text-[#1B1E24]">Vibe Squads</div>
            <div className="text-[10px] text-[#686B78] mt-0.5">Match interests → Dineout outing</div>
          </Card>
        </Link>
      </div>

      {/* Campus Favourite Kitchens (Start a Pool!) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-extrabold text-[#1B1E24]">Start a Delivery Pool Nearby</h2>
          <Link href="/app/pool/new" className="text-[11px] font-bold text-[#FC8019] flex items-center">
            See All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="space-y-2.5">
          {campusSpots.map((r) => (
            <Link key={r.id} href={`/app/pool/new?restaurant=${r.id}`} className="block">
              <Card className="p-2.5 flex items-center gap-3 hover:border-[#FC8019] transition">
                <FoodArtwork artworkKey={r.artworkKey} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-[#1B1E24] truncate">{r.name}</div>
                    <span className="px-1.5 py-0.5 rounded-md bg-[#1BA672] text-white text-[10px] font-black shrink-0">
                      {r.rating}★
                    </span>
                  </div>
                  <div className="text-[10.5px] text-[#686B78] truncate">
                    {r.cuisines.join(" · ")}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold text-[#3D4152]">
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
      <div className="text-center text-[9.5px] text-[#686B78] pt-2 pb-1">
        TEAM BIRYANI Prototype · Sandbox data via Simulated Swiggy MCP
      </div>
    </div>
  );
}
