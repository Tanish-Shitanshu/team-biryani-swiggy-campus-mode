"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Users, ShieldCheck, Calendar, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { deriveVibePersonaLabel, findTopVibeMatches, formVibeGroups } from "@/lib/domain/vibe";
import { computeSplitLedger } from "@/lib/domain/split";
import { estimatePerHeadCost } from "@/lib/domain/pricing";
import { callMcpTool } from "@/lib/mcp/client";
import { Button, Card, Chip, WhyChip, Avatar, Tabs } from "@/components/ui/primitives";
import { FloatingFoodStickers } from "@/components/ui/FoodArtwork";
import { cn, uid } from "@/lib/utils";
import restaurantsData from "@/data/seed/restaurants.json";
import menusData from "@/data/seed/menus.json";
import type { MenuItem, Restaurant, Student } from "@/lib/domain/types";

const restaurants = restaurantsData as Restaurant[];
const ALL_INTERESTS = ["F1", "cricket", "anime", "gaming", "coding", "music", "gym", "startups", "books", "cinema"];
const FOOD_VIBES: Array<{ id: Student["vibeDNA"]["foodVibe"]; label: string }> = [
  { id: "high_protein", label: "High Protein" },
  { id: "cafe_hopper", label: "Café Hopper" },
  { id: "late_night_snacker", label: "Late-Night Snacker" },
  { id: "street_food", label: "Street Food" },
  { id: "budget_feaster", label: "Budget Feaster" },
];
const AVAIL_SLOTS = [
  { id: "weekday_evenings", label: "Weekday Eve" },
  { id: "weekend_lunch", label: "Wknd Lunch" },
  { id: "weekend_evening", label: "Wknd Eve" },
  { id: "late_night", label: "Late Night" },
  { id: "afternoon_gap", label: "2–5 PM Gap" },
];

