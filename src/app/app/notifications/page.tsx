"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Chip, WhyChip } from "@/components/ui/primitives";

export default function NotificationsPage() {
  const personaId = useAppStore((s) => s.currentPersonaId);
  const students = useAppStore((s) => s.students);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationsRead = useAppStore((s) => s.markNotificationsRead);

  const me = students.find((s) => s.id === personaId) ?? students[0];
  const mine = notifications.filter((n) => n.studentId === me.id);

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#1B1E24]">Alerts for {me.firstName}</h1>
            <div className="text-[10.5px] text-[#686B78]">Relevance-targeted · Zero random spam</div>
          </div>
        </div>
        {mine.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => markNotificationsRead(me.id)}>
            <CheckCheck className="w-3.5 h-3.5" /> Read
          </Button>
        )}
      </div>

      {mine.length === 0 ? (
        <Card className="p-6 text-center space-y-2">
          <Bell className="w-7 h-7 text-[#686B78] mx-auto opacity-50" />
          <div className="text-xs font-extrabold text-[#1B1E24]">No targeted alerts for {me.firstName} right now</div>
          <p className="text-[11px] text-[#686B78]">
            Try triggering the <strong>9:00 AM Lauki Digest</strong> (Riya gets it, Tanish doesn&apos;t!) or opening Mohit&apos;s <strong>5:55 PM Melrose Pool</strong> from Judge Console.
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {mine.map((n) => (
            <Card key={n.id} className="p-3 space-y-1.5 border-l-4 border-l-[#FC8019]">
              <div className="flex items-center justify-between gap-2">
                <Chip tone={n.kind === "shuttle_alert" ? "indigo" : n.kind === "mess_alert" ? "orange" : "green"}>
                  {n.kind.replace("_", " ")}
                </Chip>
                <WhyChip title="Why Did I Get This Ping?" reasons={n.whyChips} />
              </div>
              <div className="text-xs font-extrabold text-[#1B1E24]">{n.title}</div>
              <div className="text-[11px] text-[#3D4152]">{n.body}</div>
              {n.ctaHref && (
                <Link href={n.ctaHref} className="inline-block text-[11px] font-extrabold text-[#FC8019] pt-1">
                  {n.ctaLabel ?? "Open"} →
                </Link>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
