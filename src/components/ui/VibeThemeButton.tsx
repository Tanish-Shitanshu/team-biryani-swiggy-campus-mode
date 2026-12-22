"use client";

import React, { useEffect, useState } from "react";
import { Palette, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type VibeThemeId = "swiggy" | "midnight" | "matcha" | "acid";

export const VIBE_THEMES: Array<{
  id: VibeThemeId;
  name: string;
  vibe: string;
  swatches: [string, string, string];
}> = [
  { id: "swiggy", name: "Ember", vibe: "Classic Swiggy Studio", swatches: ["#FC8019", "#14151B", "#F6F4F0"] },
  { id: "midnight", name: "Midnight", vibe: "Dark Mode · 2 AM Drop", swatches: ["#FF6B2C", "#14161E", "#0A0B0F"] },
  { id: "matcha", name: "Matcha", vibe: "A24 Café Minimal", swatches: ["#2F855A", "#162018", "#F3F5EE"] },
  { id: "acid", name: "Hostel Neon", vibe: "Lime × Violet Rave", swatches: ["#B4FF39", "#8B5CF6", "#08080D"] },
];

const STORAGE_KEY = "team-biryani-vibe-theme";

export function applyVibeTheme(themeId: VibeThemeId) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.vibeTheme = themeId;
  }
  try {
    localStorage.setItem(STORAGE_KEY, themeId);
  } catch {
    // ignore storage errors
  }
}

export function VibeThemeInitializer() {
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as VibeThemeId | null;
      if (saved && VIBE_THEMES.some((t) => t.id === saved)) {
        document.documentElement.dataset.vibeTheme = saved;
      } else {
        document.documentElement.dataset.vibeTheme = "swiggy";
      }
    } catch {
      document.documentElement.dataset.vibeTheme = "swiggy";
    }
  }, []);
  return null;
}

export function VibeThemeButton({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<VibeThemeId>("swiggy");

  useEffect(() => {
    try {
      const cur = (document.documentElement.dataset.vibeTheme ||
        localStorage.getItem(STORAGE_KEY) ||
        "swiggy") as VibeThemeId;
      if (VIBE_THEMES.some((t) => t.id === cur)) setTheme(cur);
    } catch {
      // ignore
    }
  }, []);

  const selectTheme = (id: VibeThemeId) => {
    setTheme(id);
    applyVibeTheme(id);
    setOpen(false);
  };

  const activeObj = VIBE_THEMES.find((t) => t.id === theme) ?? VIBE_THEMES[0];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Switch Vibe Color Theme"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-[var(--v-line)] bg-[var(--v-surface)] text-[var(--v-ink)] hover:border-[var(--v-accent)] transition cursor-pointer shadow-xs",
          compact ? "px-2 py-1 text-[10px] font-black" : "px-3 py-1.5 text-xs font-extrabold"
        )}
      >
        <span
          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
          style={{ backgroundColor: activeObj.swatches[0] }}
        />
        <Palette className="w-3.5 h-3.5 text-[var(--v-accent)] shrink-0" />
        {!compact && <span>Vibe: {activeObj.name}</span>}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--v-line)] bg-[var(--v-surface)] shadow-2xl p-2 z-[90] space-y-1 animate-pop-in"
          role="menu"
        >
          <div className="px-2 py-1 text-[9.5px] font-black uppercase tracking-[0.14em] text-[var(--v-muted)]">
            Switch App Color Vibe
          </div>
          {VIBE_THEMES.map((t) => {
            const active = t.id === theme;
            return (
              <button
                key={t.id}
                onClick={() => selectTheme(t.id)}
                className={cn(
                  "w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition cursor-pointer",
                  active
                    ? "bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)]"
                    : "hover:bg-[var(--v-surface-2)] border border-transparent"
                )}
              >
                <div className="min-w-0">
                  <div className="text-xs font-black text-[var(--v-ink)] flex items-center gap-1.5">
                    {t.name}
                    {active && <Check className="w-3 h-3 text-[var(--v-accent)]" />}
                  </div>
                  <div className="text-[10px] text-[var(--v-muted)] truncate">{t.vibe}</div>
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
      )}
    </div>
  );
}
