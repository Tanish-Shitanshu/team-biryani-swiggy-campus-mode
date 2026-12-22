"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CalendarCheck2,
  Users,
  Wallet,
  Mic,
  Bell,
  Monitor,
  UtensilsCrossed,
  Bus,
  PartyPopper,
  Sparkles,
  Award,
  Smartphone,
  Laptop,
  Database,
  Layers,
  LogIn,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { subscribeMcpTrace } from "@/lib/mcp/client";
import { subscribeSync } from "@/lib/sim/broadcast";
import { formatTimeHHMM } from "@/lib/sim/clock";
import { Avatar, SwiggyWordmark } from "@/components/ui/primitives";
import { VibeThemeButton } from "@/components/ui/VibeThemeButton";
import { SwiggyBotDrawer } from "@/components/ui/SwiggyBotDrawer";
import { cn } from "@/lib/utils";
import type { AppNotification, DeliveryPool, WallPost } from "@/lib/domain/types";

export function CampusProviders({ children }: { children: React.ReactNode }) {
  const addTrace = useAppStore((s) => s.addTrace);
  const addPool = useAppStore((s) => s.addPool);
  const updatePool = useAppStore((s) => s.updatePool);
  const pushNotification = useAppStore((s) => s.pushNotification);
  const voteEnvelope = useAppStore((s) => s.voteEnvelope);
  const addWallPost = useAppStore((s) => s.addWallPost);
  const setClockIso = useAppStore((s) => s.setClockIso);
  const setWeatherInfo = useAppStore((s) => s.setWeatherInfo);
  const hydrateFromBackend = useAppStore((s) => s.hydrateFromBackend);

  useEffect(() => {
    const unsubTrace = subscribeMcpTrace((ev) => addTrace(ev));
    const unsubSync = subscribeSync((ev) => {
      if (ev.type === "POOL_CREATED") addPool(ev.payload as DeliveryPool, false);
      if (ev.type === "POOL_UPDATED") updatePool(ev.payload as DeliveryPool, false);
      if (ev.type === "NOTIFICATION_PUSHED") pushNotification(ev.payload as AppNotification, false);
      if (ev.type === "ENVELOPE_VOTE") {
        const p = ev.payload as { envelopeId: string; studentId: string };
        voteEnvelope(p.envelopeId, p.studentId, false);
      }
      if (ev.type === "WALL_POST_ADDED") addWallPost(ev.payload as WallPost, false);
      if (ev.type === "CLOCK_CHANGED") setClockIso(ev.iso, false);
    });
    const onStorage = (e: StorageEvent) => {
      if (e.key === "team-biryani-campus-mode-v1" && e.newValue) {
        useAppStore.persist.rehydrate();
      }
    };
    window.addEventListener("storage", onStorage);
    fetch("/api/weather")
      .then((r) => r.json())
      .then((d) => setWeatherInfo({ tempC: d.tempC, condition: d.condition, source: d.source }))
      .catch(() => {});
    fetch("/api/state", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((snap) => {
        if (snap) hydrateFromBackend(snap);
      })
      .catch(() => {});
    return () => {
      unsubTrace();
      unsubSync();
      window.removeEventListener("storage", onStorage);
    };
  }, [addTrace, addPool, updatePool, pushNotification, voteEnvelope, addWallPost, setClockIso, setWeatherInfo, hydrateFromBackend]);

  return <>{children}</>;
}

export function ToastOverlay() {
  const toasts = useAppStore((s) => s.toasts);
  const dismiss = useAppStore((s) => s.dismissToast);
  if (toasts.length === 0) return null;
  const tones = {
    orange: "bg-[#FC8019] text-white",
    green: "bg-[#1BA672] text-white",
    indigo: "bg-[#4F46E5] text-white",
    dark: "bg-[#1B1E24] text-white",
  };
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[120] w-[92%] max-w-[390px] space-y-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => dismiss(t.id)}
          className={cn(
            "px-3.5 py-2.5 rounded-2xl shadow-lg pointer-events-auto cursor-pointer",
            tones[t.tone]
          )}
        >
          <div className="text-xs font-extrabold">{t.title}</div>
          {t.subtitle && <div className="text-[11px] opacity-90">{t.subtitle}</div>}
        </div>
      ))}
    </div>
  );
}

