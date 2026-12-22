import React from "react";
import { cn } from "@/lib/utils";

const ART_STYLES: Record<
  string,
  { bg: string; accent: string; ring: string; emoji: string; garnish: string; label: string }
> = {
  biryani: { bg: "from-[#FFE8D2] via-[#FFD1A8] to-[#FFB37A]", accent: "#E46F0E", ring: "rgba(252,128,25,0.28)", emoji: "🍛", garnish: "🌶️", label: "Biryani" },
  egg: { bg: "from-[#FFF4CC] via-[#FFE082] to-[#FFC947]", accent: "#D97706", ring: "rgba(217,119,6,0.25)", emoji: "🍳", garnish: "🍞", label: "Breakfast" },
  chai: { bg: "from-[#FFE6DF] via-[#FFC6B3] to-[#FFA68A]", accent: "#C2410C", ring: "rgba(194,65,12,0.24)", emoji: "☕", garnish: "🍪", label: "Chai" },
  healthy: { bg: "from-[#DCFCE7] via-[#A7F3D0] to-[#6EE7B7]", accent: "#059669", ring: "rgba(5,150,105,0.25)", emoji: "🥗", garnish: "💪", label: "Protein" },
  pizza: { bg: "from-[#FFE1E5] via-[#FFB8C2] to-[#FF94A4]", accent: "#E11D48", ring: "rgba(225,29,72,0.26)", emoji: "🍕", garnish: "🧀", label: "Italian" },
  pasta: { bg: "from-[#FFEED6] via-[#FFD399] to-[#FFB76B]", accent: "#EA580C", ring: "rgba(234,88,12,0.25)", emoji: "🍝", garnish: "🌿", label: "Pasta" },
  noodles: { bg: "from-[#F3E5FF] via-[#DFBFFF] to-[#C99BFF]", accent: "#7C3AED", ring: "rgba(124,58,237,0.24)", emoji: "🍜", garnish: "🥢", label: "Noodles" },
  north_indian: { bg: "from-[#FFE6D6] via-[#FFC3A1] to-[#FFA372]", accent: "#C2410C", ring: "rgba(194,65,12,0.25)", emoji: "🥘", garnish: "🫓", label: "North Indian" },
  momos: { bg: "from-[#DCF4FF] via-[#B3E5FC] to-[#81D4FA]", accent: "#0284C7", ring: "rgba(2,132,199,0.24)", emoji: "🥟", garnish: "🔥", label: "Momos" },
  roll: { bg: "from-[#FEF0C2] via-[#FCD974] to-[#F5C042]", accent: "#B45309", ring: "rgba(180,83,9,0.25)", emoji: "🌯", garnish: "🌶️", label: "Rolls" },
  burger: { bg: "from-[#FFE0E6] via-[#FFB8C6] to-[#FF8EA8]", accent: "#E11D48", ring: "rgba(225,29,72,0.25)", emoji: "🍔", garnish: "🍟", label: "Burgers" },
  dessert: { bg: "from-[#FCE1F3] via-[#F9B8E2] to-[#F48FD0]", accent: "#DB2777", ring: "rgba(219,39,119,0.24)", emoji: "🧇", garnish: "🍓", label: "Waffles" },
  dosa: { bg: "from-[#DCFCE7] via-[#9AEBC2] to-[#65DCAB]", accent: "#047857", ring: "rgba(4,120,87,0.24)", emoji: "🥞", garnish: "🥥", label: "South Indian" },
  paratha: { bg: "from-[#FEF5C4] via-[#FDE68A] to-[#F8CE4E]", accent: "#B45309", ring: "rgba(180,83,9,0.24)", emoji: "🫓", garnish: "🧈", label: "Paratha" },
  taco: { bg: "from-[#E4E7FF] via-[#C1C8FF] to-[#9EA8FF]", accent: "#4338CA", ring: "rgba(67,56,202,0.24)", emoji: "🌮", garnish: "🥑", label: "Mexican" },
  chaat: { bg: "from-[#FFECD1] via-[#FFD091] to-[#FFB35C]", accent: "#EA580C", ring: "rgba(234,88,12,0.25)", emoji: "🥙", garnish: "🍋", label: "Chaat" },
  cafe: { bg: "from-[#EEE9FF] via-[#D4C8FF] to-[#B7A4FF]", accent: "#6D28D9", ring: "rgba(109,40,217,0.24)", emoji: "🧋", garnish: "✨", label: "Café" },
};

