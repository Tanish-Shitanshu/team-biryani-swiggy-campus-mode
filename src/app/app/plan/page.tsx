"use client";

import React from "react";
import Link from "next/link";
import { PartyPopper, Bus, Users, UtensilsCrossed, ArrowRight, Trophy } from "lucide-react";
import { Card, Chip } from "@/components/ui/primitives";
import { useAppStore } from "@/store/useAppStore";

export default function PlanHubPage() {
  const envelopes = useAppStore((s) => s.envelopes);
  const cityRuns = useAppStore((s) => s.cityRuns);
  const outingPlans = useAppStore((s) => s.outingPlans);

  const topRun = cityRuns[0];

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div>
        <h1 className="text-lg font-black text-[#1B1E24]">Plan Together</h1>
        <div className="text-xs text-[#686B78]">Zero-debate group parties, shuttle outings &amp; Splitwise UPI</div>
      </div>

      <Link href="/app/envelopes" className="block">
        <Card className="p-4 border-l-4 border-l-[#FC8019] hover:border-[#FC8019] transition">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Chip tone="orange">Prompt → 4 Envelopes</Chip>
              <h2 className="text-sm font-black text-[#1B1E24] mt-1.5 flex items-center gap-1.5">
                <PartyPopper className="w-4 h-4 text-[#FC8019]" /> Group Party Envelopes
              </h2>
              <p className="text-xs text-[#686B78] mt-1">
                One Hinglish prompt builds 4 budget-capped meal packs. Vote in 20s &amp; auto-split via UPI!
              </p>
              {envelopes.length > 0 && (
                <div className="text-[10.5px] font-bold text-[#158A5E] mt-1.5">
                  {envelopes.length} active envelopes ready →
                </div>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-[#686B78] shrink-0 mt-1" />
          </div>
        </Card>
      </Link>

      <Link href="/app/outing" className="block">
        <Card className="p-4 border-l-4 border-l-[#4F46E5] hover:border-[#4F46E5] transition">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Chip tone="indigo">Outskirts Shuttle AI</Chip>
              <h2 className="text-sm font-black text-[#1B1E24] mt-1.5 flex items-center gap-1.5">
                <Bus className="w-4 h-4 text-[#4F46E5]" /> Shuttle-Synced Outing Planner
              </h2>
              <p className="text-xs text-[#686B78] mt-1">
                Hidden private budgets → Dineout + Scenes / Movie slot + &ldquo;Leave Now&rdquo; shuttle alerts.
              </p>
              {outingPlans.length > 0 && (
                <div className="text-[10.5px] font-bold text-[#4F46E5] mt-1.5">
                  {outingPlans.length} timelines planned →
                </div>
              )}
            </div>
            <ArrowRight className="w-4 h-4 text-[#686B78] shrink-0 mt-1" />
          </div>
        </Card>
      </Link>

      {topRun && (
        <Link href="/app/outing" className="block">
          <Card className="p-3.5 bg-[#E9F9F1] border-[#B7EBCE]">
            <div className="flex items-center justify-between mb-1">
              <Chip tone="green"><Trophy className="w-2.5 h-2.5" /> City Run of the Week</Chip>
              <span className="text-[11px] font-black text-[#158A5E]">
                {topRun.committedIds.length}/{topRun.targetCount}
              </span>
            </div>
            <div className="text-xs font-extrabold text-[#1B1E24]">{topRun.restaurantName}</div>
            <div className="text-[10.5px] text-[#3D4152]">{topRun.dealText}</div>
            <div className="w-full h-1.5 bg-white rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-[#1BA672]"
                style={{ width: `${Math.min(100, (topRun.committedIds.length / topRun.targetCount) * 100)}%` }}
              />
            </div>
          </Card>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <Link href="/app/pool/new" className="block">
          <Card className="p-3 h-full">
            <Users className="w-4 h-4 text-[#FC8019] mb-1.5" />
            <div className="text-xs font-extrabold text-[#1B1E24]">Delivery Pool</div>
            <div className="text-[10px] text-[#686B78]">Shared Bag or Ride Along</div>
          </Card>
        </Link>
        <Link href="/app/mess" className="block">
          <Card className="p-3 h-full">
            <UtensilsCrossed className="w-4 h-4 text-[#1BA672] mb-1.5" />
            <div className="text-xs font-extrabold text-[#1B1E24]">Mess Escape</div>
            <div className="text-[10px] text-[#686B78]">Tribe-powered dinner alerts</div>
          </Card>
        </Link>
      </div>
    </div>
  );
}
