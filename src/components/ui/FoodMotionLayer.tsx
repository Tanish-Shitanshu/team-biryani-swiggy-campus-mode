import React from "react";
import { cn } from "@/lib/utils";

/** Minimalist geometric vector pizza slice — crisp editorial motion, zero cartoon clutter */
export function PizzaSliceSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M10 18C22 8 42 8 54 18L32 58L10 18Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M13 22C23 14 41 14 51 22" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeOpacity="0.85" />
      <circle cx="27" cy="29" r="3.4" fill="currentColor" fillOpacity="0.9" />
      <circle cx="38" cy="31" r="3" fill="currentColor" fillOpacity="0.72" />
      <circle cx="32" cy="42" r="2.8" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

/** Minimalist vector ramen bowl */
export function RamenBowlSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M10 30H54C54 44 44 53 32 53C20 53 10 44 10 30Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.2" />
      <path d="M22 53L25 58H39L42 53" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M24 22C24 18 28 18 28 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M34 22C34 18 38 18 38 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M18 14L50 26" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M14 19L46 29" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.6" />
    </svg>
  );
}

/** Minimalist vector iced coffee / boba cup */
export function CoffeeCupSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M20 22H44L40 54H24L20 22Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M17 22H47" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M34 22L39 10L46 11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="29" cy="46" r="2.2" fill="currentColor" fillOpacity="0.8" />
      <circle cx="35" cy="48" r="2.2" fill="currentColor" fillOpacity="0.8" />
      <circle cx="34" cy="40" r="2" fill="currentColor" fillOpacity="0.6" />
    </svg>
  );
}

/** Minimalist vector taco / wrap wedge */
export function TacoSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path d="M10 42C10 24 20 14 32 14C44 14 54 24 54 42H10Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M14 36C19 29 25 32 32 28C39 24 45 31 50 36" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.75" />
      <circle cx="24" cy="37" r="2" fill="currentColor" />
      <circle cx="40" cy="37" r="2" fill="currentColor" />
    </svg>
  );
}

/** Dynamic sliding vector food track placed cleanly inside dark hero banners */
export function KineticHeroFoodOverlay({ className }: { className?: string }) {
  return (
    <div
      className={cn("pointer-events-none select-none overflow-hidden absolute inset-0", className)}
      aria-hidden="true"
    >
      {/* Gliding pizza slice entering from top-right */}
      <PizzaSliceSvg className="w-20 h-20 text-[var(--v-accent)] absolute -right-1 -top-2 opacity-65 animate-pizza-glide" />
      {/* Drifting subtle ramen bowl */}
      <RamenBowlSvg className="w-12 h-12 text-white/25 absolute right-24 bottom-0 animate-float-slow" />
      {/* Drifting subtle cup */}
      <CoffeeCupSvg className="w-10 h-10 text-white/20 absolute right-40 top-1 animate-float-delayed" />
    </div>
  );
}

/** Moving horizontal conveyor strip of crisp vector food silhouettes */
export function KineticFoodConveyor({ className }: { className?: string }) {
  const items = [
    { label: "SLICES IN 14M", Icon: PizzaSliceSvg },
    { label: "HOT BOWLS", Icon: RamenBowlSvg },
    { label: "ICED BREWS", Icon: CoffeeCupSvg },
    { label: "HOSTEL WRAPS", Icon: TacoSvg },
    { label: "ZERO-FEE POOLS", Icon: PizzaSliceSvg },
    { label: "LATE-NIGHT DROPS", Icon: RamenBowlSvg },
  ];
  const doubled = [...items, ...items];
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] py-2", className)}>
      <div className="flex whitespace-nowrap animate-marquee gap-7 w-max px-4 items-center">
        {doubled.map((it, idx) => {
          const Icon = it.Icon;
          return (
            <span
              key={idx}
              className="inline-flex items-center gap-2 text-[10px] font-black tracking-[0.14em] text-[var(--v-muted)] uppercase"
            >
              <Icon className="w-5 h-5 text-[var(--v-accent)] shrink-0" />
              {it.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
