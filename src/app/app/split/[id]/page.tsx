"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import QRCode from "qrcode";
import { ArrowLeft, CheckCircle2, ExternalLink, QrCode, CreditCard } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { computeSplitLedger } from "@/lib/domain/split";
import { Card, Chip, Tabs } from "@/components/ui/primitives";
import { PaymentCheckoutModal } from "@/components/ui/PaymentCheckoutModal";
import { formatINR } from "@/lib/utils";
import type { SplitMode, SplitTransfer } from "@/lib/domain/types";

export default function SplitLedgerPage() {
  const params = useParams<{ id: string }>();
  const splits = useAppStore((s) => s.splits);
  const addSplitLedger = useAppStore((s) => s.addSplitLedger);
  const toggleTransferSettled = useAppStore((s) => s.toggleTransferSettled);
  const showToast = useAppStore((s) => s.showToast);

  const ledger = splits.find((sp) => sp.id === params?.id) ?? splits[0];
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [showQrFor, setShowQrFor] = useState<string | null>(null);
  const [payTransfer, setPayTransfer] = useState<SplitTransfer | null>(null);

  useEffect(() => {
    if (!ledger) return;
    ledger.transfers.forEach((t) => {
      const key = `${t.fromId}_${t.toId}`;
      QRCode.toDataURL(t.upiUrl, { width: 160, margin: 1 })
        .then((url) => setQrMap((prev) => ({ ...prev, [key]: url })))
        .catch(() => {});
    });
  }, [ledger]);

  if (!ledger) {
    return (
      <div className="px-3.5 py-6 text-center space-y-2">
        <div className="text-sm font-extrabold text-[#1B1E24]">No split ledger found yet</div>
        <Link href="/app/envelopes" className="text-xs font-bold text-[#FC8019] underline">
          Create a Party Envelope →
        </Link>
      </div>
    );
  }

  const handleModeChange = (mode: string) => {
    // Honest redistribution: reuse each participant's persisted itemTotal when
    // present (real per-person dish values from the pool/envelope flow) and an
    // equal share otherwise — never synthetic 1.2×/0.93× multipliers. Custom %
    // likewise falls back to an equal percentage split, not invented weights.
    const equalShare = Math.round(ledger.total / Math.max(1, ledger.participants.length));
    const equalPct = Math.round(100 / Math.max(1, ledger.participants.length));
    const updated = computeSplitLedger({
      id: ledger.id,
      title: ledger.title,
      total: ledger.total,
      mode: mode as SplitMode,
      payerId: ledger.payerId,
      budgetCap: ledger.budgetCap,
      members: ledger.participants.map((p) => ({
        studentId: p.studentId,
        name: p.name,
        upiVpa: p.upiVpa,
        itemTotal: p.itemTotal > 0 ? p.itemTotal : equalShare,
        customSharePct: p.customSharePct && p.customSharePct > 0 ? p.customSharePct : equalPct,
      })),
    });
    addSplitLedger(updated);
  };

  return (
    <div className="px-3.5 py-3 space-y-3">
      <div className="flex items-center gap-2">
        <Link href="/app/plan" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
          <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
        </Link>
        <div>
          <h1 className="text-base font-black text-[#1B1E24]">Fixed-Budget Split Ledger</h1>
          <div className="text-[10.5px] text-[#686B78] truncate">{ledger.title}</div>
        </div>
      </div>

      <Card className="p-3.5 bg-[#1B1E24] text-white border-[#1B1E24]">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#FDBA74]">Total Locked Bill</div>
            <div className="text-2xl font-black">{formatINR(ledger.total)}</div>
          </div>
          {ledger.budgetCap && (
            <Chip tone="green">Cap {formatINR(ledger.budgetCap)}</Chip>
          )}
        </div>
        <div className="text-[10.5px] text-white/75 mt-1">
          Minimum-transfer Splitwise settlement · Zero RBI escrow (standard UPI deep links)
        </div>
      </Card>

      <Tabs
        active={ledger.mode}
        onChange={handleModeChange}
        items={[
          { id: "equal", label: "Equal" },
          { id: "itemized", label: "Itemized" },
          { id: "custom", label: "Custom %" },
        ]}
      />

      <Card className="p-3 space-y-2">
        <div className="text-xs font-extrabold text-[#1B1E24]">Minimum Transfers ({ledger.transfers.length})</div>
        {ledger.transfers.map((t) => {
          const key = `${t.fromId}_${t.toId}`;
          const qr = qrMap[key];
          return (
            <div key={key} className="p-2.5 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-extrabold text-[#1B1E24]">
                    {t.fromName} → {t.toName}
                  </div>
                  <div className="text-[10px] text-[#686B78]">{t.toVpa}</div>
                </div>
                <div className="text-sm font-black text-[#1B1E24]">{formatINR(t.amount)}</div>
              </div>
              <div className="flex gap-1.5 flex-wrap">
                <button
                  onClick={() => setPayTransfer(t)}
                  disabled={t.settled}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#FC8019] text-white text-[10.5px] font-bold cursor-pointer disabled:opacity-50"
                >
                  <CreditCard className="w-3 h-3" /> {t.settled ? "Settled" : "Pay Sandbox"}
                </button>
                <a
                  href={t.upiUrl}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E9E9EB] text-[10.5px] font-bold inline-flex items-center gap-1"
                >
                  UPI <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  onClick={() => setShowQrFor(showQrFor === key ? null : key)}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E9E9EB] text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <QrCode className="w-3 h-3" /> QR
                </button>
                <button
                  onClick={() => toggleTransferSettled(ledger.id, t.fromId, t.toId)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10.5px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                    t.settled ? "bg-[#1BA672] text-white" : "bg-white border border-[#E9E9EB] text-[#3D4152]"
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" /> {t.settled ? "Paid" : "Mark"}
                </button>
              </div>
              {showQrFor === key && qr && (
                <div className="flex justify-center pt-1">
                  <img src={qr} alt={`UPI QR for ${t.toName}`} className="w-32 h-32 rounded-xl border border-[#E9E9EB] bg-white p-1" />
                </div>
              )}
            </div>
          );
        })}
      </Card>

      {payTransfer && (
        <PaymentCheckoutModal
          open={Boolean(payTransfer)}
          onClose={() => setPayTransfer(null)}
          studentId={payTransfer.fromId}
          amountInr={payTransfer.amount}
          description={`Split Settlement: ${payTransfer.fromName} → ${payTransfer.toName}`}
          refType="split"
          refId={ledger.id}
          onSuccess={() => {
            if (!payTransfer.settled) {
              toggleTransferSettled(ledger.id, payTransfer.fromId, payTransfer.toId);
            }
            showToast({
              title: `${payTransfer.fromName} paid ${formatINR(payTransfer.amount)}!`,
              subtitle: "Persisted in server Split Ledger",
              tone: "green",
            });
          }}
        />
      )}
    </div>
  );
}
