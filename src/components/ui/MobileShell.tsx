"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CalendarCheck2, Users, Wallet, Mic, Bell, Sparkles, Monitor } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { subscribeMcpTrace } from "@/lib/mcp/client";
import { subscribeSync } from "@/lib/sim/broadcast";
import { formatTimeHHMM } from "@/lib/sim/clock";
import { Avatar, SwiggyWordmark } from "@/components/ui/primitives";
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
    return () => {
      unsubTrace();
      unsubSync();
      window.removeEventListener("storage", onStorage);
    };
  }, [addTrace, addPool, updatePool, pushNotification, voteEnvelope, addWallPost, setClockIso, setWeatherInfo]);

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

  const me = students.find((s) => s.id === currentPersonaId) ?? students[0];
  const unread = notifications.filter((n) => n.studentId === me.id && !n.read).length;
  const named = students.filter((s) => s.isNamedPersona);

  const navItems = [
    { href: "/app/home", label: "Home", icon: Home },
    { href: "/app/plan", label: "Plan", icon: CalendarCheck2 },
    { href: "/app/community", label: "Community", icon: Users },
    { href: "/app/wallet", label: "Wallet", icon: Wallet },
  ];

  const shellContent = (
    <div className={cn("bg-campus-canvas flex flex-col relative w-full", embedded ? "h-full overflow-hidden" : "min-h-screen")}>
      {/* Sticky Frosted Header */}
      <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-[#FFDAB8] px-3 py-2 flex items-center justify-between gap-1.5 w-full min-w-0 shadow-[0_2px_12px_rgba(252,128,25,0.06)]">
        <Link href="/app/home" className="shrink-0">
          <SwiggyWordmark compact />
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full bg-[#FFF1E3] text-[10px] font-extrabold text-[#D95F00] border border-[#FFD1A6]">
            {formatTimeHHMM(clockIso)}
          </span>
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
          <Link href="/app/onboarding" aria-label="Taste & Vibe Profile" className="ring-2 ring-[#FFD1A6] rounded-full">
            <Avatar initials={me.initials} color={me.avatarColor} size="sm" />
          </Link>
        </div>
      </header>

      {/* Scrollable Body */}
      <main className={cn("flex-1 overflow-y-auto no-scrollbar pb-24", embedded && "h-[calc(100%-110px)]")}>
        {children}
      </main>

      {/* Floating SpeakPay Mic FAB with Live Glow Pulse */}
      <Link
        href="/app/speakpay"
        aria-label="Open SpeakPay Voice Checkout"
        className="absolute bottom-[78px] right-4 z-40 w-13 h-13 rounded-full bg-gradient-to-br from-[#FC8019] to-[#FF5E1A] text-white animate-glow-pulse flex items-center justify-center transition-transform active:scale-95 border-2 border-white/80"
      >
        <Mic className="w-6 h-6" />
      </Link>

      {/* Frosted Bottom Tab Dock */}
      <nav className="sticky bottom-0 z-30 bg-white/92 backdrop-blur-xl border-t border-[#FFDAB8] px-2 py-1.5 flex items-center justify-around shadow-[0_-4px_16px_rgba(252,128,25,0.06)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center gap-0.5 px-3.5 py-1 rounded-2xl transition-all",
                active
                  ? "text-[#FC8019] bg-[#FFF1E3]"
                  : "text-[#686B78] hover:text-[#17181E]"
              )}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.6 : 2} />
              <span className="text-[10px] font-extrabold">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );

  if (embedded) {
    return (
      <CampusProviders>
        {shellContent}
        <ToastOverlay />
      </CampusProviders>
    );
  }

  return (
    <CampusProviders>
      <div className="min-h-screen bg-gradient-to-br from-[#FFEBD9] via-[#FFF4E8] to-[#EFE8FF] flex flex-col items-center justify-start lg:py-6">
        {/* Desktop Top Utility Strip */}
        <div className="hidden lg:flex items-center justify-between w-full max-w-[430px] mb-3 px-1">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1B1E24]">
            <Sparkles className="w-3.5 h-3.5 text-[#FC8019]" />
            TEAM BIRYANI · Campus Mode
          </div>
          <Link
            href="/judge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B1E24] text-white text-[11px] font-bold hover:bg-[#2E323D] transition"
          >
            <Monitor className="w-3.5 h-3.5 text-[#FC8019]" />
            Open Judge Console
          </Link>
        </div>

        {/* Phone Frame on Desktop, Fullscreen on Mobile */}
        <div className="w-full max-w-[430px] lg:rounded-[34px] lg:border-[7px] lg:border-[#1B1E24] lg:shadow-[0_24px_60px_rgba(27,30,36,0.22)] overflow-hidden bg-white lg:h-[852px] flex flex-col">
          {shellContent}
        </div>
        <ToastOverlay />
      </div>
    </CampusProviders>
  );
}
