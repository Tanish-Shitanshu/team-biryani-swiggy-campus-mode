"use client";

import React from "react";
import { Coins, ShieldCheck, ArrowUpRight, ArrowDownLeft, Info } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getStudentCoinBalance, getDailyEarnedCoins } from "@/lib/domain/coins";
import { DEFAULT_ECONOMICS } from "@/config/economics";
import { formatDateISO } from "@/lib/sim/clock";
import { Card, Chip, WhyChip } from "@/components/ui/primitives";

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
    <div className="px-3.5 py-3 space-y-3">
      <div>
        <h1 className="text-lg font-black text-[#1B1E24]">Swiggy Campus Coins</h1>
        <div className="text-xs text-[#686B78]">Closed-loop rewards spent strictly inside Swiggy</div>
      </div>

      <Card className="p-4 bg-gradient-to-br from-[#1B1E24] to-[#2B303B] text-white border-[#1B1E24] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-[#FDBA74] flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" /> {me.firstName}&apos;s Balance
          </span>
          <Chip tone="green">1 Coin = ₹1</Chip>
        </div>
        <div className="text-3xl font-black">{balance} <span className="text-base font-bold text-white/70">Coins</span></div>
        <div className="text-[11px] text-white/75">
          Earned today: {earnedToday}/{DEFAULT_ECONOMICS.COIN_DAILY_CAP} cap · Redeemable up to 20% of Food, Dineout &amp; Instamart bills.
        </div>
      </Card>

      <Card className="p-3 bg-[#FFF5EC] border-[#FFD8B5] flex items-start gap-2">
        <Info className="w-4 h-4 text-[#FC8019] shrink-0 mt-0.5" />
        <div className="text-[11px] text-[#3D4152] leading-snug">
          <strong>Why Coins instead of cash discounts?</strong> Every Coin is funded by real Delivery Pool surplus (65% student share, 35% Swiggy margin) and 5★ conversion value — keeping 100% of repeat spend inside Swiggy!
        </div>
      </Card>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-[#686B78]">Formula Ledger</span>
          <span className="text-[10px] font-bold text-[#158A5E] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Zero arbitrary numbers
          </span>
        </div>
        {myTxs.length === 0 ? (
          <Card className="p-5 text-center space-y-1">
            <div className="text-2xl">🪙</div>
            <div className="text-xs font-extrabold text-[#1B1E24]">0 Coins yet (First-Time User!)</div>
            <div className="text-[11px] text-[#686B78]">
              SpeakPay works right now with 0 Coins — or start/join a Delivery Pool to earn formula-backed Coins!
            </div>
          </Card>
        ) : (
          myTxs.map((tx) => (
            <Card key={tx.id} className="p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${tx.amount > 0 ? "bg-[#E9F9F1] text-[#1BA672]" : "bg-[#FEF2F2] text-[#E23744]"}`}>
                  {tx.amount > 0 ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#1B1E24] truncate">{tx.reason}</div>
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
    </div>
  );
}
