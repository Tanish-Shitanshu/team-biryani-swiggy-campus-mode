"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Mic, MicOff, Send, CheckCircle2, Sparkles, Clock, Coins, ArrowLeft, Zap, Bike } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { callMcpTool } from "@/lib/mcp/client";
import { getStudentCoinBalance, computeMaxRedeemable } from "@/lib/domain/coins";
import { Button, Card, Chip, WhyChip, VegBadge } from "@/components/ui/primitives";
import { FoodArtwork } from "@/components/ui/FoodArtwork";
import { cn, formatINR, uid } from "@/lib/utils";
import type { SpeakPayOption } from "@/lib/domain/speakpay";
import type { ActiveOrder } from "@/lib/domain/types";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

const SAMPLE_PROMPTS = [
  "bread omelette",
  "order my usual biryani from Melrose",
  "2 anda paratha aur chai",
  "kuch spicy under 150",
];

export default function SpeakPayPage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const pools = useAppStore((s) => s.pools);
  const coinTxs = useAppStore((s) => s.coinTxs);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const orders = useAppStore((s) => s.orders);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const advanceOrderStatus = useAppStore((s) => s.advanceOrderStatus);
  const rateOrder = useAppStore((s) => s.rateOrder);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const balance = getStudentCoinBalance(coinTxs, me.id);

  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<SpeakPayOption[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [useCoins, setUseCoins] = useState(false);
  const [paidOrder, setPaidOrder] = useState<ActiveOrder | null>(null);
  const [ratedValue, setRatedValue] = useState(0);

  useEffect(() => {
    const win = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setSpeechSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  const runSpeakPay = useCallback(
    async (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setQuery(cleaned);
      setLoading(true);
      setPaidOrder(null);
      setRatedValue(0);
      try {
        const res = await callMcpTool<{ options: SpeakPayOption[] }>({
          server: "campus-mcp",
          tool: "rank_speakpay",
          args: { query: cleaned, studentId: me.id, nowIso: clockIso },
          transport: mcpTransport,
        });
        const openPools = pools.filter((p) => p.status === "open");
        const enriched = (res.data.options ?? []).map((opt) => {
          const match = openPools.find((p) => p.restaurantId === opt.restaurant.id);
          return match
            ? {
                ...opt,
                livePool: {
                  poolId: match.id,
                  savedFee: Math.max(10, opt.deliveryFee - 16),
                  participantsCount: match.participants.length,
                },
              }
            : opt;
        });
        setOptions(enriched);
        setSelectedIdx(0);
        setUseCoins(false);
      } finally {
        setLoading(false);
      }
    },
    [me.id, clockIso, mcpTransport, pools]
  );

  const toggleVoice = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;
    if (listening) {
      setListening(false);
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    setListening(true);
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? "";
      setListening(false);
      if (transcript) runSpeakPay(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  const selected = options[selectedIdx];
  const maxRedeem = selected ? computeMaxRedeemable(selected.totalBeforeCoins, balance) : 0;
  const coinsApplied = useCoins && balance > 0 ? maxRedeem : 0;
  const finalPay = selected ? Math.max(0, selected.totalBeforeCoins - coinsApplied) : 0;

  const handlePay = async (method: string) => {
    if (!selected) return;
    await callMcpTool({
      server: "swiggy-sim",
      tool: "place_food_order",
      args: { restaurantId: selected.restaurant.id, total: finalPay, studentId: me.id },
      transport: mcpTransport,
    });
    const order: ActiveOrder = {
      id: uid("ord"),
      studentId: me.id,
      restaurantId: selected.restaurant.id,
      restaurantName: selected.restaurant.name,
      items: [{ itemId: selected.item.id, name: selected.item.name, qty: selected.qty, price: selected.item.price }],
      subtotal: selected.subtotal,
      deliveryFee: selected.deliveryFee,
      platformFee: selected.platformFee,
      tax: selected.tax,
      discount: 0,
      coinsUsed: coinsApplied,
      total: finalPay,
      status: "placed",
      etaMin: selected.etaMin,
      placedAt: clockIso,
    };
    placeOrder(order, coinsApplied);
    setPaidOrder(order);
    showToast({ title: `Paid ${formatINR(finalPay)} via ${method}`, subtitle: `${selected.restaurant.name} · ${selected.etaMin}m`, tone: "green" });
    setTimeout(() => advanceOrderStatus(order.id, "preparing"), 1200);
    setTimeout(() => advanceOrderStatus(order.id, "picked_up"), 2800);
  };

  const liveTrackedOrder = paidOrder ? orders.find((o) => o.id === paidOrder.id) ?? paidOrder : null;

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#1B1E24] leading-tight">SpeakPay</h1>
            <div className="text-[10.5px] text-[#686B78]">
              {me.firstName} · {me.orderHistory.length === 0 ? "First-time user" : `${me.orderHistory.length} past orders`} · {balance} Coins
            </div>
          </div>
        </div>
        <Chip tone="orange"><Zap className="w-2.5 h-2.5" /> Swiggy MCP</Chip>
      </div>

      {/* Voice + Text Input Card */}
      <Card className="p-3 bg-gradient-to-br from-[#1B1E24] to-[#2B303B] text-white border-[#1B1E24]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVoice}
            disabled={!speechSupported}
            className={cn(
              "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer",
              listening
                ? "bg-[#E23744] animate-pulse"
                : "bg-[#FC8019] hover:bg-[#E46F0E]"
            )}
            title={speechSupported ? "Tap to speak (Hinglish supported)" : "Voice unavailable in this browser — type below"}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSpeakPay(query)}
            placeholder='Try "bread omelette" or "my usual roll"'
            className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#FC8019]"
          />
          <button
            type="button"
            onClick={() => runSpeakPay(query)}
            className="w-10 h-10 rounded-xl bg-white text-[#1B1E24] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#FFF5EC]"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-1.5 flex-wrap mt-2.5">
          {SAMPLE_PROMPTS.map((sp) => (
            <button
              key={sp}
              onClick={() => runSpeakPay(sp)}
              className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#FC8019] text-[10px] font-bold text-white/90 transition cursor-pointer"
            >
              {sp}
            </button>
          ))}
        </div>
      </Card>

      {/* Loading Skeleton */}
      {loading && (
        <Card className="p-4 text-center">
          <Sparkles className="w-5 h-5 text-[#FC8019] mx-auto animate-spin mb-1" />
          <div className="text-xs font-bold text-[#3D4152]">
            Parsing craving via Swiggy MCP &amp; ranking best 2 options…
          </div>
        </Card>
      )}

      {/* Order Confirmation & Tracking */}
      {liveTrackedOrder && (
        <Card className="p-4 bg-[#E9F9F1] border-[#B7EBCE] space-y-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-8 h-8 text-[#1BA672] shrink-0" />
            <div>
              <div className="text-sm font-black text-[#1B1E24]">Order Placed! {formatINR(liveTrackedOrder.total)}</div>
              <div className="text-[11px] text-[#3D4152]">
                {liveTrackedOrder.restaurantName} · Arriving in ~{liveTrackedOrder.etaMin} mins
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1 text-center">
            {(["placed", "preparing", "picked_up", "delivered"] as const).map((st, idx) => {
              const orderSteps = ["placed", "preparing", "picked_up", "delivered"];
              const reached = orderSteps.indexOf(liveTrackedOrder.status) >= idx;
              return (
                <div key={st} className="space-y-1">
                  <div className={cn("h-1.5 rounded-full", reached ? "bg-[#1BA672]" : "bg-white")} />
                  <div className="text-[9px] font-bold uppercase text-[#3D4152]">{st.replace("_", " ")}</div>
                </div>
              );
            })}
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-[#B7EBCE]">
            <div className="text-[11px] font-extrabold text-[#1B1E24] mb-1 flex items-center gap-1">
              <Bike className="w-3.5 h-3.5 text-[#1BA672]" /> Rate to auto-post a 5★ Peer Reorder Card (+5 Coins/peer!)
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => {
                    setRatedValue(star);
                    rateOrder(liveTrackedOrder.id, star);
                    showToast({
                      title: `Rated ${star}★!`,
                      subtitle: star >= 4 ? "Posted to Campus Wall for peer Coin conversions!" : "Thanks for the feedback",
                      tone: "orange",
                    });
                  }}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-xs font-black border cursor-pointer",
                    ratedValue >= star ? "bg-[#FC8019] text-white border-[#FC8019]" : "bg-[#F5F6F8] text-[#686B78] border-[#E9E9EB]"
                  )}
                >
                  {star}★
                </button>
              ))}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setPaidOrder(null)} className="w-full">
            Order Something Else
          </Button>
        </Card>
      )}

      {/* Direct Payment Sheet — Best 2 Options */}
      {!loading && !liveTrackedOrder && options.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-[#686B78]">
              Best 2 Options · Straight to Pay
            </h2>
            {balance === 0 && <Chip tone="green">0 Coins OK</Chip>}
          </div>

          <div className="space-y-2.5">
            {options.map((opt, idx) => {
              const active = idx === selectedIdx;
              return (
                <Card
                  key={opt.id}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    "p-3 cursor-pointer transition",
                    active ? "border-2 border-[#FC8019] bg-[#FFF5EC]/40" : "border-[#E9E9EB] hover:border-[#FFD8B5]"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <FoodArtwork artworkKey={opt.item.artworkKey} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Chip tone={idx === 0 ? "orange" : "indigo"}>{opt.tag}</Chip>
                          <WhyChip
                            title={`Why ${opt.tag}?`}
                            reasons={opt.why}
                            formula="score = 0.30×taste + 0.25×rating + 0.20×eta + 0.15×value + 0.10×reliability (+0.50 usual)"
                          />
                        </div>
                        <span className="text-sm font-black text-[#1B1E24] shrink-0">
                          {formatINR(opt.totalBeforeCoins)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <VegBadge veg={opt.item.veg} egg={opt.item.egg} />
                        <div className="text-xs font-extrabold text-[#1B1E24] truncate">
                          {opt.qty}× {opt.item.name}
                        </div>
                      </div>
                      <div className="text-[10.5px] text-[#686B78] truncate">
                        {opt.restaurant.name} · {opt.item.rating}★ · <Clock className="w-2.5 h-2.5 inline" /> {opt.etaMin}m
                      </div>
                      {opt.livePool && (
                        <Link
                          href={`/app/pool/${opt.livePool.poolId}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E9F9F1] border border-[#B7EBCE] text-[10px] font-extrabold text-[#158A5E]"
                        >
                          Join live pool → save ₹{opt.livePool.savedFee} delivery!
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Bill Breakdown & UPI Payment */}
          {selected && (
            <Card className="p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold text-[#1B1E24]">Bill Summary</div>
              <div className="space-y-1 text-xs text-[#3D4152]">
                <div className="flex justify-between">
                  <span>Item total ({selected.qty}×)</span>
                  <span className="font-bold">{formatINR(selected.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span className="font-bold">{formatINR(selected.deliveryFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform fee + 5% GST</span>
                  <span className="font-bold">{formatINR(selected.platformFee + selected.tax)}</span>
                </div>
              </div>

              {balance > 0 && maxRedeem > 0 && (
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF5EC] border border-[#FFD8B5] cursor-pointer">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#E46F0E]">
                    <Coins className="w-4 h-4" />
                    Use {maxRedeem} Swiggy Coins (bal {balance})
                  </span>
                  <input
                    type="checkbox"
                    checked={useCoins}
                    onChange={(e) => setUseCoins(e.target.checked)}
                    className="w-4 h-4 accent-[#FC8019]"
                  />
                </label>
              )}

              <div className="flex justify-between items-center pt-2 border-t border-[#E9E9EB]">
                <span className="text-sm font-black text-[#1B1E24]">To Pay</span>
                <span className="text-lg font-black text-[#1B1E24]">{formatINR(finalPay)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="primary" size="lg" onClick={() => handlePay("Google Pay UPI")}>
                  GPay · {formatINR(finalPay)}
                </Button>
                <Button variant="dark" size="lg" onClick={() => handlePay("PhonePe UPI")}>
                  PhonePe UPI
                </Button>
              </div>
              <div className="text-[10px] text-center text-[#686B78]">
                Sandbox checkout · Zero real money moved · LIVE_ORDERING=false
              </div>
            </Card>
          )}
        </div>
      )}

      {!loading && options.length === 0 && !liveTrackedOrder && (
        <Card className="p-5 text-center space-y-2">
          <div className="text-3xl">🎙️</div>
          <div className="text-sm font-extrabold text-[#1B1E24]">Tap a chip or speak your craving</div>
          <p className="text-xs text-[#686B78]">
            Skip 12 browsing screens — SpeakPay works even if you have <strong>0 past orders and 0 Swiggy Coins</strong>.
          </p>
        </Card>
      )}
    </div>
  );
}
