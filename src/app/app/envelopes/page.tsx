"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, ChevronDown, ChevronUp, Vote, Trophy } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { callMcpTool } from "@/lib/mcp/client";
import { pickWinningEnvelope, distributeEnvelopeItemsToMembers } from "@/lib/domain/envelopes";
import { computeSplitLedger } from "@/lib/domain/split";
import { Button, Card, Chip, WhyChip, VegBadge } from "@/components/ui/primitives";
import { FoodArtwork, FloatingFoodStickers } from "@/components/ui/FoodArtwork";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";
import { PaymentCheckoutModal } from "@/components/ui/PaymentCheckoutModal";
import { cn, formatINR, uid } from "@/lib/utils";
import type { ActiveOrder, Envelope } from "@/lib/domain/types";

const DEFAULT_PROMPT = "Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg";

export default function EnvelopesPage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const envelopes = useAppStore((s) => s.envelopes);
  const envelopePrompt = useAppStore((s) => s.envelopePrompt);
  const setEnvelopes = useAppStore((s) => s.setEnvelopes);
  const voteEnvelope = useAppStore((s) => s.voteEnvelope);
  const addSplitLedger = useAppStore((s) => s.addSplitLedger);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const clockIso = useAppStore((s) => s.clockIso);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [prompt, setPrompt] = useState(envelopePrompt || DEFAULT_PROMPT);
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const handleBuild = async () => {
    setLoading(true);
    try {
      const res = await callMcpTool<{ envelopes: Envelope[] }>({
        server: "campus-mcp",
        tool: "build_envelopes",
        args: { prompt },
        transport: mcpTransport,
      });
      setEnvelopes(prompt, res.data.envelopes);
      setExpandedId(res.data.envelopes[0]?.id ?? null);
      showToast({
        title: `Built ${res.data.envelopes.length} valid Meal Envelopes!`,
        subtitle: "Tap any envelope to unfold dishes & vote",
        tone: "orange",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateFriendVotes = () => {
    if (envelopes.length === 0) return;
    const target = envelopes[0].id;
    voteEnvelope(target, "mohit", false);
    voteEnvelope(target, "riya", false);
    if (envelopes[1]) voteEnvelope(envelopes[1].id, "sukhraj", false);
    showToast({ title: "Friends voted via shared link!", tone: "indigo" });
  };

  const winner = pickWinningEnvelope(envelopes);

  const handleCheckoutAndSplit = () => {
    if (!winner) return;
    setCheckoutOpen(true);
  };

  const finalizeWinnerOrderAndSplit = () => {
    if (!winner) return;
    const order: ActiveOrder = {
      id: uid("ord_env"),
      studentId: me.id,
      restaurantId: winner.restaurantId,
      restaurantName: winner.restaurantName,
      items: winner.items.map((x) => ({
        itemId: x.item.id,
        name: x.item.name,
        qty: x.qty,
        price: x.item.price,
      })),
      subtotal: winner.subtotal,
      deliveryFee: winner.deliveryFee,
      platformFee: winner.platformFee,
      tax: winner.tax,
      discount: winner.discount,
      coinsUsed: 0,
      total: winner.total,
      status: "placed",
      etaMin: 28,
      placedAt: clockIso,
    };
    placeOrder(order, 0);
    // Value-aware Splitwise: members are the payer plus everyone who actually
    // voted on the winning envelope (never a hardcoded squad), and each
    // member's itemTotal is derived by distributing the winner's real dish
    // units round-robin — so the itemized ledger reflects true order values.
    const splitId = uid("split");
    const voterIds = Array.from(new Set([me.id, ...winner.votes])).filter(Boolean);
    const memberIds = voterIds.length >= 2
      ? voterIds
      : [me.id, ...(students.find((s) => s.id !== me.id) ? [students.find((s) => s.id !== me.id)!.id] : [])];
    const distributed = distributeEnvelopeItemsToMembers(winner.items, memberIds);
    const members = memberIds.map((id) => {
      const st = students.find((x) => x.id === id) ?? me;
      return {
        studentId: st.id,
        name: st.firstName,
        upiVpa: st.upiVpa,
        itemTotal: distributed.find((d) => d.studentId === id)?.itemTotal ?? 0,
      };
    });
    const ledger = computeSplitLedger({
      id: splitId,
      title: `${winner.theme} Party (${winner.restaurantName})`,
      total: winner.total,
      mode: "itemized",
      payerId: me.id,
      members,
    });
    addSplitLedger(ledger);
    showToast({ title: "Paid & winner locked!", subtitle: "Opening persisted Splitwise UPI Ledger", tone: "green" });
    router.push(`/app/split/${splitId}`);
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <Link href="/app/plan" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
          <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
        </Link>
        <div>
          <h1 className="text-base font-black text-[#1B1E24]">Prompt-to-Envelopes</h1>
          <div className="text-[10.5px] text-[#686B78]">25-min group debate → 45-sec vote &amp; split</div>
        </div>
      </div>

      <div className="relative rounded-3xl bg-hero-indigo shimmer-card p-3.5 text-white shadow-[0_10px_24px_rgba(80,70,229,0.28)] space-y-2.5">
        <FloatingFoodStickers emojis={["🍕", "🍝", "🥤"]} />
        <label className="relative z-10 text-[10px] font-black uppercase tracking-wider text-white/90 block">
          Describe Your Party (Hinglish works!)
        </label>
        <div className="relative z-10 flex items-start gap-2">
          <textarea
            rows={2}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="flex-1 p-2.5 rounded-xl border border-white/25 bg-white/95 text-xs font-bold text-[#17181E] outline-none focus:ring-2 focus:ring-[#FDBA74]"
          />
          <VoiceInputButton
            size="md"
            sampleFallback={DEFAULT_PROMPT}
            className="bg-white/20 text-white border-white/30"
            onTranscript={(t) => setPrompt(t)}
          />
        </div>
        <Button variant="primary" size="md" className="relative z-10 w-full" onClick={handleBuild} disabled={loading}>
          <Sparkles className="w-4 h-4" />
          {loading ? "Optimizing via Swiggy MCP…" : "Build 4 Meal Envelopes"}
        </Button>
      </div>

      {envelopes.length === 0 && (
        <div className="space-y-2.5 animate-pop-in">
          <div className="text-xs font-black uppercase tracking-wider text-[#17181E]">
            1-Tap Hostel Party Presets
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { key: "pizza", title: "Italian Feast", budget: "₹2,500 · 4 ppl", text: "Biryani nahi, want Italian, budget 2500, 4 very hungry people, 2 veg" },
              { key: "biryani", title: "Biryani Blowout", budget: "₹1,800 · 5 ppl", text: "Dum biryani feast under 1800 for 5 friends, 2 veg" },
              { key: "momos", title: "Exam-Night Rolls", budget: "₹900 · 4 ppl", text: "Late night spicy momos and rolls budget 900 for 4" },
              { key: "healthy", title: "Post-Gym Squad", budget: "₹1,400 · 3 ppl", text: "High protein healthy bowls budget 1400 for 3" },
            ].map((p, i) => (
              <button
                key={p.title}
                onClick={() => setPrompt(p.text)}
                className="text-left p-2.5 rounded-2xl bg-white border border-[#EFE1D3] shadow-xs hover:border-[#5046E5] hover:-translate-y-0.5 transition cursor-pointer"
              >
                <FoodArtwork artworkKey={p.key} size="lg" animated={i === 0} className="h-20 mb-2" />
                <div className="text-xs font-black text-[#17181E]">{p.title}</div>
                <div className="text-[10px] font-bold text-[#5046E5]">{p.budget}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {envelopes.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#686B78]">
              Tap to Unfold &amp; Vote ({envelopes.length} Options)
            </span>
            <button
              onClick={handleSimulateFriendVotes}
              className="text-[10.5px] font-extrabold text-[#4F46E5] hover:underline cursor-pointer"
            >
              Simulate Friends Vote
            </button>
          </div>

          {envelopes.map((env) => {
            const open = expandedId === env.id;
            const myVote = env.votes.includes(me.id);
            const isWin = winner?.id === env.id && env.votes.length > 0;
            return (
              <Card
                key={env.id}
                className={cn(
                  "overflow-hidden transition",
                  isWin ? "border-2 border-[#1BA672]" : myVote ? "border-2 border-[#FC8019]" : "border-[#E9E9EB]"
                )}
              >
                <div
                  className="p-3 cursor-pointer"
                  onClick={() => setExpandedId(open ? null : env.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Chip tone={isWin ? "green" : "orange"}>
                          {isWin && <Trophy className="w-2.5 h-2.5" />}
                          {env.theme}
                        </Chip>
                        <WhyChip title={`${env.theme} Optimization`} reasons={env.why} />
                      </div>
                      <div className="text-sm font-black text-[#1B1E24] mt-1">{env.restaurantName}</div>
                      <div className="text-[10.5px] text-[#686B78]">
                        {env.avgRating}★ · Serves {env.portions} · {env.vegCount}V/{env.nonVegCount}NV
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-[#1B1E24]">{formatINR(env.total)}</div>
                      {env.discount > 0 && (
                        <div className="text-[9.5px] font-bold text-[#158A5E]">-₹{env.discount} coupon</div>
                      )}
                      <div className="text-[10px] text-[#686B78] inline-flex items-center gap-0.5 mt-0.5">
                        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        {open ? "Hide" : "Open"}
                      </div>
                    </div>
                  </div>
                </div>

                {open && (
                  <div className="px-3 pb-3 pt-1 border-t border-[#E9E9EB] bg-[#F5F6F8] space-y-2">
                    <div className="space-y-1">
                      {env.items.map((x) => (
                        <div key={x.item.id} className="flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1.5 text-[#1B1E24] font-semibold">
                            <VegBadge veg={x.item.veg} egg={x.item.egg} />
                            {x.qty}× {x.item.name}
                          </span>
                          <span className="font-bold text-[#3D4152]">{formatINR(x.item.price * x.qty)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="text-[10px] text-[#686B78] flex justify-between pt-1 border-t border-[#E9E9EB]">
                      <span>Incl. delivery ₹{env.deliveryFee} + platform ₹{env.platformFee} + GST ₹{env.tax}</span>
                    </div>
                    <Button
                      variant={myVote ? "success" : "primary"}
                      size="sm"
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        voteEnvelope(env.id, me.id, true);
                        showToast({ title: `Voted for ${env.theme}!`, tone: "orange" });
                      }}
                    >
                      <Vote className="w-3.5 h-3.5" />
                      {myVote ? `Voted (${env.votes.length} votes)` : `Vote This Envelope (${env.votes.length})`}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}

          <Button variant="dark" size="lg" className="w-full" onClick={handleCheckoutAndSplit}>
            Pay &amp; Lock Winner ({winner?.theme}) → Split Bill
          </Button>
        </div>
      )}

      {winner && (
        <PaymentCheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          studentId={me.id}
          amountInr={winner.total}
          description={`${winner.theme} · ${winner.restaurantName}`}
          refType="envelope"
          refId={winner.id}
          onSuccess={() => finalizeWinnerOrderAndSplit()}
        />
      )}
    </div>
  );
}