const MOBILE_NAV = [
  { href: "/app/home", label: "Home", icon: Home },
  { href: "/app/plan", label: "Plan", icon: CalendarCheck2 },
  { href: "/app/community", label: "Community", icon: Users },
  { href: "/app/wallet", label: "Wallet", icon: Wallet },
];

const SIDEBAR_NAV = [
  { href: "/app/home", label: "Campus Home", icon: Home },
  { href: "/app/speakpay", label: "SpeakPay Voice", icon: Mic },
  { href: "/app/pool/new", label: "Delivery Pools", icon: Layers },
  { href: "/app/mess", label: "Mess & Tribes", icon: UtensilsCrossed },
  { href: "/app/envelopes", label: "Party Envelopes", icon: PartyPopper },
  { href: "/app/outing", label: "Shuttle Outings", icon: Bus },
  { href: "/app/community", label: "Campus Wall", icon: Users },
  { href: "/app/vibe", label: "Vibe Squads", icon: Sparkles },
  { href: "/app/clubs", label: "ClubSync", icon: Award },
  { href: "/app/wallet", label: "Coins Wallet", icon: Wallet },
];

export function MobileShell({
  children,
  embedded = false,
}: {
  children: React.ReactNode;
  embedded?: boolean;
}) {
  const pathname = usePathname();
  const currentPersonaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const setPersona = useAppStore((s) => s.setPersona);
  const clockIso = useAppStore((s) => s.clockIso);
  const notifications = useAppStore((s) => s.notifications);

  const [inIframe, setInIframe] = useState(embedded);
  const [phonePreview, setPhonePreview] = useState(false);

  useEffect(() => {
    try {
      if (embedded || window.self !== window.top) setInIframe(true);
    } catch {
      setInIframe(true);
    }
  }, [embedded]);

  const me = students.find((s) => s.id === currentPersonaId) ?? students[0];
  const unread = notifications.filter((n) => n.studentId === me.id && !n.read).length;
  const named = students.filter((s) => s.isNamedPersona);

  const compactHeader = (
    <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-[#FFDAB8] px-3 py-2 flex items-center justify-between gap-1.5 w-full min-w-0 shadow-[0_2px_12px_rgba(252,128,25,0.06)]">
      <Link href="/app/home" className="shrink-0">
        <SwiggyWordmark compact />
      </Link>
      <div className="flex items-center gap-1.5 shrink-0">
        <VibeThemeButton compact />
        <select
          aria-label="Switch demo persona"
          value={me.id}
          onChange={(e) => setPersona(e.target.value)}
          className="text-[10.5px] font-extrabold bg-gradient-to-r from-[#FFF3E6] to-[#FFE7CF] text-[#D95F00] border border-[#FFC994] rounded-full px-2 py-1 outline-none cursor-pointer"
        >
          {named.map((s) => (
            <option key={s.id} value={s.id}>
              {s.firstName}
            </option>
          ))}
        </select>
        <Link
          href="/app/notifications"
          className="relative p-1.5 rounded-full bg-[#FFF3E6] hover:bg-[#FFE3C7] border border-[#FFDAB8] transition"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-[#17181E]" />
          {unread > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E23744] text-white text-[9px] font-black flex items-center justify-center animate-bounce">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Link>
        <Link
          href="/app/login"
          className="p-1.5 rounded-full bg-[#FFF3E6] hover:bg-[#FFE3C7] border border-[#FFDAB8] transition"
          aria-label="Sign in or add student"
          title="Mobile Login / Add Student"
        >
          <LogIn className="w-4 h-4 text-[#D95F00]" />
        </Link>
        <Link href="/app/onboarding" aria-label="Taste & Vibe Profile" className="ring-2 ring-[#FFD1A6] rounded-full">
          <Avatar initials={me.initials} color={me.avatarColor} size="sm" />
        </Link>
      </div>
    </header>
  );

  // Forced compact mobile layout when embedded inside /judge phone iframe OR when user toggles Phone Preview
  if (inIframe) {
    return (
      <CampusProviders>
        <div className="bg-campus-canvas flex flex-col relative w-full h-full overflow-hidden">
          {compactHeader}
          <main className="flex-1 overflow-y-auto no-scrollbar pb-24">
            {children}
          </main>
          <SwiggyBotDrawer />
          <nav className="sticky bottom-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#FFDAB8] px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_16px_rgba(252,128,25,0.06)]">
            {MOBILE_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-2xl transition-all",
                    active ? "text-[#FC8019] bg-[#FFF1E3]" : "text-[#686B78] hover:text-[#17181E]"
                  )}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2} />
                  <span className="text-[10px] font-extrabold">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <ToastOverlay />
      </CampusProviders>
    );
  }

  // Optional Phone Preview mode toggled on desktop
  if (phonePreview) {
    return (
      <CampusProviders>
        <div className="min-h-screen bg-gradient-to-br from-[#FFEBD9] via-[#FFF4E8] to-[#EFE8FF] flex flex-col items-center justify-start py-6">
          <div className="flex items-center justify-between w-full max-w-[430px] mb-3 px-1">
            <button
              onClick={() => setPhonePreview(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#17181E] border border-[#FFDAB8] text-[11px] font-extrabold shadow-xs hover:bg-[#FFF1E3] transition cursor-pointer"
            >
              <Laptop className="w-3.5 h-3.5 text-[#FC8019]" /> Back to Laptop View
            </button>
            <Link
              href="/judge"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#17181E] text-white text-[11px] font-bold hover:bg-[#2E323D] transition"
            >
              <Monitor className="w-3.5 h-3.5 text-[#FC8019]" /> Judge Console
            </Link>
          </div>
          <div className="w-full max-w-[430px] rounded-[34px] border-[7px] border-[#17181E] shadow-[0_24px_60px_rgba(27,30,36,0.22)] overflow-hidden bg-white h-[852px] flex flex-col relative">
            <div className="bg-campus-canvas flex flex-col relative w-full h-full overflow-hidden">
              {compactHeader}
              <main className="flex-1 overflow-y-auto no-scrollbar pb-24">{children}</main>
              <Link
                href="/app/speakpay"
                aria-label="Open SpeakPay Voice Checkout"
                className="absolute bottom-[78px] right-4 z-40 w-13 h-13 rounded-full bg-gradient-to-br from-[#FC8019] to-[#FF5E1A] text-white animate-glow-pulse flex items-center justify-center transition-transform active:scale-95 border-2 border-white/80"
              >
                <Mic className="w-6 h-6" />
              </Link>
              <nav className="sticky bottom-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#FFDAB8] px-2 py-1.5 flex items-center justify-around">
                {MOBILE_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-2xl transition-all",
                        active ? "text-[#FC8019] bg-[#FFF1E3]" : "text-[#686B78] hover:text-[#17181E]"
                      )}
                    >
                      <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2} />
                      <span className="text-[10px] font-extrabold">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
          <ToastOverlay />
        </div>
      </CampusProviders>
    );
  }

  // True Full-Responsive Laptop + Mobile Web App!
  return (
    <CampusProviders>
      <div className="min-h-screen bg-campus-canvas flex flex-col lg:flex-row">
        {/* Desktop Left Sidebar Navigation */}
        <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col bg-white/88 backdrop-blur-xl border-r border-[#FFDAB8] sticky top-0 h-screen p-4 justify-between shadow-[4px_0_24px_rgba(252,128,25,0.05)]">
          <div className="space-y-4 overflow-y-auto no-scrollbar">
            <Link href="/app/home" className="block px-2 pt-1">
              <SwiggyWordmark />
              <div className="text-[10px] font-extrabold text-[#9A7B62] mt-1 tracking-wide uppercase">
                TEAM BIRYANI · Campus OS
              </div>
            </Link>

            <nav className="space-y-1">
              {SIDEBAR_NAV.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href ||
                  (item.href !== "/app/home" && pathname.startsWith(item.href.split("/").slice(0, 3).join("/")));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-extrabold transition-all",
                      active
                        ? "bg-gradient-to-r from-[#FC8019] to-[#FF6A1A] text-white shadow-[0_6px_16px_rgba(252,128,25,0.28)]"
                        : "text-[#3A3D4D] hover:bg-[#FFF1E3] hover:text-[#D95F00]"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 pt-3 border-t border-[var(--v-line)]">
            <Link
              href="/app/login"
              className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-[var(--v-accent-soft)] hover:opacity-90 text-[var(--v-accent)] border border-[var(--v-accent-border)] text-xs font-extrabold transition"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In / New Student
            </Link>
            <div className="px-3 py-2 rounded-xl bg-[#1BA672]/10 border border-[#1BA672]/25 flex items-center gap-2 text-[10.5px] font-extrabold text-[#1BA672]">
              <Database className="w-3.5 h-3.5 shrink-0" />
              <span>Live DB · 36 APIs Ready</span>
            </div>
            <Link
              href="/judge"
              className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl bg-[#17181E] hover:bg-[#2B2D3A] text-white text-xs font-extrabold transition shadow-sm"
            >
              <Monitor className="w-4 h-4 text-[#FC8019]" />
              Open Judge Cockpit
            </Link>
          </div>
        </aside>

        {/* Right Workspace Column (Full-screen on mobile, responsive wide stage on laptop) */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen relative">
          {/* Mobile Header (<1024px) */}
          <div className="lg:hidden">{compactHeader}</div>

          {/* Desktop Top Bar (>=1024px) */}
          <header className="hidden lg:flex sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-[#FFDAB8] px-6 py-3 items-center justify-between gap-4 shadow-[0_2px_12px_rgba(252,128,25,0.05)]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF1E3] text-[#D95F00] border border-[#FFD1A6] text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5" />
                Live Campus Mode · {formatTimeHHMM(clockIso)}
              </span>
              <span className="text-xs font-semibold text-[#686B78] truncate">
                Full-Stack Swiggy MCP · Synced to Persistent Server DB
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <VibeThemeButton />
              <button
                onClick={() => setPhonePreview(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF1E3] hover:bg-[#FFE3C7] text-[#D95F00] border border-[#FFD1A6] text-xs font-extrabold transition cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" /> Phone View
              </button>
              <select
                aria-label="Switch demo persona"
                value={me.id}
                onChange={(e) => setPersona(e.target.value)}
                className="text-xs font-extrabold bg-white text-[#17181E] border border-[#FFDAB8] rounded-full px-3 py-1.5 outline-none cursor-pointer"
              >
                {named.map((s) => (
                  <option key={s.id} value={s.id}>
                    Persona: {s.firstName}
                  </option>
                ))}
              </select>
              <Link
                href="/app/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--v-accent-soft)] hover:opacity-90 text-[var(--v-accent)] border border-[var(--v-accent-border)] text-xs font-extrabold transition"
              >
                <LogIn className="w-3.5 h-3.5" /> Login / Join
              </Link>
              <Link
                href="/app/notifications"
                className="relative p-2 rounded-full bg-[#FFF3E6] hover:bg-[#FFE3C7] border border-[#FFDAB8] transition"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-[#17181E]" />
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E23744] text-white text-[9px] font-black flex items-center justify-center">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <Link href="/app/onboarding" className="ring-2 ring-[#FFD1A6] rounded-full">
                <Avatar initials={me.initials} color={me.avatarColor} size="sm" />
              </Link>
            </div>
          </header>

          {/* Main Responsive Content Container */}
          <main className="flex-1 w-full max-w-[1040px] mx-auto lg:px-5 lg:py-4 pb-24 lg:pb-10">
            {children}
          </main>

          {/* Global Live Swiggy Genie Bot (replaces static mic FAB) */}
          <SwiggyBotDrawer />

          {/* Mobile Bottom Tab Dock (<1024px) */}
          <nav className="lg:hidden sticky bottom-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#FFDAB8] px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_16px_rgba(252,128,25,0.06)]">
            {MOBILE_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-2xl transition-all",
                    active ? "text-[#FC8019] bg-[#FFF1E3]" : "text-[#686B78] hover:text-[#17181E]"
                  )}
                >
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2} />
                  <span className="text-[10px] font-extrabold">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <ToastOverlay />
      </div>
    </CampusProviders>
  );
}
