import React from "react";
import { cn } from "@/lib/utils";

const PHOTO_MAP: Record<string, { src: string; alt: string; accent: string }> = {
  biryani: { src: "/images/food/biryani.jpg", alt: "Hyderabadi Chicken Dum Biryani", accent: "#FC8019" },
  egg: { src: "/images/food/omelette.jpg", alt: "Golden Masala Bread Omelette", accent: "#D97706" },
  chai: { src: "/images/food/chai.jpg", alt: "Masala Chai & Bun Maska", accent: "#C2410C" },
  healthy: { src: "/images/food/healthy.jpg", alt: "High-Protein Quinoa Chicken Bowl", accent: "#059669" },
  pizza: { src: "/images/food/pizza.jpg", alt: "Wood-Fired Artisan Pizza Slice", accent: "#E11D48" },
  pasta: { src: "/images/food/pizza.jpg", alt: "Artisan Italian Kitchen", accent: "#EA580C" },
  noodles: { src: "/images/food/momos.jpg", alt: "Spicy Himalayan Bowls & Dumplings", accent: "#7C3AED" },
  north_indian: { src: "/images/food/biryani.jpg", alt: "Rich North Indian Feast", accent: "#C2410C" },
  momos: { src: "/images/food/momos.jpg", alt: "Steaming Chili-Oil Momos", accent: "#0284C7" },
  roll: { src: "/images/food/roll.jpg", alt: "Crispy Kolkata Kathi Roll", accent: "#B45309" },
  burger: { src: "/images/food/omelette.jpg", alt: "Gourmet Toasted Bites", accent: "#E11D48" },
  dessert: { src: "/images/food/waffles.jpg", alt: "Belgian Chocolate Waffles", accent: "#DB2777" },
  dosa: { src: "/images/food/omelette.jpg", alt: "Crispy Morning Breakfast", accent: "#047857" },
  paratha: { src: "/images/food/paratha.jpg", alt: "Flaky Buttered Paratha", accent: "#B45309" },
  taco: { src: "/images/food/momos.jpg", alt: "Spicy Street Bites", accent: "#4338CA" },
  chaat: { src: "/images/food/momos.jpg", alt: "Spicy Campus Street Bites", accent: "#EA580C" },
  cafe: { src: "/images/food/cafe.jpg", alt: "Iced Latte Cold Coffee", accent: "#6D28D9" },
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
  const photo = PHOTO_MAP[artworkKey] ?? PHOTO_MAP.biryani;
  const dims = {
    sm: "w-12 h-12 rounded-xl",
    md: "w-16 h-16 rounded-2xl",
    lg: "w-full h-28 rounded-2xl",
  };
  return (
    <div
      className={cn(
        "relative overflow-hidden shrink-0 border border-black/10 bg-[#14151B] group",
        dims[size],
        className
      )}
      style={{ boxShadow: `0 10px 24px -10px ${photo.accent}66` }}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        className={cn(
          "w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110",
          animated && "scale-[1.05]"
        )}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/5 pointer-events-none" />
    </div>
  );
}

export function CampusTicker({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden rounded-full v-ticker py-1.5 border border-[var(--v-line)] shadow-xs">
      <div className="flex whitespace-nowrap animate-marquee gap-6 w-max px-3">
        {doubled.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-tight">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--v-accent)] shrink-0" />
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
  className,
}: {
  emojis?: string[];
  className?: string;
}) {
  return (
    <div className={cn("pointer-events-none select-none overflow-hidden absolute inset-0", className)} aria-hidden="true">
      <img
        src="/images/food/pizza.jpg"
        alt=""
        className="w-24 h-24 rounded-full object-cover absolute -right-4 -bottom-6 opacity-35 border-2 border-white/25 shadow-xl animate-float-slow"
      />
      <img
        src="/images/food/biryani.jpg"
        alt=""
        className="w-16 h-16 rounded-full object-cover absolute right-14 -top-5 opacity-30 border border-white/20 shadow-lg animate-float-delayed"
      />
    </div>
  );
}
