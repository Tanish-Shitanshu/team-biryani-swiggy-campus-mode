"use client";

import React from "react";
import Link from "next/link";
import { Coins, ShieldCheck, ArrowUpRight, ArrowDownLeft, Info, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getStudentCoinBalance, getDailyEarnedCoins } from "@/lib/domain/coins";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import { formatDateISO } from "@/lib/sim/clock";
import { Card, Chip, WhyChip } from "@/components/ui/primitives";
import { FoodArtwork, FloatingFoodStickers } from "@/components/ui/FoodArtwork";

export default function WalletPage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const coinTxs = useAppStore((s) => s.coinTxs);
  const clockIso = useAppStore((s) => s.clockIso);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const myTxs = coinTxs.filter((t) => t.studentId === me.id);
  const balance = getStudentCoinBalance(coinTxs, me.id);
  const earnedToday = getDailyEarnedCoins(coinTxs, me.id, formatDateISO(clockIso));

  return (
    <div className="px-3.5 py-3 space-y-3.5">
      <div>
        <h1 className="text-lg font-black text-[#17181E]">Swiggy Campus Coins</h1>
        <div className="text-xs font-medium text-[#686B78]">Closed-loop rewards spent strictly inside Swiggy</div>
      </div>

      {/* Holographic-feel Obsidian & Saffron Coins Card */}
      <div className="relative rounded-3xl p-4 bg-hero-midnight shimmer-card text-white border border-[#2F3346] shadow-[0_12px_28px_rgba(23,24,30,0.28)] space-y-2.5">
        <FloatingFoodStickers emojis={["🪙", "✨", "🍕"]} />
        <div className="relative z-10 flex items-center justify-between">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" /> {me.firstName}&apos;s Balance
          </span>
          <Chip tone="green">1 Coin = ₹1</Chip>
        </div>
        <div className="relative z-10 text-4xl font-black tracking-tight">
          {balance} <span className="text-base font-bold text-white/70">Coins</span>
        </div>
        <div className="relative z-10 space-y-1">
          <div className="flex justify-between text-[10px] font-bold text-white/75">
            <span>Daily cap: {earnedToday}/{DEFAULT_ECONOMICS.COIN_DAILY_CAP}</span>
            <span>Max 20% off bills</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FC8019] to-[#FDBA74] rounded-full"
              style={{ width: `${Math.min(100, Math.round((earnedToday / DEFAULT_ECONOMICS.COIN_DAILY_CAP) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      <Card className="p-3 bg-gradient-to-r from-[#FFF4E5] to-[#FFE7CF] border-[#FFC994] flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#D95F00] shrink-0 mt-0.5" />
        <div className="text-[11px] text-[#3A2714] leading-snug">
          <strong>Why Coins instead of cash?</strong> Every Coin is funded by real Delivery Pool surplus (65% student share, 35% Swiggy margin) — keeping 100% of repeat spend inside Swiggy!
        </div>
      </Card>

      {/* Formula Ledger */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[#17181E]">Formula Ledger</span>
          <span className="text-[10px] font-extrabold text-[#0E8F60] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Zero arbitrary numbers
          </span>
        </div>
        {myTxs.length === 0 ? (
          <Card className="p-4 text-center space-y-1.5 bg-[var(--v-surface-2)]">
            <div className="w-11 h-11 mx-auto rounded-2xl bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)] flex items-center justify-center">
              <Coins className="w-6 h-6 text-[var(--v-accent)]" />
            </div>
            <div className="text-xs font-black text-[var(--v-ink)]">0 Coins yet (First-Time User!)</div>
            <div className="text-[11px] text-[var(--v-muted)]">
              SpeakPay works right now with 0 Coins — or pool an order to earn surplus-backed Coins!
            </div>
          </Card>
        ) : (
          myTxs.map((tx) => (
            <Card key={tx.id} className="p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${tx.amount > 0 ? "bg-[#E6FAF1] text-[#1BA672]" : "bg-[#FEF2F2] text-[#E23744]"}`}>
                  {tx.amount > 0 ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#17181E] truncate">{tx.reason}</div>
                  <div className="mt-0.5">
                    <WhyChip title="Exact Coin Formula" reasons={[tx.reason]} formula={tx.formula} />
                  </div>
                </div>
              </div>
              <span className={`text-sm font-black shrink-0 ${tx.amount > 0 ? "text-[#1BA672]" : "text-[#E23744]"}`}>
                {tx.amount > 0 ? `+${tx.amount}` : tx.amount}
              </span>
            </Card>
          ))
        )}
      </div>

      {/* Earn & Redeem Showcase (fills screen richly!) */}
      <div className="space-y-2">
        <div className="text-xs font-black uppercase tracking-wider text-[#17181E] flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#FC8019]" /> Earn &amp; Redeem Inside Swiggy
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Link href="/app/pool/new" className="p-2.5 rounded-2xl bg-gradient-to-br from-[#FFF1E3] to-[#FFE2C6] border border-[#FFC994] flex flex-col items-center gap-1">
            <FoodArtwork artworkKey="biryani" size="sm" className="w-10 h-10 rounded-xl text-xl border-0" />
            <span className="text-[10px] font-black text-[#7C2D12]">Food Pools</span>
            <span className="text-[9px] font-bold text-[#C2410C]">+11–22 Coins</span>
          </Link>
          <Link href="/app/outing" className="p-2.5 rounded-2xl bg-gradient-to-br from-[#EEF0FF] to-[#E0E4FF] border border-[#C7CBFF] flex flex-col items-center gap-1">
            <FoodArtwork artworkKey="cafe" size="sm" className="w-10 h-10 rounded-xl text-xl border-0" />
            <span className="text-[10px] font-black text-[#1E1B4B]">Dineout</span>
            <span className="text-[9px] font-bold text-[#4338CA]">Up to 20% off</span>
          </Link>
          <Link href="/app/community" className="p-2.5 rounded-2xl bg-gradient-to-br from-[#E6FAF1] to-[#D1FAE5] border border-[#86EFAC] flex flex-col items-center gap-1">
            <FoodArtwork artworkKey="egg" size="sm" className="w-10 h-10 rounded-xl text-xl border-0" />
            <span className="text-[10px] font-black text-[#064E3B]">Instamart</span>
            <span className="text-[9px] font-bold text-[#047857]">Snacks &amp; Bread</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
