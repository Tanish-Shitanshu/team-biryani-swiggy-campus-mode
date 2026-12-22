"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Mic, MicOff, Send, CheckCircle2, Sparkles, Clock, Coins, ArrowLeft, Zap, Bike, Flame } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { callMcpTool } from "@/lib/mcp/client";
import { getStudentCoinBalance, computeMaxRedeemable } from "@/lib/domain/coins";
import { Button, Card, Chip, WhyChip, VegBadge } from "@/components/ui/primitives";
import { FoodArtwork, VoiceWaveBars, FloatingFoodStickers } from "@/components/ui/FoodArtwork";
import { PaymentCheckoutModal } from "@/components/ui/PaymentCheckoutModal";
import type { PaymentGateway } from "@/lib/db/repository";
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

const TRENDING_CRAVINGS = [
  { key: "egg", title: "Bread Omelette", price: "₹89", prompt: "bread omelette", meta: "12m · Morning hit" },
  { key: "biryani", title: "Chicken Biryani", price: "₹229", prompt: "order my usual biryani from Melrose", meta: "18m · #1 Campus" },
  { key: "paratha", title: "Anda Paratha", price: "₹119", prompt: "2 anda paratha aur chai", meta: "15m · Hostel fav" },
  { key: "momos", title: "Spicy Momos", price: "₹129", prompt: "kuch spicy under 150", meta: "14m · Late night" },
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
  const [payOpen, setPayOpen] = useState(false);
  const [payGateway, setPayGateway] = useState<PaymentGateway>("razorpay_upi");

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
    <div className="px-3.5 py-3 space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#FFDAB8] shadow-xs">
            <ArrowLeft className="w-4 h-4 text-[#17181E]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#17181E] leading-tight">SpeakPay</h1>
            <div className="text-[10.5px] font-semibold text-[#686B78]">
              {me.firstName} · {me.orderHistory.length === 0 ? "First-time user" : `${me.orderHistory.length} past orders`} · {balance} Coins
            </div>
          </div>
        </div>
        <Chip tone="orange"><Zap className="w-2.5 h-2.5" /> Swiggy MCP</Chip>
      </div>

      {/* Animated Midnight Voice Console Hero */}
      <div className="relative rounded-3xl p-3.5 bg-hero-midnight shimmer-card text-white shadow-[0_12px_28px_rgba(23,24,30,0.22)] border border-[#2F3346]">
        <FloatingFoodStickers emojis={["🍳", "🌯", "☕"]} />
        <div className="relative z-10 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">
              <Sparkles className="w-3 h-3" /> Say it in Hinglish → Straight to UPI
            </span>
            <VoiceWaveBars colorClass={listening ? "bg-[#E23744]" : "bg-[#FC8019]"} className="h-3.5" />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleVoice}
              disabled={!speechSupported}
              className={cn(
                "w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition cursor-pointer",
                listening
                  ? "bg-[#E23744] animate-pulse"
                  : "bg-gradient-to-br from-[#FC8019] to-[#FF5E1A] animate-glow-pulse"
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
              className="flex-1 bg-white/12 backdrop-blur border border-white/20 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/55 outline-none focus:border-[#FC8019]"
            />
            <button
              type="button"
              onClick={() => runSpeakPay(query)}
              className="w-10 h-10 rounded-xl bg-white text-[#17181E] flex items-center justify-center shrink-0 cursor-pointer hover:bg-[#FFF1E3] transition shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {SAMPLE_PROMPTS.map((sp) => (
              <button
                key={sp}
                onClick={() => runSpeakPay(sp)}
                className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-[#FC8019] border border-white/10 text-[10px] font-bold text-white/95 transition cursor-pointer"
              >
                {sp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <Card className="p-5 text-center bg-gradient-to-br from-[#FFF4E8] to-white border-[#FFD1A6]">
          <VoiceWaveBars colorClass="bg-[#FC8019]" className="h-5 justify-center mb-2" />
          <div className="text-xs font-extrabold text-[#17181E]">
            Parsing craving via Swiggy MCP &amp; ranking best 2 options…
          </div>
        </Card>
      )}

      {/* Order Confirmation & Tracking */}
      {liveTrackedOrder && (
        <Card className="p-4 bg-gradient-to-br from-[#E6FAF1] to-white border-[#86EFAC] space-y-3 animate-pop-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-8 h-8 text-[#1BA672] shrink-0" />
            <div>
              <div className="text-sm font-black text-[#17181E]">Order Placed! {formatINR(liveTrackedOrder.total)}</div>
              <div className="text-[11px] text-[#3A3D4D]">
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
                  <div className={cn("h-1.5 rounded-full transition-all", reached ? "bg-[#1BA672]" : "bg-[#E2E8F0]")} />
                  <div className="text-[9px] font-bold uppercase text-[#3A3D4D]">{st.replace("_", " ")}</div>
                </div>
              );
            })}
          </div>
          <div className="bg-white rounded-xl p-2.5 border border-[#B7EBCE]">
            <div className="text-[11px] font-extrabold text-[#17181E] mb-1 flex items-center gap-1">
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
                    ratedValue >= star ? "bg-[#FC8019] text-white border-[#FC8019]" : "bg-[#FFF4E8] text-[#686B78] border-[#FFDAB8]"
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
        <div className="space-y-3 animate-pop-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-[#D95F00]">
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
                    active ? "border-2 border-[#FC8019] bg-gradient-to-r from-[#FFF1E3] to-white" : "border-[#EFE1D3] hover:border-[#FFD1A6]"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <FoodArtwork artworkKey={opt.item.artworkKey} size="md" animated={active} />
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
                        <span className="text-sm font-black text-[#17181E] shrink-0">
                          {formatINR(opt.totalBeforeCoins)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <VegBadge veg={opt.item.veg} egg={opt.item.egg} />
                        <div className="text-xs font-extrabold text-[#17181E] truncate">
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
                          className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E6FAF1] border border-[#B7EBCE] text-[10px] font-extrabold text-[#0E8F60]"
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

          {selected && (
            <Card className="p-3.5 space-y-2.5 bg-gradient-to-br from-white to-[#FFF4E8]">
              <div className="text-xs font-black text-[#17181E]">Bill Summary</div>
              <div className="space-y-1 text-xs text-[#3A3D4D]">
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
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFF1E3] border border-[#FFD1A6] cursor-pointer">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#D95F00]">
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

              <div className="flex justify-between items-center pt-2 border-t border-[#FFDAB8]">
                <span className="text-sm font-black text-[#17181E]">To Pay</span>
                <span className="text-lg font-black text-[#17181E]">{formatINR(finalPay)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => {
                    setPayGateway("razorpay_upi");
                    setPayOpen(true);
                  }}
                >
                  Razorpay UPI · {formatINR(finalPay)}
                </Button>
                <Button
                  variant="dark"
                  size="lg"
                  onClick={() => {
                    setPayGateway("paypal_sandbox");
                    setPayOpen(true);
                  }}
                >
                  PayPal Sandbox
                </Button>
              </div>
              <div className="text-[10px] text-center text-[#686B78]">
                Real server-backed Payment Intent + SHA-256 Sandbox Receipt (Test Fail supported!)
              </div>
            </Card>
          )}

          {selected && (
            <PaymentCheckoutModal
              open={payOpen}
              onClose={() => setPayOpen(false)}
              studentId={me.id}
              amountInr={finalPay}
              coinsUsed={coinsApplied}
              initialGateway={payGateway}
              description={`${selected.qty}× ${selected.item.name} · ${selected.restaurant.name}`}
              onSuccess={(payment) => {
                handlePay(payment.methodLabel);
              }}
            />
          )}
        </div>
      )}

      {/* Rich Food-Filled Empty State (ZERO white void!) */}
      {!loading && options.length === 0 && !liveTrackedOrder && (
        <div className="space-y-3 animate-pop-in">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-black uppercase tracking-wider text-[#17181E] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FC8019]" /> 1-Tap Trending Campus Orders
            </h2>
            <Chip tone="green">0 Coins OK</Chip>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {TRENDING_CRAVINGS.map((item, idx) => (
              <button
                key={item.title}
                onClick={() => runSpeakPay(item.prompt)}
                className="text-left p-2.5 rounded-2xl bg-white border border-[#EFE1D3] shadow-[0_4px_14px_rgba(252,128,25,0.08)] hover:border-[#FC8019] hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <FoodArtwork artworkKey={item.key} size="lg" animated={idx < 2} className="h-24 mb-2" />
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-[#17181E] truncate">{item.title}</span>
                  <span className="text-[10px] font-black text-[#D95F00] bg-[#FFF1E3] px-1.5 py-0.5 rounded-md shrink-0">
                    {item.price}
                  </span>
                </div>
                <div className="text-[10px] font-semibold text-[#686B78] mt-0.5">{item.meta}</div>
              </button>
            ))}
          </div>

          <Card className="p-3 bg-gradient-to-r from-[#EEF0FF] via-[#FFF4E8] to-[#E6FAF1] border-[#FFDAB8] flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white shadow-xs flex items-center justify-center text-xl shrink-0 animate-float-bob">
              ⚡
            </div>
            <div className="text-[11px] text-[#17181E] leading-snug">
              <strong className="font-black">No history? No problem.</strong> SpeakPay skips 12 browsing screens and opens UPI checkout with the best 2 diverse picks even at <strong>0 orders &amp; 0 Coins</strong>.
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
