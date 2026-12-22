"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Mic, Sparkles, Zap, Bus, UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";
import { VoiceWaveBars, RadarBeacon } from "./FoodArtwork";

const HERO_SLIDES = [
  {
    id: "speakpay",
    kicker: "SPEAKPAY · 4-SEC CHECKOUT",
    title: "Crave it. Say it. Pay in 4 seconds.",
    sub: "Best 2 campus picks → Razorpay UPI / PayPal Sandbox. Works even with 0 Coins.",
    cta: 'Try "Bread omelette"',
    href: "/app/speakpay",
    bgImg: "/images/food/hero-feast.jpg",
    orbit1: { src: "/images/food/pizza.jpg", badge: "14m · HOT" },
    orbit2: { src: "/images/food/omelette.jpg", badge: "₹89 · 4.8★" },
    orbit3: { src: "/images/food/cafe.jpg", badge: "Iced" },
    Icon: Mic,
  },
  {
    id: "pool",
    kicker: "LIVE 5-MIN DELIVERY POOL",
    title: "Split the bike. Keep the savings.",
    sub: "Zero anchor delay. Shared Bag cuts fees to ₹15–₹25 or Ride Along earns 11–22 Coins.",
    cta: "Open Live Pool",
    href: "/app/pool/new?restaurant=melrose_biryani",
    bgImg: "/images/food/biryani.jpg",
    orbit1: { src: "/images/food/biryani.jpg", badge: "−₹22/fee" },
    orbit2: { src: "/images/food/momos.jpg", badge: "N=4 ★" },
    orbit3: { src: "/images/food/roll.jpg", badge: "5m left" },
    Icon: Zap,
  },
  {
    id: "mess",
    kicker: "MESS RADAR · TASTE TRIBES",
    title: "Skip bad mess nights together.",
    sub: "Menu quiz auto-groups Lauki-Skippers vs Brinjal-Skippers for zero-spam alerts.",
    cta: "Check Tonight's Menu",
    href: "/app/mess",
    bgImg: "/images/food/waffles.jpg",
    orbit1: { src: "/images/food/paratha.jpg", badge: "19 skipping" },
    orbit2: { src: "/images/food/healthy.jpg", badge: "High Protein" },
    orbit3: { src: "/images/food/chai.jpg", badge: "9 AM Alert" },
    Icon: UtensilsCrossed,
  },
  {
    id: "outing",
    kicker: "SHUTTLE-SYNCED OUTING AI",
    title: "CityWalk Feast + Movie. Zero missed bus.",
    sub: "Hidden private budgets, Dineout + Scenes timelines, and live 6:15 PM Leave-Now alert.",
    cta: "Plan Outing",
    href: "/app/outing",
    bgImg: "/images/food/pizza.jpg",
    orbit1: { src: "/images/food/waffles.jpg", badge: "35% OFF" },
    orbit2: { src: "/images/food/cafe.jpg", badge: "16/20 Run" },
    orbit3: { src: "/images/food/momos.jpg", badge: "7 PM Bus" },
    Icon: Bus,
  },
];

const LIVE_PULSE_EVENTS = [
  { who: "Mohit", act: "opened a Melrose Biryani Pool", meta: "5m left · −₹22 fee", color: "#FC8019" },
  { who: "19 students", act: "marked Lauki Chana as Skip tonight", meta: "Mess Radar", color: "#E11D48" },
  { who: "Riya", act: "booked Café Campus Brew Dineout", meta: "Vibe Squad · 4 ppl", color: "#1BA672" },
  { who: "Tanish", act: "checked out via PayPal Sandbox", meta: "4.1s · SpeakPay", color: "#6366F1" },
  { who: "City Run", act: "hit 16/20 at Roma Trattoria", meta: "4 more for 35% OFF", color: "#F59E0B" },
];

const CONVEYOR_DISHES = [
  { src: "/images/food/pizza.jpg", label: "WOOD-FIRED PIZZA", sub: "14m" },
  { src: "/images/food/biryani.jpg", label: "DUM BIRYANI", sub: "₹229" },
  { src: "/images/food/momos.jpg", label: "CHILI-OIL MOMOS", sub: "₹129" },
  { src: "/images/food/omelette.jpg", label: "BREAD OMELETTE", sub: "₹89" },
  { src: "/images/food/waffles.jpg", label: "BELGIAN WAFFLES", sub: "4.8★" },
  { src: "/images/food/roll.jpg", label: "KATHI ROLL", sub: "15m" },
  { src: "/images/food/paratha.jpg", label: "STUFFED PARATHA", sub: "₹119" },
  { src: "/images/food/chai.jpg", label: "MASALA CHAI", sub: "HOT" },
  { src: "/images/food/healthy.jpg", label: "PROTEIN BOWL", sub: "42g P" },
  { src: "/images/food/cafe.jpg", label: "ICED LATTE", sub: "CAFE" },
];