export function FoodArtwork({
  artworkKey,
  size = "md",
  animated = false,
  className,
}: {
  artworkKey: string;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}) {
  const style = ART_STYLES[artworkKey] ?? ART_STYLES.biryani;
  const dims = {
    sm: "w-12 h-12 rounded-2xl text-2xl",
    md: "w-16 h-16 rounded-2xl text-[30px]",
    lg: "w-full h-28 rounded-2xl text-5xl",
  };
  return (
    <div
      className={cn(
        "relative bg-gradient-to-br flex items-center justify-center overflow-hidden shrink-0 border border-white/70",
        style.bg,
        dims[size],
        className
      )}
      style={{ boxShadow: `0 6px 16px -4px ${style.ring}, inset 0 1px 0 rgba(255,255,255,0.85)` }}
    >
      {/* Glossy diagonal sheen */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-white/40 pointer-events-none" />
      <div
        className="absolute -bottom-3 -right-3 w-12 h-12 rounded-full opacity-25"
        style={{ backgroundColor: style.accent }}
      />
      <div
        className="absolute -top-2 -left-2 w-8 h-8 rounded-full opacity-20"
        style={{ backgroundColor: "#FFFFFF" }}
      />
      <span
        className={cn(
          "relative z-10 select-none sticker-shadow",
          animated && "animate-float-bob"
        )}
        aria-hidden="true"
      >
        {style.emoji}
      </span>
      {size !== "sm" && (
        <span
          className="absolute top-1 right-1 text-[10px] leading-none opacity-85 select-none"
          aria-hidden="true"
        >
          {style.garnish}
        </span>
      )}
    </div>
  );
}

export function CampusTicker({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden rounded-full bg-[#17181E] text-white py-1.5 border border-[#2C2F3E] shadow-xs">
      <div className="flex whitespace-nowrap animate-marquee gap-6 w-max px-3">
        {doubled.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-tight text-white/95">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FC8019] shrink-0" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function VoiceWaveBars({
  colorClass = "bg-white",
  className,
}: {
  colorClass?: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-[2.5px] h-4", className)} aria-hidden="true">
      <span className={cn("w-[3px] h-full rounded-full origin-center animate-wave-1", colorClass)} />
      <span className={cn("w-[3px] h-full rounded-full origin-center animate-wave-2", colorClass)} />
      <span className={cn("w-[3px] h-full rounded-full origin-center animate-wave-3", colorClass)} />
      <span className={cn("w-[3px] h-full rounded-full origin-center animate-wave-4", colorClass)} />
      <span className={cn("w-[3px] h-full rounded-full origin-center animate-wave-5", colorClass)} />
    </span>
  );
}

export function RadarBeacon({
  color = "#1BA672",
  size = "sm",
}: {
  color?: string;
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "w-3 h-3" : "w-2.5 h-2.5";
  return (
    <span className={cn("relative inline-flex items-center justify-center shrink-0", dim)}>
      <span
        className="absolute inset-0 rounded-full animate-radar"
        style={{ backgroundColor: color }}
      />
      <span
        className="relative rounded-full w-full h-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

export function FloatingFoodStickers({
  emojis = ["🍕", "🍛", "🧋"],
  className,
}: {
  emojis?: string[];
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-none select-none overflow-hidden absolute inset-0", className)} aria-hidden="true">
      {emojis[0] && (
        <span className="absolute right-3 top-2 text-2xl opacity-30 animate-float-slow sticker-shadow">
          {emojis[0]}
        </span>
      )}
      {emojis[1] && (
        <span className="absolute right-12 bottom-1.5 text-xl opacity-25 animate-float-delayed sticker-shadow">
          {emojis[1]}
        </span>
      )}
      {emojis[2] && (
        <span className="absolute left-[46%] -top-1 text-lg opacity-20 animate-float-bob">
          {emojis[2]}
        </span>
      )}
    </div>
  );
}
