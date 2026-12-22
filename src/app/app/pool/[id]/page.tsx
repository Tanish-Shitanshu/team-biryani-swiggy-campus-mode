"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Users, Coins, Sparkles, CheckCircle2, ShieldCheck, BellRing } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeModeA, computeModeB, recommendPoolMode } from "@/lib/domain/economics";
import { computePoolWindowMinutes, selectPoolTargets, simulateBotJoins } from "@/lib/domain/pool";
import { callMcpTool } from "@/lib/mcp/client";
import { getDropZoneById } from "@/config/campus";
import { FEATURE_FLAGS } from "@/config/flags";
import { Button, Card, Chip, WhyChip, Avatar } from "@/components/ui/primitives";
import { Countdown } from "@/components/ui/Countdown";
import { FoodArtwork, FloatingFoodStickers, RadarBeacon } from "@/components/ui/FoodArtwork";
import { PaymentCheckoutModal } from "@/components/ui/PaymentCheckoutModal";
import { cn, formatINR, uid } from "@/lib/utils";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import type { ActiveOrder, DeliveryPool, MenuItem, PoolMode, Restaurant } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const menus = menusData as MenuItem[];

export default function PoolPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const poolId = params?.id ?? "new";

  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const clockIso = useAppStore((s) => s.clockIso);
  const tribes = useAppStore((s) => s.tribes);
  const pools = useAppStore((s) => s.pools);
  const simulatedBots = useAppStore((s) => s.simulatedBots);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const addPool = useAppStore((s) => s.addPool);
  const updatePool = useAppStore((s) => s.updatePool);
  const closePoolAndAwardCoins = useAppStore((s) => s.closePoolAndAwardCoins);
  const placeOrder = useAppStore((s) => s.placeOrder);
  const pushNotification = useAppStore((s) => s.pushNotification);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const initialRest = searchParams?.get("restaurant") ?? "melrose_biryani";
  const [selectedRestId, setSelectedRestId] = useState(initialRest);
  const [selectedMode, setSelectedMode] = useState<PoolMode>("shared_bag");
  const [creating, setCreating] = useState(false);
  const [joinCheckoutOpen, setJoinCheckoutOpen] = useState(false);

  const existingPool = pools.find((p) => p.id === poolId);
  const selectedRest = restaurants.find((r) => r.id === (existingPool?.restaurantId ?? selectedRestId)) ?? restaurants[0];
  const restMenu = menus.filter((m) => m.restaurantId === selectedRest.id);
  const dropZone = getDropZoneById(existingPool?.dropZone ?? me.dropZone);

  const candidateTargets = useMemo(
    () =>
      selectPoolTargets({
        students,
        anchor: me,
        restaurant: selectedRest,
        dropZone: me.dropZone,
        nowIso: clockIso,
        tribes,
      }),
    [students, me, selectedRest, clockIso, tribes]
  );

  // Create new Anchor Pool
  const handleStartPool = async () => {
    setCreating(true);
    try {
      const leadItem = restMenu[0];
      const windowMinutes = computePoolWindowMinutes(selectedRest.prepMin);
      const created = await callMcpTool<{ poolId: string }>({
        server: "campus-mcp",
        tool: "create_delivery_pool",
        args: { anchorId: me.id, restaurantId: selectedRest.id, subtotal: leadItem?.price ?? 229 },
        transport: mcpTransport,
      });

      const scored = await callMcpTool<{
        targets: Array<{ studentId: string; name: string; score: number; channel: "in-app-banner" | "push"; isFriend: boolean; reasons: string[] }>;
      }>({
        server: "campus-mcp",
        tool: "score_pool_candidates",
        args: { anchorId: me.id, restaurantId: selectedRest.id, nowIso: clockIso },
        transport: mcpTransport,
      });

      const nowMs = Date.now();
      const newPool: DeliveryPool = {
        id: created.data.poolId || uid("pool"),
        anchorId: me.id,
        restaurantId: selectedRest.id,
        restaurantName: selectedRest.name,
        dropZone: me.dropZone,
        opensAt: new Date(nowMs).toISOString(),
        closesAt: new Date(nowMs + windowMinutes * 60_000).toISOString(),
        windowMinutes,
        status: "open",
        participants: [
          {
            studentId: me.id,
            displayName: me.firstName,
            isFriend: true,
            isAnchor: true,
            isBot: false,
            mode: "shared_bag",
            restaurantId: selectedRest.id,
            itemIds: [leadItem?.id ?? "item_1"],
            itemNames: [leadItem?.name ?? "Chef Special"],
            subtotal: leadItem?.price ?? 229,
            deliveryFeePaid: selectedRest.deliveryFee,
            couponShare: 0,
            coinsEarned: 0,
            joinedAt: new Date(nowMs).toISOString(),
          },
        ],
      };

      addPool(newPool, true);
      const anchorOrder: ActiveOrder = {
        id: uid("ord_anchor"),
        studentId: me.id,
        restaurantId: selectedRest.id,
        restaurantName: selectedRest.name,
        items: [
          {
            itemId: leadItem?.id ?? "item_1",
            name: leadItem?.name ?? "Chef Special",
            qty: 1,
            price: leadItem?.price ?? 229,
          },
        ],
        subtotal: leadItem?.price ?? 229,
        deliveryFee: selectedRest.deliveryFee,
        platformFee: 6,
        tax: Math.round((leadItem?.price ?? 229) * 0.05),
        discount: 0,
        coinsUsed: 0,
        total: (leadItem?.price ?? 229) + selectedRest.deliveryFee + 6,
        status: "placed",
        etaMin: selectedRest.prepMin + 12,
        placedAt: clockIso,
      };
      placeOrder(anchorOrder, 0);

      // Dispatch relevance-targeted notifications (ZERO random spam!)
      for (const t of scored.data.targets.slice(0, 8)) {
        pushNotification(
          {
            studentId: t.studentId,
            kind: "pool_ping",
            channel: t.channel,
            title: t.isFriend
              ? `${me.firstName} just ordered from ${selectedRest.name}!`
              : `A student at ${dropZone.shortName} ordered from ${selectedRest.name}`,
            body: `Join within ${windowMinutes}m — Shared Bag cuts fee or Ride Along earns Swiggy Coins.`,
            whyChips: [...t.reasons, `Relevance score: ${t.score}`],
            ctaLabel: "Join Pool",
            ctaHref: `/app/pool/${newPool.id}`,
            poolId: newPool.id,
          },
          true
        );
      }

      showToast({
        title: `Pool live! Pinged ${scored.data.targets.length} high-affinity peers`,
        subtitle: `Zero delay window: ${windowMinutes}m (runs during prep)`,
        tone: "orange",
      });
      router.push(`/app/pool/${newPool.id}`);
    } finally {
      setCreating(false);
    }
  };

  // Join existing Pool via Payment Checkout Modal + Backend Sync
  const handleJoin = (mode: PoolMode) => {
    if (!existingPool || existingPool.status !== "open") return;
    if (existingPool.participants.some((p) => p.studentId === me.id)) return;
    setSelectedMode(mode);
    setJoinCheckoutOpen(true);
  };

  const finalizeJoin = async (mode: PoolMode) => {
    if (!existingPool || existingPool.status !== "open") return;
    const item = restMenu[Math.min(2, restMenu.length - 1)] ?? restMenu[0];
    const nextN = existingPool.participants.length + 1;
    const combinedSubtotal = existingPool.participants.reduce((s, p) => s + p.subtotal, 0) + (item?.price ?? 189);
    const anchor = students.find((s) => s.id === existingPool.anchorId);
    const isFriend = Boolean(anchor?.friends.includes(me.id) || me.friends.includes(existingPool.anchorId));

    await callMcpTool({
      server: "campus-mcp",
      tool: "join_delivery_pool",
      args: {
        poolId: existingPool.id,
        studentId: me.id,
        restaurantId: existingPool.restaurantId,
        userSubtotal: item?.price ?? 189,
        combinedSubtotal,
        nextN,
        isFriend,
      },
      transport: mcpTransport,
    });

    const modeA = computeModeA(nextN);
    const modeB = computeModeB(nextN);
    const newParticipant = {
      studentId: me.id,
      displayName: me.firstName,
      isFriend,
      isAnchor: false,
      isBot: false,
      mode,
      restaurantId: existingPool.restaurantId,
      itemIds: [item?.id ?? "item_j"],
      itemNames: [item?.name ?? "Biryani Bowl"],
      subtotal: item?.price ?? 189,
      deliveryFeePaid: mode === "shared_bag" ? modeA.perPersonFee : selectedRest.deliveryFee,
      couponShare: 0,
      coinsEarned: mode === "ride_along" ? modeB.joinerCoins : 0,
      joinedAt: new Date().toISOString(),
    };
    const updatedParticipants = [...existingPool.participants, newParticipant];
    updatePool({ ...existingPool, participants: updatedParticipants }, true);
    fetch(`/api/pools/${encodeURIComponent(existingPool.id)}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ participant: newParticipant }),
    }).catch(() => {});
    showToast({
      title: `Paid & joined via ${mode === "shared_bag" ? "Shared Bag" : "Ride Along"}!`,
      subtitle: mode === "shared_bag" ? `Fee dropped to ₹${modeA.perPersonFee}` : `Earn ~${modeB.joinerCoins} Swiggy Coins`,
      tone: "green",
    });
  };

  // Trigger simulated campus bot joins (deterministic seeded PRNG)
  const handleSimulateBots = () => {
    if (!existingPool || existingPool.status !== "open") return;
    const anchor = students.find((s) => s.id === existingPool.anchorId) ?? students[1];
    const targets = selectPoolTargets({
      students,
      anchor,
      restaurant: selectedRest,
      dropZone: existingPool.dropZone,
      nowIso: clockIso,
      tribes,
    });
    const slotsLeft = Math.max(0, 6 - existingPool.participants.length);
    const maxBots = Math.min(slotsLeft, FEATURE_FLAGS.goldenPathPoolTargetBots);
    const bots = simulateBotJoins({
      targets,
      poolId: existingPool.id,
      maxBots,
      excludeIds: existingPool.participants.map((p) => p.studentId),
    });

    if (bots.length === 0) {
      showToast({ title: "No eligible bots remaining", tone: "dark" });
      return;
    }

    const updated = [...existingPool.participants];
    bots.forEach((b, i) => {
      const item = restMenu[(i + 1) % restMenu.length] ?? restMenu[0];
      updated.push({
        studentId: b.student.id,
        displayName: b.isFriend ? b.student.firstName : "Campus Student",
        isFriend: b.isFriend,
        isAnchor: false,
        isBot: true,
        mode: i % 2 === 0 ? "shared_bag" : "ride_along",
        restaurantId: existingPool.restaurantId,
        itemIds: [item.id],
        itemNames: [item.name],
        subtotal: item.price,
        deliveryFeePaid: computeModeA(updated.length + 1).perPersonFee,
        couponShare: 0,
        coinsEarned: 0,
        whyJoined: b.reasons,
        joinedAt: new Date().toISOString(),
      });
    });

    updatePool({ ...existingPool, participants: updated }, true);
    showToast({
      title: `${bots.length} targeted peers joined!`,
      subtitle: `Pool is now N=${updated.length} — watch the fees drop!`,
      tone: "green",
    });
  };

  // Close & settle exact formula economics
  const handleClosePool = async () => {
    if (!existingPool || existingPool.status === "closed") return;
    const n = existingPool.participants.length;
    const modeA = computeModeA(n);
    const modeB = computeModeB(n);
    const combinedSubtotal = existingPool.participants.reduce((s, p) => s + p.subtotal, 0);

    await callMcpTool({
      server: "campus-mcp",
      tool: "close_delivery_pool",
      args: { poolId: existingPool.id, n },
      transport: mcpTransport,
    });

    const settledParticipants = existingPool.participants.map((p) => {
      const bestCoupon = selectedRest.coupons
        .filter((c) => combinedSubtotal >= c.minOrder)
        .sort((a, b) => b.discount - a.discount)[0];
      const couponShare =
        p.mode === "shared_bag" && bestCoupon
          ? Math.round(bestCoupon.discount * (p.subtotal / combinedSubtotal))
          : 0;
      const coinsEarned =
        n < 2
          ? 0
          : p.isAnchor
          ? modeB.anchorCoins
          : p.mode === "ride_along"
          ? modeB.joinerCoins
          : 0;
      return {
        ...p,
        deliveryFeePaid: p.mode === "shared_bag" ? modeA.perPersonFee : selectedRest.deliveryFee,
        couponShare,
        coinsEarned,
      };
    });

    updatePool({ ...existingPool, participants: settledParticipants }, true);
    closePoolAndAwardCoins(existingPool.id);
    showToast({
      title: `Pool Closed (N=${n}) — Coins Credited!`,
      subtitle: `Mode A: ₹${modeA.perPersonFee}/student · Mode B: ${modeB.anchorCoins}/${modeB.joinerCoins} Coins`,
      tone: "orange",
    });
  };

  // New Pool Builder Screen
  if (!existingPool || poolId === "new") {
    const campusRests = restaurants.filter((r) => r.area === "campus").slice(0, 10);
    return (
      <div className="px-3.5 py-3 space-y-3">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#1B1E24]">Start Campus Delivery Pool</h1>
            <div className="text-[10.5px] text-[#686B78]">Zero delay window runs while kitchen cooks</div>
          </div>
        </div>

        <div className="relative rounded-3xl bg-hero-swiggy shimmer-card p-3.5 text-white shadow-[0_10px_24px_rgba(252,128,25,0.3)]">
          <FloatingFoodStickers emojis={["🍛", "🛵", "🪙"]} />
          <div className="relative z-10 flex items-center gap-2.5">
            <RadarBeacon color="#FFFFFF" size="md" />
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-white/90">Live Delivery Pool · Zero Delay</div>
              <div className="text-sm font-black leading-tight">Pick Restaurant (Anchor Order)</div>
            </div>
          </div>
        </div>

        <Card className="p-3 space-y-2.5">
          <select
            value={selectedRestId}
            onChange={(e) => setSelectedRestId(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-[#FFDAB8] text-sm font-extrabold bg-[#FFF6EC] text-[#17181E]"
          >
            {campusRests.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.rating}★ · {r.prepMin}m prep)
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3 p-2.5 bg-gradient-to-r from-[#FFF1E3] to-[#FFE5C9] rounded-2xl border border-[#FFC994]">
            <FoodArtwork artworkKey={selectedRest.artworkKey} size="sm" animated />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-black text-[#17181E] truncate">{selectedRest.name}</div>
              <div className="text-[10.5px] text-[#D95F00] font-extrabold">
                Pool window: {computePoolWindowMinutes(selectedRest.prepMin)} mins · {dropZone.shortName}
              </div>
              {selectedRest.coupons[0] && (
                <div className="text-[10px] text-[#0E8F60] font-extrabold">
                  Unlocks {selectedRest.coupons[0].description} in Shared Bag!
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Live Relevance Targeting Preview */}
        <Card className="p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-black text-[#17181E] flex items-center gap-1.5">
              <BellRing className="w-3.5 h-3.5 text-[#FC8019]" />
              Relevance-Targeted Peers ({candidateTargets.length})
            </div>
            <WhyChip
              title="Zero-Spam Targeting Formula"
              reasons={[
                "Only pings peers in the same hostel gate cluster with score ≥ 0.45",
                "Hard cap: max 2 pings/day & 45-min cooldown after any order",
                "Names shown ONLY for mutual friends; anonymous otherwise",
              ]}
              formula="s = 0.35×affinity + 0.30×liveIntent + 0.15×tribe + 0.10×timeHabit + 0.10×social"
            />
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar">
            {candidateTargets.slice(0, 5).map((t) => (
              <div key={t.student.id} className="flex items-center justify-between p-2 rounded-xl bg-gradient-to-r from-[#FFF7F0] to-[#F4F5FF] border border-[#EFE1D3]">
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#17181E] truncate">
                    {t.isFriend ? t.student.firstName : "Campus Student"}{" "}
                    <span className="text-[10px] font-semibold text-[#686B78]">· {t.channel}</span>
                  </div>
                  <div className="text-[10px] text-[#686B78] truncate">{t.reasons.join(" · ")}</div>
                </div>
                <Chip tone="indigo">{t.score}</Chip>
              </div>
            ))}
          </div>
        </Card>

        <Button variant="primary" size="lg" className="w-full shimmer-card" onClick={handleStartPool} disabled={creating}>
          <Sparkles className="w-4 h-4" />
          {creating ? "Opening Pool…" : `Place Anchor Order & Open Pool`}
        </Button>

        {/* Mode A vs Mode B Instant Visual Comparison (fills viewport cleanly!) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#E6FAF1] to-[#D1FAE5] border border-[#86EFAC] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-[#0E8F60]">Mode A · Shared Bag</span>
              <span className="text-base">🛍️</span>
            </div>
            <div className="text-lg font-black text-[#064E3B]">₹{computeModeA(4).perPersonFee}<span className="text-[10px] font-bold text-[#047857]"> / fee</span></div>
            <div className="text-[10px] font-bold text-[#065F46]">Save ₹{computeModeA(4).cashSavedPerStudent} cash + coupon share at N=4</div>
          </div>
          <div className="p-3 rounded-2xl bg-gradient-to-br from-[#EEF0FF] to-[#E0E4FF] border border-[#C7CBFF] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-[#4338CA]">Mode B · Ride Along</span>
              <span className="text-base">🪙</span>
            </div>
            <div className="text-lg font-black text-[#1E1B4B]">{computeModeB(4).anchorCoins}/{computeModeB(4).joinerCoins}<span className="text-[10px] font-bold text-[#4338CA]"> Coins</span></div>
            <div className="text-[10px] font-bold text-[#3730A3]">Private bills · 65% real rider surplus back</div>
          </div>
        </div>
      </div>
    );
  }

  // Active or Closed Pool View
  const nCurrent = existingPool.participants.length;
  const nPreview = Math.max(2, nCurrent + 1);
  const anchor = students.find((s) => s.id === existingPool.anchorId);
  const isMember = existingPool.participants.some((p) => p.studentId === me.id);
  const isFriend = Boolean(anchor?.friends.includes(me.id) || me.friends.includes(existingPool.anchorId));
  const combinedSubtotal = existingPool.participants.reduce((s, p) => s + p.subtotal, 0) + (restMenu[0]?.price ?? 200);
  const rec = recommendPoolMode({
    n: isMember ? Math.max(2, nCurrent) : nPreview,
    sameRestaurant: true,
    isFriend,
    openToSharedBag: me.openToSharedBag,
    userSubtotal: restMenu[0]?.price ?? 200,
    combinedSubtotal,
    minOrder: selectedRest.minOrder,
    coupons: selectedRest.coupons,
  });

  const liveModeA = computeModeA(Math.max(2, nCurrent));
  const liveModeB = computeModeB(Math.max(2, nCurrent));

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-sm font-black text-[#1B1E24] leading-tight">{existingPool.restaurantName}</h1>
            <div className="text-[10px] text-[#686B78]">{dropZone.name} · {existingPool.status === "open" ? "Pool Live" : "Pool Closed"}</div>
          </div>
        </div>
        {existingPool.status === "open" ? (
          <Chip tone="green"><span className="w-1.5 h-1.5 rounded-full bg-[#1BA672] animate-pulse" /> <Countdown closesAt={existingPool.closesAt} /></Chip>
        ) : (
          <Chip tone="dark">Settled</Chip>
        )}
      </div>

      {/* Live Pool Status Hero */}
      <Card className="p-3.5 bg-[#1B1E24] text-white border-[#1B1E24] space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#FDBA74]">
              {nCurrent}/6 Joined · Zero Anchor Delay
            </div>
            <div className="text-lg font-black">
              Fee: ₹{liveModeA.perPersonFee}{" "}
              <span className="text-xs font-bold text-white/50 line-through">₹40</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] text-white/70">Ride Along Coins</div>
            <div className="text-sm font-black text-[#34D399]">
              {liveModeB.anchorCoins} / {liveModeB.joinerCoins}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1">
          {[1, 2, 3, 4, 5, 6].map((slot) => (
            <div
              key={slot}
              className={cn(
                "h-2 rounded-full transition-all",
                slot <= nCurrent ? "bg-[#FC8019]" : "bg-white/15"
              )}
            />
          ))}
        </div>
        <div className="flex items-center justify-between text-[10px] text-white/80">
          <span>Swiggy saves ₹{liveModeB.surplus} rider cost at N={Math.max(2, nCurrent)}</span>
          <WhyChip
            title="Surplus-Derived Pool Math"
            reasons={[
              `Mode A (Shared Bag): ${liveModeA.formulaLabel}`,
              `Mode B (Ride Along): ${liveModeB.formulaLabel}`,
              `Swiggy keeps 35% margin; 65% goes back to students (1.5× Anchor / 1.0× Joiner)`,
            ]}
            formula="S(N) = (N-1) × (₹42 - ₹12); studentPool = floor(0.65 × S(N))"
          />
        </div>
      </Card>

      {/* Mode A vs Mode B Side-by-Side Comparison (for Joiners!) */}
      {!isMember && existingPool.status === "open" && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#686B78]">Choose Your Join Mode</span>
            <Chip tone="green">Auto-Recommended</Chip>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Card
              onClick={() => setSelectedMode("shared_bag")}
              className={cn(
                "p-2.5 cursor-pointer transition",
                selectedMode === "shared_bag" ? "border-2 border-[#FC8019] bg-[#FFF5EC]/50" : "border-[#E9E9EB]"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-black text-[#1B1E24]">Shared Bag</span>
                {rec.recommended === "shared_bag" && <Chip tone="orange">Best</Chip>}
              </div>
              <div className="text-lg font-black text-[#1BA672]">-₹{rec.advantageA}</div>
              <div className="text-[9.5px] text-[#686B78] leading-snug">
                ₹{rec.modeA.cashSavedPerStudent} fee split + ₹{rec.couponShareA} coupon share. 1 combined order.
              </div>
            </Card>
            <Card
              onClick={() => setSelectedMode("ride_along")}
              className={cn(
                "p-2.5 cursor-pointer transition",
                selectedMode === "ride_along" ? "border-2 border-[#4F46E5] bg-[#EEF2FF]/60" : "border-[#E9E9EB]"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-black text-[#1B1E24]">Ride Along</span>
                {rec.recommended === "ride_along" && <Chip tone="indigo">Best</Chip>}
              </div>
              <div className="text-lg font-black text-[#4F46E5]">{rec.advantageB} Coins</div>
              <div className="text-[9.5px] text-[#686B78] leading-snug">
                Private separate bill &amp; invoice. Same rider trip!
              </div>
            </Card>
          </div>
          <div className="p-2 rounded-xl bg-[#E9F9F1] text-[10.5px] text-[#158A5E] font-bold">
            {rec.reason}
          </div>
          <Button variant="primary" size="lg" className="w-full" onClick={() => handleJoin(selectedMode)}>
            Join as {me.firstName} ({selectedMode === "shared_bag" ? "Shared Bag" : "Ride Along"})
          </Button>
        </div>
      )}

      {/* Participants List */}
      <Card className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-[#1B1E24] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#FC8019]" /> Participants ({nCurrent})
          </div>
          <span className="text-[10px] text-[#158A5E] font-bold flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Friends-only names
          </span>
        </div>
        {existingPool.participants.map((p, idx) => (
          <div key={p.studentId + idx} className="flex items-center justify-between p-2 rounded-xl bg-[#F5F6F8]">
            <div className="flex items-center gap-2 min-w-0">
              <Avatar initials={p.displayName.slice(0, 2).toUpperCase()} color={p.isAnchor ? "#FC8019" : p.isBot ? "#64748B" : "#4F46E5"} size="sm" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#1B1E24] truncate">
                  {p.displayName} {p.isAnchor && <Chip tone="orange">Anchor</Chip>}
                </div>
                <div className="text-[10px] text-[#686B78] truncate">
                  {p.mode === "shared_bag" ? "Shared Bag" : "Ride Along"} · {p.itemNames[0]}
                </div>
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs font-black text-[#1B1E24]">{formatINR(p.deliveryFeePaid)} fee</div>
              {p.coinsEarned > 0 && (
                <div className="text-[10px] font-bold text-[#158A5E] flex items-center justify-end gap-0.5">
                  <Coins className="w-2.5 h-2.5" /> +{p.coinsEarned}
                </div>
              )}
              {p.couponShare > 0 && (
                <div className="text-[9.5px] font-bold text-[#4F46E5]">-₹{p.couponShare} coupon</div>
              )}
            </div>
          </div>
        ))}
      </Card>

      {/* Demo Actions */}
      {existingPool.status === "open" && (
        <div className="grid grid-cols-2 gap-2">
          {simulatedBots && (
            <Button variant="secondary" size="md" onClick={handleSimulateBots}>
              Simulate Bots Join
            </Button>
          )}
          <Button variant="dark" size="md" onClick={handleClosePool}>
            Close &amp; Credit Coins
          </Button>
        </div>
      )}

      {/* Closed Economics Breakdown */}
      {existingPool.status === "closed" && (
        <Card className="p-3 bg-[#E9F9F1] border-[#B7EBCE] space-y-1.5">
          <div className="text-xs font-black text-[#158A5E] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> Pool Settled &amp; Coins Credited
          </div>
          <div className="text-[11px] text-[#3D4152]">
            Total real rider cost saved: <strong>₹{liveModeB.surplus}</strong> (Swiggy vs solo counterfactual:{" "}
            <strong>+{formatINR(liveModeB.swiggyDeliveryNet - liveModeB.soloCounterfactual)}</strong> net delivery gain at 70% Coin redemption).
          </div>
          <Link href="/app/wallet" className="inline-block text-xs font-extrabold text-[#158A5E] underline">
            View Formula Ledger in Wallet →
          </Link>
        </Card>
      )}

      <PaymentCheckoutModal
        open={joinCheckoutOpen}
        onClose={() => setJoinCheckoutOpen(false)}
        studentId={me.id}
        amountInr={
          (restMenu[Math.min(2, restMenu.length - 1)]?.price ?? 189) +
          (selectedMode === "shared_bag" ? computeModeA(nPreview).perPersonFee : selectedRest.deliveryFee)
        }
        description={`Join ${existingPool.restaurantName} (${selectedMode === "shared_bag" ? "Shared Bag" : "Ride Along"})`}
        refType="pool"
        refId={existingPool.id}
        onSuccess={() => finalizeJoin(selectedMode)}
      />
    </div>
  );
}