/** Auto-advancing kinetic Hero Carousel with orbiting photorealistic Nano Banana food discs */
export function DynamicHeroCarousel() {
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setIdx((i) => (i + 1) % HERO_SLIDES.length);
          return 0;
        }
        return p + 2.5;
      });
    }, 100);
    return () => clearInterval(tick);
  }, []);

  const slide = HERO_SLIDES[idx];
  const Icon = slide.Icon;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-[#0E0F14] text-white shadow-[0_24px_56px_rgba(0,0,0,0.3)] border border-white/10">
      {/* Crossfading Full-Bleed Studio Backdrop */}
      <img
        key={slide.bgImg}
        src={slide.bgImg}
        alt={slide.title}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-55 scale-105 animate-hero-kenburns pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C11]/95 via-[#0B0C11]/78 to-[#0B0C11]/35 pointer-events-none" />

      {/* Moving Orbiting Real Food Photo Discs (Right Side) */}
      <div className="hidden sm:block pointer-events-none select-none absolute inset-y-0 right-0 w-[260px] lg:w-[330px]" aria-hidden="true">
        <div
          key={`o1-${slide.id}`}
          className="absolute right-6 top-4 w-24 h-24 lg:w-28 lg:h-28 rounded-full p-[3px] bg-gradient-to-tr from-[var(--v-accent)] to-white/40 shadow-2xl animate-orbit-a"
        >
          <img src={slide.orbit1.src} alt="" className="w-full h-full rounded-full object-cover" />
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-black/85 border border-white/25 text-[9px] font-black whitespace-nowrap text-white shadow-md">
            {slide.orbit1.badge}
          </span>
        </div>

        <div
          key={`o2-${slide.id}`}
          className="absolute right-32 lg:right-40 bottom-5 w-16 h-16 lg:w-20 lg:h-20 rounded-full p-[2.5px] bg-gradient-to-tr from-white/70 to-[var(--v-accent)] shadow-xl animate-orbit-b"
        >
          <img src={slide.orbit2.src} alt="" className="w-full h-full rounded-full object-cover" />
          <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full v-btn-accent text-[8.5px] font-black whitespace-nowrap shadow">
            {slide.orbit2.badge}
          </span>
        </div>

        <div
          key={`o3-${slide.id}`}
          className="absolute right-8 bottom-12 w-12 h-12 rounded-full p-[2px] bg-white/50 shadow-lg animate-orbit-c"
        >
          <img src={slide.orbit3.src} alt="" className="w-full h-full rounded-full object-cover" />
        </div>
      </div>

      {/* Foreground Copy */}
      <div className="relative z-10 p-5 lg:p-7 flex flex-col justify-between min-h-[196px] lg:min-h-[222px]">
        <div key={slide.id} className="max-w-[460px] animate-slide-up">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/50 backdrop-blur border border-white/20 text-[9.5px] font-black uppercase tracking-[0.14em]">
              <Sparkles className="w-3 h-3 text-[var(--v-accent)]" /> {slide.kicker}
            </span>
            <VoiceWaveBars colorClass="bg-[var(--v-accent)]" className="h-3" />
          </div>
          <h1 className="text-[22px] lg:text-[28px] font-black mt-2.5 leading-[1.1] tracking-tight drop-shadow">
            {slide.title}
          </h1>
          <p className="text-[11.5px] text-white/85 mt-1.5 font-medium max-w-[390px]">
            {slide.sub}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
          <Link
            href={slide.href}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full v-btn-accent text-xs font-black shadow-lg hover:scale-[1.03] active:scale-95 transition"
          >
            <Icon className="w-3.5 h-3.5" /> {slide.cta} <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          {/* Interactive Slide Dots with Live Progress Fill */}
          <div className="flex items-center gap-1.5">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  setIdx(i);
                  setProgress(0);
                }}
                aria-label={`Show slide ${s.kicker}`}
                className={cn(
                  "h-1.5 rounded-full overflow-hidden transition-all cursor-pointer",
                  i === idx ? "w-9 bg-white/25" : "w-2 bg-white/35 hover:bg-white/60"
                )}
              >
                {i === idx && (
                  <div
                    className="h-full bg-[var(--v-accent)] transition-[width] duration-100 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Cycling Live Campus Activity Feed Pill */
export function LiveCampusPulseBar() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % LIVE_PULSE_EVENTS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const ev = LIVE_PULSE_EVENTS[idx];
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] overflow-hidden">
      <div className="flex items-center gap-2 min-w-0">
        <RadarBeacon color={ev.color} size="sm" />
        <span className="text-[9.5px] font-black uppercase tracking-widest text-[var(--v-muted)] shrink-0">
          LIVE
        </span>
        <div key={idx} className="text-xs font-bold text-[var(--v-ink)] truncate animate-slide-up">
          <span className="font-black" style={{ color: ev.color }}>{ev.who}</span>{" "}
          {ev.act}
        </div>
      </div>
      <span
        key={`m-${idx}`}
        className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[var(--v-surface-2)] border border-[var(--v-line)] text-[var(--v-ink-mid)] shrink-0 hidden sm:inline-flex items-center gap-1 animate-slide-up"
      >
        <Flame className="w-2.5 h-2.5 text-[var(--v-accent)]" /> {ev.meta}
      </span>
    </div>
  );
}

/** Reverse-scrolling Photo Dish Conveyor (real Nano Banana thumbnails gliding across screen!) */
export function LivePhotoConveyor() {
  const doubled = [...CONVEYOR_DISHES, ...CONVEYOR_DISHES];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] py-2">
      <div className="flex whitespace-nowrap animate-marquee-reverse gap-3 w-max px-2 items-center">
        {doubled.map((d, i) => (
          <Link
            key={i}
            href="/app/speakpay"
            className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[var(--v-surface-2)] border border-[var(--v-line)] hover:border-[var(--v-accent)] transition shrink-0"
          >
            <img src={d.src} alt={d.label} className="w-7 h-7 rounded-full object-cover shrink-0 border border-black/10" />
            <span className="text-[10px] font-black tracking-wide text-[var(--v-ink)]">{d.label}</span>
            <span className="text-[9.5px] font-black text-[var(--v-accent)]">{d.sub}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
