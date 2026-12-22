"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Flame, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type VibeThemeId = "ember" | "neon";

export const VIBE_THEMES: Array<{
  id: VibeThemeId;
  name: string;
  vibe: string;
  curtainLabel: string;
  swatches: [string, string, string];
  curtainGradient: string;
}> = [
  {
    id: "ember",
    name: "Swiggy Ember",
    vibe: "Classic Saffron Studio",
    curtainLabel: "SWIGGY EMBER MODE",
    swatches: ["#FC8019", "#14151B", "#F6F4F0"],
    curtainGradient: "linear-gradient(160deg, #FC8019 0%, #FF5E1A 55%, #FFF2E6 100%)",
  },
  {
    id: "neon",
    name: "Hostel Neon",
    vibe: "Deep Purple Drop",
    curtainLabel: "HOSTEL NEON MODE",
    swatches: ["#A855F7", "#FF6B2C", "#090714"],
    curtainGradient: "linear-gradient(160deg, #090714 0%, #4C1D95 52%, #A855F7 100%)",
  },
];

const STORAGE_KEY = "team-biryani-vibe-theme";

function normalizeTheme(val?: string | null): VibeThemeId {
  if (val === "neon" || val === "acid" || val === "midnight") return "neon";
  return "ember";
}

type CurtainListener = (target: VibeThemeId) => void;
const listeners = new Set<CurtainListener>();

export function applyVibeTheme(themeId: VibeThemeId, withCurtain = true) {
  const next = normalizeTheme(themeId);
  const current =
    typeof document !== "undefined"
      ? normalizeTheme(document.documentElement.dataset.vibeTheme)
      : "ember";

  const commit = () => {
    if (typeof document !== "undefined") {
      document.documentElement.dataset.vibeTheme = next;
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("tb-vibe-theme-change", { detail: next }));
  };

  if (!withCurtain || next === current || typeof window === "undefined") {
    commit();
    return;
  }

  listeners.forEach((fn) => fn(next));
  // Flip theme variables right when the full-screen curtain covers the viewport
  window.setTimeout(commit, 310);
}

export function VibeThemeInitializer() {
  const [curtainTarget, setCurtainTarget] = useState<VibeThemeId | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = normalizeTheme(localStorage.getItem(STORAGE_KEY));
      document.documentElement.dataset.vibeTheme = saved;
    } catch {
      document.documentElement.dataset.vibeTheme = "ember";
    }
    const listener: CurtainListener = (target) => {
      setCurtainTarget(target);
      window.setTimeout(() => setCurtainTarget(null), 760);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const targetMeta = curtainTarget
    ? VIBE_THEMES.find((t) => t.id === curtainTarget) ?? VIBE_THEMES[0]
    : null;

  return (
    <>
      {mounted &&
        targetMeta &&
        createPortal(
          <div
            key={targetMeta.id + Date.now()}
            className="fixed inset-0 z-[200] pointer-events-none flex items-center justify-center animate-theme-curtain shadow-2xl"
            style={{ background: targetMeta.curtainGradient }}
            aria-hidden="true"
          >
            <div className="flex flex-col items-center gap-2 text-white drop-shadow-lg">
              <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur border border-white/30 flex items-center justify-center">
                {targetMeta.id === "neon" ? (
                  <Sparkles className="w-7 h-7 text-white" />
                ) : (
                  <Flame className="w-7 h-7 text-white" />
                )}
              </div>
              <div className="text-xl font-black tracking-[0.16em] uppercase">
                {targetMeta.curtainLabel}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function useCurrentVibeTheme(): VibeThemeId {
  const [theme, setTheme] = useState<VibeThemeId>("ember");
  useEffect(() => {
    try {
      setTheme(normalizeTheme(document.documentElement.dataset.vibeTheme || localStorage.getItem(STORAGE_KEY)));
    } catch {
      setTheme("ember");
    }
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<VibeThemeId>).detail;
      setTheme(normalizeTheme(detail));
    };
    window.addEventListener("tb-vibe-theme-change", handler);
    return () => window.removeEventListener("tb-vibe-theme-change", handler);
  }, []);
  return theme;
}

export function VibeThemeButton({ compact = false }: { compact?: boolean }) {
  const theme = useCurrentVibeTheme();
  const nextTheme: VibeThemeId = theme === "ember" ? "neon" : "ember";
  const isNeon = theme === "neon";

  return (
    <button
      type="button"
      onClick={() => applyVibeTheme(nextTheme, true)}
      aria-label={`Switch to ${isNeon ? "Swiggy Ember" : "Hostel Neon"} theme`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border transition-all cursor-pointer shadow-xs active:scale-95",
        isNeon
          ? "border-[#A855F7]/60 bg-[#1C1736] text-[#E9D5FF] hover:border-[#C084FC]"
          : "border-[#FFD1A8] bg-[#FFF2E6] text-[#D96404] hover:border-[#FC8019]",
        compact ? "px-2.5 py-1 text-[10px] font-black" : "px-3 py-1.5 text-xs font-extrabold"
      )}
    >
      {isNeon ? (
        <Sparkles className="w-3.5 h-3.5 text-[#A855F7] shrink-0" />
      ) : (
        <Flame className="w-3.5 h-3.5 text-[#FC8019] shrink-0" />
      )}
      <span>{isNeon ? "Neon" : "Ember"}</span>
    </button>
  );
}
