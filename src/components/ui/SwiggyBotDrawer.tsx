"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bot, X, Send, Sparkles, ArrowRight, Loader2, Cpu } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { PaymentCheckoutModal } from "./PaymentCheckoutModal";
import { VoiceInputButton } from "./VoiceInputButton";
import { cn, uid } from "@/lib/utils";
import type { BotCard } from "@/app/api/bot/chat/route";
import type { ActiveOrder } from "@/lib/domain/types";

interface ChatMsg {
  id: string;
  role: "user" | "bot";
  text: string;
  toolUsed?: string;
  provider?: string;
  cards?: BotCard[];
}

const BOT_PROMPTS = [
  "Order bread omelette",
  "High protein under 200",
  "What's in mess tonight?",
  "Find my Vibe matches",
  "Check my Coins balance",
];

export function SwiggyBotDrawer() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkoutItem, setCheckoutItem] = useState<BotCard | null>(null);
  const [msgs, setMsgs] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "bot",
      text: `Hey ${me.firstName} — I'm Swiggy Genie, your live campus ordering bot. Tell me what you're craving, check tonight's mess menu, launch a pool, or find Vibe matches.`,
      toolUsed: "swiggy-mcp:ready",
      provider: "live-backend",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  const sendMessage = async (text: string) => {
    const cleaned = text.trim();
    if (!cleaned || busy) return;
    setInput("");
    setMsgs((m) => [...m, { id: uid("u"), role: "user", text: cleaned }]);
    setBusy(true);
    try {
      const r = await fetch("/api/bot/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: me.id, message: cleaned, nowIso: clockIso }),
      });
      const data = await r.json();
      setMsgs((m) => [
        ...m,
        {
          id: uid("b"),
          role: "bot",
          text: data.reply ?? "Done! Let me know what else you need.",
          toolUsed: data.toolUsed,
          provider: data.provider,
          cards: data.cards ?? [],
        },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        { id: uid("b"), role: "bot", text: "Couldn't reach the bot API right now — try again in a second." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Sleek Floating Bot Trigger */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Swiggy Genie Ordering Bot"
          className="fixed bottom-[78px] lg:bottom-6 right-4 lg:right-6 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 lg:px-4 lg:py-3 rounded-full v-btn-accent shadow-[0_12px_28px_rgba(0,0,0,0.28)] border border-white/25 hover:scale-[1.03] active:scale-95 transition cursor-pointer animate-glow-pulse"
        >
          <Bot className="w-5 h-5" />
          <span className="text-xs font-black tracking-tight hidden sm:inline">Swiggy Bot</span>
        </button>
      )}

      {/* Drawer Panel */}
      {open && (
        <div className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-[110] w-full sm:w-[390px] h-[82vh] sm:h-[590px] bg-[var(--v-surface)] border border-[var(--v-line)] sm:rounded-3xl rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-pop-in">
          {/* Header */}
          <div className="px-4 py-3 bg-[#0E1117] text-white flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl v-btn-accent flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black leading-tight">Swiggy Genie Bot</div>
                <div className="text-[10px] text-white/65 flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1BA672]" /> Live MCP + Order Agent
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
              aria-label="Close Swiggy Bot"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar p-3.5 space-y-3 bg-[var(--v-bg)]">
            {msgs.map((msg) => (
              <div key={msg.id} className={cn("flex flex-col gap-1.5", msg.role === "user" ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed",
                    msg.role === "user"
                      ? "v-btn-accent font-bold rounded-br-sm"
                      : "bg-[var(--v-surface)] text-[var(--v-ink)] border border-[var(--v-line)] rounded-bl-sm shadow-xs"
                  )}
                >
                  {msg.text}
                  {msg.toolUsed && (
                    <div className="mt-1.5 flex items-center gap-1 text-[9px] font-mono text-[var(--v-muted)]">
                      <Cpu className="w-2.5 h-2.5 text-[var(--v-accent)]" /> {msg.toolUsed} · {msg.provider}
                    </div>
                  )}
                </div>

                {msg.cards && msg.cards.length > 0 && (
                  <div className="w-full max-w-[92%] space-y-1.5">
                    {msg.cards.map((card, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-2xl bg-[var(--v-surface)] border border-[var(--v-line)] flex items-center justify-between gap-2 shadow-xs"
                      >
                        <div className="min-w-0">
                          {card.tag && (
                            <span className="text-[9px] font-black uppercase tracking-wider text-[var(--v-accent)]">
                              {card.tag}
                            </span>
                          )}
                          <div className="text-xs font-black text-[var(--v-ink)] truncate">{card.title}</div>
                          <div className="text-[10px] text-[var(--v-muted)] truncate">{card.subtitle}</div>
                        </div>
                        {card.type === "order_option" ? (
                          <button
                            onClick={() => setCheckoutItem(card)}
                            className="v-btn-accent px-2.5 py-1.5 rounded-xl text-[10.5px] font-black shrink-0 cursor-pointer"
                          >
                            {card.ctaLabel}
                          </button>
                        ) : (
                          <Link
                            href={card.href ?? "/app/home"}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--v-accent-soft)] text-[var(--v-accent)] border border-[var(--v-accent-border)] text-[10.5px] font-black shrink-0"
                          >
                            {card.ctaLabel} <ArrowRight className="w-3 h-3" />
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-[var(--v-surface)] border border-[var(--v-line)] text-xs text-[var(--v-muted)]">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--v-accent)]" /> Running Swiggy MCP tools…
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar bg-[var(--v-surface)] border-t border-[var(--v-line)]">
            {BOT_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => sendMessage(p)}
                className="px-2.5 py-1 rounded-full bg-[var(--v-surface-2)] hover:bg-[var(--v-accent-soft)] hover:text-[var(--v-accent)] border border-[var(--v-line)] text-[10px] font-bold text-[var(--v-ink-mid)] whitespace-nowrap shrink-0 cursor-pointer transition"
              >
                <Sparkles className="w-2.5 h-2.5 inline mr-0.5" /> {p}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 bg-[var(--v-surface)] flex items-center gap-2"
          >
            <VoiceInputButton
              size="sm"
              sampleFallback="Order bread omelette"
              onTranscript={(text) => {
                setInput(text);
                sendMessage(text);
              }}
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask "bread omelette" or "mess tonight"...'
              className="flex-1 px-3 py-2 rounded-xl bg-[var(--v-surface-2)] border border-[var(--v-line)] text-xs font-semibold text-[var(--v-ink)] outline-none focus:border-[var(--v-accent)]"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-9 h-9 rounded-xl v-btn-accent flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Real Gateway Checkout Launched Directly From Bot Chat! */}
      {checkoutItem && (
        <PaymentCheckoutModal
          open={Boolean(checkoutItem)}
          onClose={() => setCheckoutItem(null)}
          studentId={me.id}
          amountInr={checkoutItem.price ?? 138}
          description={`${checkoutItem.title} · ${checkoutItem.restaurantName ?? "Swiggy"}`}
          refType="bot"
          refId={checkoutItem.itemId ?? checkoutItem.restaurantId ?? "bot-chat"}
          onSuccess={(payment) => {
            const ord: ActiveOrder = {
              id: uid("ord"),
              studentId: me.id,
              restaurantId: checkoutItem.restaurantId ?? "omelette_express",
              restaurantName: checkoutItem.restaurantName ?? "Swiggy Kitchen",
              items: [
                {
                  itemId: checkoutItem.itemId ?? "i1",
                  name: checkoutItem.itemName ?? checkoutItem.title,
                  qty: 1,
                  price: checkoutItem.price ?? 138,
                },
              ],
              subtotal: checkoutItem.price ?? 138,
              deliveryFee: 0,
              platformFee: 0,
              tax: 0,
              discount: 0,
              coinsUsed: 0,
              total: checkoutItem.price ?? 138,
              status: "placed",
              etaMin: 16,
              placedAt: clockIso,
            };
            placeOrder(ord, 0);
            showToast({
              title: `Paid via ${payment.gatewayOrderId}!`,
              subtitle: `Order sent to ${ord.restaurantName}`,
              tone: "green",
            });
            setMsgs((m) => [
              ...m,
              {
                id: uid("b"),
                role: "bot",
                text: `Confirmed! Paid ₹${payment.amountInr} (${payment.gatewayPaymentId}). Your order from ${ord.restaurantName} is live and arriving in ~16 mins!`,
                toolUsed: "payments:captured",
                provider: payment.gateway,
              },
            ]);
          }}
        />
      )}
    </>
  );
}
