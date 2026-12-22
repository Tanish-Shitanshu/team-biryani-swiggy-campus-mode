import React from "react";
import { cn } from "@/lib/utils";

const ART_STYLES: Record<string, { bg: string; accent: string; emoji: string; label: string }> = {
  biryani: { bg: "from-[#FFF1E6] to-[#FFD6B3]", accent: "#E46F0E", emoji: "🍛", label: "Biryani" },
  egg: { bg: "from-[#FFF8E1] to-[#FFE082]", accent: "#D97706", emoji: "🍳", label: "Breakfast" },
  chai: { bg: "from-[#FBE9E7] to-[#FFCCBC]", accent: "#BF360C", emoji: "☕", label: "Chai" },
  healthy: { bg: "from-[#E8F8F0] to-[#B7EBCE]", accent: "#158A5E", emoji: "🥗", label: "Protein" },
  pizza: { bg: "from-[#FFEBEE] to-[#FFCDD2]", accent: "#E23744", emoji: "🍕", label: "Italian" },
  pasta: { bg: "from-[#FFF3E0] to-[#FFE0B2]", accent: "#EF6C00", emoji: "🍝", label: "Pasta" },
  noodles: { bg: "from-[#F3E5F5] to-[#E1BEE7]", accent: "#7B1FA2", emoji: "🍜", label: "Noodles" },
  north_indian: { bg: "from-[#FFF1E6] to-[#FFCCBC]", accent: "#D84315", emoji: "🥘", label: "North Indian" },
  momos: { bg: "from-[#E0F2FE] to-[#BAE6FD]", accent: "#0284C7", emoji: "🥟", label: "Momos" },
  roll: { bg: "from-[#FEF3C7] to-[#FDE68A]", accent: "#B45309", emoji: "🌯", label: "Rolls" },
  burger: { bg: "from-[#FFE4E6] to-[#FECDD3]", accent: "#E11D48", emoji: "🍔", label: "Burgers" },
  dessert: { bg: "from-[#FCE7F3] to-[#FBCFE8]", accent: "#DB2777", emoji: "🧇", label: "Waffles" },
  dosa: { bg: "from-[#ECFDF5] to-[#A7F3D0]", accent: "#059669", emoji: "🥞", label: "South Indian" },
  paratha: { bg: "from-[#FEF9C3] to-[#FEF08A]", accent: "#CA8A04", emoji: "🫓", label: "Paratha" },
  taco: { bg: "from-[#EEF2FF] to-[#C7D2FE]", accent: "#4F46E5", emoji: "🌮", label: "Mexican" },
  chaat: { bg: "from-[#FFF7ED] to-[#FED7AA]", accent: "#EA580C", emoji: "🥙", label: "Chaat" },
  cafe: { bg: "from-[#F5F3FF] to-[#DDD6FE]", accent: "#6D28D9", emoji: "🧋", label: "Café" },
};

export function FoodArtwork({
  artworkKey,
  size = "md",
  className,
}: {
  artworkKey: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const style = ART_STYLES[artworkKey] ?? ART_STYLES.biryani;
  const dims = {
    sm: "w-12 h-12 rounded-xl text-2xl",
    md: "w-16 h-16 rounded-2xl text-3xl",
    lg: "w-full h-28 rounded-2xl text-5xl",
  };
  return (
    <div
      className={cn(
        "relative bg-gradient-to-br flex items-center justify-center overflow-hidden shrink-0 border border-black/5",
        style.bg,
        dims[size],
        className
      )}
    >
      <div
        className="absolute -bottom-3 -right-3 w-12 h-12 rounded-full opacity-20"
        style={{ backgroundColor: style.accent }}
      />
      <div
        className="absolute -top-2 -left-2 w-8 h-8 rounded-full opacity-15"
        style={{ backgroundColor: style.accent }}
      />
      <span className="relative z-10 drop-shadow-xs select-none" aria-hidden="true">
        {style.emoji}
      </span>
    </div>
  );
}
