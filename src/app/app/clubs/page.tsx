"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { Award, QrCode, Printer, Sparkles, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { matchClubSponsors } from "@/lib/domain/clubs";
import { callMcpTool } from "@/lib/mcp/client";
import { Button, Card, Chip, WhyChip, Tabs } from "@/components/ui/primitives";
import { formatINR } from "@/lib/utils";

export default function ClubSyncPage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const clubs = useAppStore((s) => s.clubs);
  const mcpTransport = useAppStore((s) => s.mcpTransport);
  const checkInClubEvent = useAppStore((s) => s.checkInClubEvent);
  const showToast = useAppStore((s) => s.showToast);

  const [selectedClubId, setSelectedClubId] = useState(clubs[0]?.id ?? "club_coding");
  const [qrUrl, setQrUrl] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);

  const club = clubs.find((c) => c.id === selectedClubId) ?? clubs[0];
  const sponsors = matchClubSponsors(club);

  useEffect(() => {
    if (!club?.upcomingEvent) return;
    callMcpTool({ server: "campus-mcp", tool: "match_club_sponsors", args: { clubId: club.id }, transport: mcpTransport }).catch(() => {});
    QRCode.toDataURL(`swiggy-clubsync://checkin/${club.id}/${club.upcomingEvent.id}`, { width: 180, margin: 1 })
      .then(setQrUrl)
      .catch(() => {});
  }, [club, mcpTransport]);

  const checkedIn = club?.upcomingEvent?.checkedInIds.includes(personaId) ?? false;
  const topSponsor = sponsors[0];

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div>
        <h1 className="text-lg font-black text-[#1B1E24]">ClubSync · Auto-Sponsored Meals</h1>
        <div className="text-[10.5px] text-[#686B78]">Tech &amp; non-tech clubs unlock sponsored event food via QR check-ins</div>
      </div>

      <Tabs
        active="clubs"
        onChange={(id) => {
          if (id === "wall") router.push("/app/community");
          if (id === "vibe") router.push("/app/vibe");
        }}
        items={[
          { id: "wall", label: "Wall" },
          { id: "vibe", label: "Vibe Match" },
          { id: "clubs", label: "ClubSync" },
        ]}
      />

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {clubs.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setSelectedClubId(c.id);
              setShowInvoice(false);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border cursor-pointer ${
              c.id === club.id ? "bg-[#1B1E24] text-white border-[#1B1E24]" : "bg-white text-[#3D4152] border-[#E9E9EB]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <Card className="p-3.5 space-y-2 border-l-4" style={{ borderLeftColor: club.accentColor }}>
        <div className="flex items-center justify-between">
          <Chip tone={club.category === "tech" ? "indigo" : "orange"}>{club.category}</Chip>
          <span className="text-[11px] font-bold text-[#686B78]">{club.membersCount} members</span>
        </div>
        <div className="text-base font-black text-[#1B1E24]">{club.name}</div>
        <div className="text-xs text-[#686B78]">{club.tagline}</div>
      </Card>

      {club.upcomingEvent ? (
        <>
          <Card className="p-3.5 space-y-2.5 bg-[#FFF5EC] border-[#FFD8B5]">
            <div className="flex items-center justify-between">
              <div className="text-xs font-black text-[#E46F0E] uppercase tracking-wider flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> Upcoming Event
              </div>
              <span className="text-[11px] font-bold text-[#1B1E24]">{club.upcomingEvent.date}</span>
            </div>
            <div className="text-sm font-black text-[#1B1E24]">{club.upcomingEvent.title}</div>
            <div className="text-xs text-[#3D4152]">
              {club.upcomingEvent.headcount} attendees · Budget {formatINR(club.upcomingEvent.budget)} · Pref: {club.upcomingEvent.cuisinePref}
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-bold text-[#158A5E]">
                {club.upcomingEvent.checkedInIds.length} verified QR check-ins
              </span>
              <Button
                variant={checkedIn ? "success" : "primary"}
                size="sm"
                onClick={() => {
                  checkInClubEvent(club.id, personaId);
                  showToast({ title: "Verified Student Rewards QR check-in!", tone: "green" });
                }}
              >
                {checkedIn ? <><CheckCircle2 className="w-3.5 h-3.5" /> Checked In</> : <><QrCode className="w-3.5 h-3.5" /> Scan Check-In</>}
              </Button>
            </div>
          </Card>

          {/* Sponsor Matches */}
          <Card className="p-3 space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold text-[#1B1E24] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#FC8019]" /> Matched Sponsors
              </div>
              <WhyChip
                title="ClubSync Sponsor Match"
                reasons={["Matches restaurant/brand budgets to event headcount, cuisine & verified QR ROI"]}
                formula="score = 0.35×budgetFit + 0.30×cuisineFit + 0.20×distance + 0.15×pastROI"
              />
            </div>
            {sponsors.map((sp) => (
              <div key={sp.sponsorId} className="p-2.5 rounded-xl bg-[#F5F6F8] flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#1B1E24]">
                    {sp.name} <Chip tone="neutral">{sp.type}</Chip>
                  </div>
                  <div className="text-[10px] text-[#686B78]">{sp.why[1]} · {sp.why[2]}</div>
                </div>
                <Chip tone="green">{sp.matchScore}%</Chip>
              </div>
            ))}
          </Card>

          {/* QR & GST Invoice */}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowInvoice(!showInvoice)}>
              <Printer className="w-3.5 h-3.5" /> {showInvoice ? "Hide Invoice" : "GST Invoice"}
            </Button>
            {qrUrl && (
              <Card className="p-2 flex items-center justify-center">
                <img src={qrUrl} alt="Event QR" className="w-16 h-16" />
              </Card>
            )}
          </div>

          {showInvoice && topSponsor && (
            <Card className="p-3.5 bg-white border-2 border-[#1B1E24] text-xs space-y-1.5">
              <div className="font-black text-sm">TAX INVOICE (PROTOTYPE)</div>
              <div className="text-[10px] text-[#686B78]">Club: {club.name} · Event: {club.upcomingEvent.title}</div>
              <div className="flex justify-between pt-1 border-t border-[#E9E9EB]">
                <span>Gross Food ({club.upcomingEvent.headcount} boxes)</span>
                <span className="font-bold">{formatINR(club.upcomingEvent.budget)}</span>
              </div>
              <div className="flex justify-between text-[#158A5E]">
                <span>{topSponsor.name} Sponsorship ({topSponsor.subsidyPct}%)</span>
                <span className="font-bold">-{formatINR(topSponsor.maxCapInr)}</span>
              </div>
              <div className="flex justify-between font-black text-sm pt-1 border-t border-[#E9E9EB]">
                <span>Net Payable (incl. 5% GST)</span>
                <span>{formatINR((club.upcomingEvent.budget - topSponsor.maxCapInr) * 1.05)}</span>
              </div>
              <Button
                variant="dark"
                size="sm"
                className="w-full mt-2 print:hidden"
                onClick={() => window.print()}
              >
                <Printer className="w-3.5 h-3.5" /> Print / Save GST Invoice PDF
              </Button>
            </Card>
          )}
        </>
      ) : (
        <Card className="p-5 text-center text-xs text-[#686B78]">
          No active event posted yet for {club.name}. Switch to Coding Club or Robotics Society!
        </Card>
      )}
    </div>
  );
}