export default function VibePage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const vibeGroups = useAppStore((s) => s.vibeGroups);
  const updateVibeDNA = useAppStore((s) => s.updateVibeDNA);
  const setVibeGroups = useAppStore((s) => s.setVibeGroups);
  const bookVibeGroupOuting = useAppStore((s) => s.bookVibeGroupOuting);
  const addSplitLedger = useAppStore((s) => s.addSplitLedger);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const [subTab, setSubTab] = useState<"matches" | "quiz">("matches");
  const [liveSynced, setLiveSynced] = useState(false);

  // Hydrate live Vibe Groups & persona from persistent backend DB
  React.useEffect(() => {
    fetch(`/api/vibe?studentId=${encodeURIComponent(me.id)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.groups && Array.isArray(data.groups)) {
          setVibeGroups(data.groups);
          setLiveSynced(true);
        }
      })
      .catch(() => {});
  }, [me.id, setVibeGroups]);

  const personaLabel = deriveVibePersonaLabel(me.vibeDNA);
  const topMatches = useMemo(() => findTopVibeMatches(me, students, 6), [me, students]);
  const computedGroups = useMemo(
    () => (vibeGroups.length > 0 ? vibeGroups : formVibeGroups(students, restaurants, me)),
    [vibeGroups, students, me]
  );

  const toggleInterest = (interest: string) => {
    const has = me.vibeDNA.interests.includes(interest);
    const next = has
      ? me.vibeDNA.interests.filter((x) => x !== interest)
      : [...me.vibeDNA.interests, interest].slice(0, 5);
    updateVibeDNA(me.id, { ...me.vibeDNA, interests: next.length ? next : [interest] });
  };

  const toggleAvail = (slot: string) => {
    const has = me.vibeDNA.availability.includes(slot);
    const next = has
      ? me.vibeDNA.availability.filter((x) => x !== slot)
      : [...me.vibeDNA.availability, slot];
    updateVibeDNA(me.id, { ...me.vibeDNA, availability: next.length ? next : [slot] });
  };

  const handleComputeMatches = async () => {
    const label = deriveVibePersonaLabel(me.vibeDNA);
    const updatedDna = { ...me.vibeDNA, personaLabel: label };
    updateVibeDNA(me.id, updatedDna);
    try {
      const r = await fetch("/api/vibe/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: me.id, vibeDNA: updatedDna }),
      });
      if (r.ok) {
        const data = await r.json();
        setVibeGroups(data.groups ?? []);
        setLiveSynced(true);
        showToast({
          title: `Persona saved: ${data.personaLabel}`,
          subtitle: `Synced ${data.groups?.length ?? 0} live squads to DB!`,
          tone: "indigo",
        });
        setSubTab("matches");
        return;
      }
    } catch {
      // Fallback to local MCP compute if offline
    }
    await callMcpTool({
      server: "campus-mcp",
      tool: "match_vibe_groups",
      args: { studentId: me.id },
      transport: mcpTransport,
    });
    const groups = formVibeGroups(students, restaurants, me);
    setVibeGroups(groups);
    showToast({ title: `Persona: ${label}`, subtitle: `Formed ${groups.length} compatible Vibe Groups!`, tone: "indigo" });
    setSubTab("matches");
  };

  const handleToggleJoinGroup = async (groupId: string) => {
    try {
      const r = await fetch(`/api/vibe/groups/${encodeURIComponent(groupId)}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: me.id }),
      });
      if (r.ok) {
        const data = await r.json();
        const nextGroups = computedGroups.map((g) => (g.id === groupId ? data.group : g));
        setVibeGroups(nextGroups);
        showToast({
          title: data.joined ? `Joined ${data.group.name}!` : `Left ${data.group.name}`,
          subtitle: "Saved live to backend DB",
          tone: data.joined ? "green" : "dark",
        });
      }
    } catch {
      showToast({ title: "Could not sync join", tone: "dark" });
    }
  };

  const handleBookGroupOuting = async (groupId: string) => {
    const group = computedGroups.find((g) => g.id === groupId);
    if (!group) return;
    try {
      const r = await fetch(`/api/vibe/groups/${encodeURIComponent(groupId)}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId: me.id }),
      });
      if (r.ok) {
        const data = await r.json();
        bookVibeGroupOuting(groupId);
        addSplitLedger(data.splitLedger);
        showToast({ title: `Booked ${group.name} live!`, subtitle: "Persisted to Outings & Split Ledger", tone: "green" });
        router.push(`/app/split/${data.splitLedger.id}`);
        return;
      }
    } catch {
      // fallback below
    }
    await callMcpTool({
      server: "swiggy-sim",
      tool: "book_table",
      args: {
        restaurantId: group.suggestedRestaurantId ?? "campus_brew_cafe",
        slot: group.suggestedSlot ?? "17:00",
        guests: group.memberIds.length,
      },
      transport: mcpTransport,
    });
    bookVibeGroupOuting(groupId);
    const splitId = uid("split_vibe");
    const members = group.memberIds.map((id) => {
      const s = students.find((x) => x.id === id) ?? me;
      return { studentId: s.id, name: s.firstName, upiVpa: s.upiVpa };
    });
    // Offline fallback mirrors the server: per-head cost derived from the
    // suggested restaurant's real menu prices (no flat ₹325 magic number).
    const perHeadCost = estimatePerHeadCost(menusData as MenuItem[], group.suggestedRestaurantId);
    addSplitLedger(
      computeSplitLedger({
        id: splitId,
        title: `Vibe Outing · ${group.suggestedRestaurantName ?? "Café"}`,
        total: group.memberIds.length * perHeadCost,
        mode: "equal",
        payerId: me.id,
        members,
      })
    );
    showToast({ title: `Dineout booked for ${group.name}!`, subtitle: "Opening Split Ledger…", tone: "green" });
    router.push(`/app/split/${splitId}`);
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div>
        <h1 className="text-lg font-black text-[#1B1E24]">Vibe Squads (Improved VibeTable)</h1>
        <div className="text-[10.5px] text-[#158A5E] font-bold flex items-center gap-1">
          <ShieldCheck className="w-3 h-3" /> Verified college IDs · Public venues only {liveSynced ? "· LIVE DB SYNCED" : ""}
        </div>
      </div>

      <Tabs
        active="vibe"
        onChange={(id) => {
          if (id === "wall") router.push("/app/community");
          if (id === "clubs") router.push("/app/clubs");
        }}
        items={[
          { id: "wall", label: "Wall" },
          { id: "vibe", label: "Vibe Match" },
          { id: "clubs", label: "ClubSync" },
        ]}
      />

      {/* Animated Persona Hero Card */}
      <div className="relative rounded-3xl p-4 bg-hero-indigo shimmer-card text-white shadow-[0_12px_28px_rgba(80,70,229,0.3)]">
        <FloatingFoodStickers emojis={["🧋", "🧇", "✨"]} />
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-[#FDE68A] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {me.firstName}&apos;s Vibe Persona
            </div>
            <div className="text-base font-black mt-0.5 leading-snug">{personaLabel}</div>
            <div className="text-[10.5px] text-white/85 mt-1 font-semibold">
              {me.vibeDNA.interests.join(" · ")}
            </div>
          </div>
          <Button variant="secondary" size="sm" className="shrink-0" onClick={() => setSubTab(subTab === "quiz" ? "matches" : "quiz")}>
            {subTab === "quiz" ? "View Matches" : "Edit Quiz"}
          </Button>
        </div>
      </div>

      {subTab === "quiz" && (
        <Card className="p-3.5 space-y-3">
          <div>
            <div className="text-xs font-extrabold text-[#1B1E24] mb-1.5">1. Pick Your Interests (up to 5)</div>
            <div className="flex flex-wrap gap-1.5">
              {ALL_INTERESTS.map((int) => {
                const active = me.vibeDNA.interests.includes(int);
                return (
                  <button
                    key={int}
                    onClick={() => toggleInterest(int)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition",
                      active ? "bg-[#FC8019] text-white border-[#FC8019]" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                    )}
                  >
                    {int}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[#1B1E24] mb-1.5">2. Your Food Vibe</div>
            <div className="flex flex-wrap gap-1.5">
              {FOOD_VIBES.map((fv) => {
                const active = me.vibeDNA.foodVibe === fv.id;
                return (
                  <button
                    key={fv.id}
                    onClick={() => updateVibeDNA(me.id, { ...me.vibeDNA, foodVibe: fv.id })}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer",
                      active ? "bg-[#4F46E5] text-white border-[#4F46E5]" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                    )}
                  >
                    {fv.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[#1B1E24] mb-1.5">3. When Are You Free?</div>
            <div className="flex flex-wrap gap-1.5">
              {AVAIL_SLOTS.map((sl) => {
                const active = me.vibeDNA.availability.includes(sl.id);
                return (
                  <button
                    key={sl.id}
                    onClick={() => toggleAvail(sl.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer",
                      active ? "bg-[#1BA672] text-white border-[#1BA672]" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                    )}
                  >
                    {sl.label}
                  </button>
                );
              })}
            </div>
          </div>

          {me.gender === "F" && (
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#FDF2F8] border border-[#FBCFE8] text-xs font-bold text-[#9D174D]">
              <span>Women-only dinner groups</span>
              <input
                type="checkbox"
                checked={me.vibeDNA.womenOnly}
                onChange={(e) => updateVibeDNA(me.id, { ...me.vibeDNA, womenOnly: e.target.checked })}
                className="w-4 h-4 accent-[#DB2777]"
              />
            </label>
          )}

          <Button variant="primary" size="lg" className="w-full" onClick={handleComputeMatches}>
            <Sparkles className="w-4 h-4" /> Compute Persona &amp; Match Squads
          </Button>
        </Card>
      )}

      {subTab === "matches" && (
        <div className="space-y-3">
          {/* Top Like-Minded Matches */}
          <Card className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold text-[#1B1E24]">Like-Minded Peers</div>
              <WhyChip
                title="Vibe Compatibility Formula"
                reasons={[
                  "Links verified campus students with overlapping interests, food vibe, budget & schedule",
                  "Strictly enforces women-only preference if enabled",
                ]}
                formula="sim = 0.45×J(interests) + 0.20×foodVibe + 0.15×budget + 0.20×J(avail)"
              />
            </div>
            <div className="space-y-1.5">
              {topMatches.slice(0, 4).map((m) => (
                <div key={m.student.id} className="flex items-center justify-between p-2 rounded-xl bg-[#F5F6F8]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Avatar initials={m.student.initials} color={m.student.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1B1E24] truncate">
                        {m.student.firstName} · {m.student.dept}
                      </div>
                      <div className="text-[10px] text-[#686B78] truncate">
                        {m.why.slice(0, 2).join(" · ")}
                      </div>
                    </div>
                  </div>
                  <Chip tone="indigo">{Math.round(m.score * 100)}%</Chip>
                </div>
              ))}
            </div>
          </Card>

          {/* Suggested Vibe Groups & 1-Tap Dineout Outing */}
          <div className="space-y-2.5">
            <div className="text-xs font-black uppercase tracking-wider text-[#686B78]">
              Suggested Dinner / Eatery Groups (4–6)
            </div>
            {computedGroups.slice(0, 3).map((g) => (
              <Card key={g.id} className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Chip tone="orange"><Users className="w-2.5 h-2.5" /> {g.memberIds.length} students</Chip>
                      <Chip tone="indigo">{Math.round(g.avgSimilarity * 100)}% vibe match</Chip>
                      {g.womenOnly && <Chip tone="danger">Women Only</Chip>}
                    </div>
                    <div className="text-sm font-black text-[#1B1E24] mt-1">{g.name}</div>
                    <div className="text-[10.5px] text-[#686B78]">
                      Shared: {g.sharedInterests.join(", ")} · {g.personaTheme}
                    </div>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#E9F9F1] border border-[#B7EBCE] flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#158A5E] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> {g.suggestedRestaurantName} · {g.suggestedSlot}
                  </span>
                </div>
                {g.booked ? (
                  <div className="text-xs font-extrabold text-[#158A5E] flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Dineout Table Booked &amp; Split Created!
                  </div>
                ) : (
                  <div className="grid grid-cols-[auto_1fr] gap-2">
                    <Button
                      variant={g.memberIds.includes(me.id) ? "outline" : "secondary"}
                      size="sm"
                      onClick={() => handleToggleJoinGroup(g.id)}
                    >
                      {g.memberIds.includes(me.id) ? "Leave" : "Join"}
                    </Button>
                    <Button variant="primary" size="sm" className="w-full" onClick={() => handleBookGroupOuting(g.id)}>
                      Book Dineout &amp; Split
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
