"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, UtensilsCrossed, LogIn } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { getHostelById } from "@/config/campus";
import { Button, Card, Chip, Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { Diet, SpiceLevel } from "@/lib/domain/types";

export default function OnboardingPage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const updateTasteDNA = useAppStore((s) => s.updateTasteDNA);
  const showToast = useAppStore((s) => s.showToast);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const hostel = getHostelById(me.hostelId);

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
          <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
        </Link>
        <div>
          <h1 className="text-base font-black text-[#1B1E24]">Taste DNA &amp; Profile</h1>
          <div className="text-[10.5px] text-[#686B78]">Zero religion/ethnicity fields — neutral diet tags only</div>
        </div>
      </div>

      <Card className="p-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar initials={me.initials} color={me.avatarColor} size="lg" />
          <div className="min-w-0">
            <div className="text-sm font-black text-[#1B1E24] truncate">{me.name}</div>
            <div className="text-xs text-[#686B78] truncate">{me.dept} · Year {me.year} · {hostel.shortName}</div>
            <Chip tone="green" className="mt-1"><ShieldCheck className="w-2.5 h-2.5" /> Student Rewards Verified</Chip>
          </div>
        </div>
        <Link
          href="/app/login"
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--v-accent-soft)] border border-[var(--v-accent-border)] text-[var(--v-accent)] text-[10.5px] font-black shrink-0"
        >
          <LogIn className="w-3.5 h-3.5" /> New User
        </Link>
      </Card>

      <Card className="p-3.5 space-y-3">
        <div>
          <div className="text-xs font-extrabold text-[#1B1E24] mb-1.5">Diet Preference</div>
          <div className="flex gap-1.5 flex-wrap">
            {(["veg", "egg", "non-veg", "jain"] as Diet[]).map((d) => (
              <button
                key={d}
                onClick={() => updateTasteDNA(me.id, { ...me.tasteDNA, diet: d })}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-bold border uppercase cursor-pointer",
                  me.tasteDNA.diet === d ? "bg-[#1BA672] text-white border-[#1BA672]" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#1B1E24] mb-1.5">Spice Level</div>
          <div className="flex gap-1.5">
            {(["mild", "medium", "spicy"] as SpiceLevel[]).map((sp) => (
              <button
                key={sp}
                onClick={() => updateTasteDNA(me.id, { ...me.tasteDNA, spice: sp })}
                className={cn(
                  "flex-1 py-1.5 rounded-xl text-xs font-bold border capitalize cursor-pointer",
                  me.tasteDNA.spice === sp ? "bg-[#FC8019] text-white border-[#FC8019]" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                )}
              >
                {sp}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#E9F9F1] border border-[#B7EBCE] text-xs font-bold text-[#158A5E]">
          <span>High-Protein Focus (Gym / Fitness)</span>
          <input
            type="checkbox"
            checked={me.tasteDNA.proteinFocus}
            onChange={(e) => updateTasteDNA(me.id, { ...me.tasteDNA, proteinFocus: e.target.checked })}
            className="w-4 h-4 accent-[#1BA672]"
          />
        </label>

        <Button variant="primary" size="md" className="w-full" onClick={() => showToast({ title: "Taste DNA Saved!", tone: "green" })}>
          Save Preferences
        </Button>
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <Link href="/app/mess" className="block">
          <Card className="p-3">
            <UtensilsCrossed className="w-4 h-4 text-[#FC8019] mb-1" />
            <div className="text-xs font-extrabold">Mess Swipe Quiz</div>
            <div className="text-[10px] text-[#686B78]">Top 15 menu dishes</div>
          </Card>
        </Link>
        <Link href="/app/vibe" className="block">
          <Card className="p-3">
            <Sparkles className="w-4 h-4 text-[#4F46E5] mb-1" />
            <div className="text-xs font-extrabold">Vibe DNA Quiz</div>
            <div className="text-[10px] text-[#686B78]">Match dinner squads</div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
