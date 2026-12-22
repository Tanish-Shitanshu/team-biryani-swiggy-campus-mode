"use client";

import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Lock,
  Copy,
  Check,
} from "lucide-react";
import { cn, formatINR } from "@/lib/utils";
import type { PaymentGateway, PaymentTransaction } from "@/lib/db/repository";

export interface PaymentCheckoutProps {
  open: boolean;
  onClose: () => void;
  studentId: string;
  amountInr: number;
  coinsUsed?: number;
  description: string;
  initialGateway?: PaymentGateway;
  refType?: "order" | "pool" | "split" | "envelope" | "bot" | "wall";
  refId?: string;
  onSuccess: (payment: PaymentTransaction) => void;
}

const GATEWAYS: Array<{
  id: PaymentGateway;
  label: string;
  sub: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "razorpay_upi",
    label: "Razorpay UPI",
    sub: "GPay · PhonePe · Paytm · BHIM",
    badge: "Instant",
    icon: Smartphone,
  },
  {
    id: "paypal_sandbox",
    label: "PayPal Sandbox",
    sub: "Express Checkout (INR → USD)",
    badge: "Sandbox",
    icon: Globe,
  },
  {
    id: "test_card",
    label: "Card (4242 •••• 4242)",
    sub: "Visa / RuPay / Mastercard Test",
    badge: "3DS Mock",
    icon: CreditCard,
  },
];

export function PaymentCheckoutModal({
  open,
  onClose,
  studentId,
  amountInr,
  coinsUsed = 0,
  description,
  initialGateway = "razorpay_upi",
  refType,
  refId,
  onSuccess,
}: PaymentCheckoutProps) {
  const [gateway, setGateway] = useState<PaymentGateway>(initialGateway);
  const [upiId, setUpiId] = useState(`${studentId}@okaxis`);
  const [paypalEmail, setPaypalEmail] = useState("sandbox-buyer@swiggy.test");
  const [stage, setStage] = useState<"select" | "creating" | "authorizing" | "captured" | "failed">("select");
  const [tx, setTx] = useState<PaymentTransaction | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const usdAmt = (Math.max(1, amountInr) / 84).toFixed(2);

  const runPayment = async (simulateFail = false) => {
    setStage("creating");
    setErrorMsg("");
    try {
      const methodLabel =
        gateway === "razorpay_upi"
          ? `UPI (${upiId})`
          : gateway === "paypal_sandbox"
          ? `PayPal (${paypalEmail})`
          : "Visa •••• 4242";

      const intentRes = await fetch("/api/payments/create-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          gateway,
          amountInr: Math.max(1, Math.round(amountInr)),
          coinsUsed,
          description,
          methodLabel,
          refType,
          refId,
        }),
      });
      if (!intentRes.ok) throw new Error("Could not create payment intent");
      const { intent } = (await intentRes.json()) as { intent: PaymentTransaction };
      setTx(intent);

      setStage("authorizing");
      await new Promise((r) => setTimeout(r, 950));

      const confRes = await fetch(`/api/payments/${encodeURIComponent(intent.id)}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          outcome: simulateFail ? "failed" : "captured",
          failureReason: simulateFail ? "Bank declined (simulated failure)" : undefined,
        }),
      });
      if (!confRes.ok) throw new Error("Payment verification failed");
      const { payment } = (await confRes.json()) as { payment: PaymentTransaction };
      setTx(payment);

      if (payment.status === "failed") {
        setErrorMsg(payment.failureReason ?? "Payment failed");
        setStage("failed");
      } else {
        setStage("captured");
        onSuccess(payment);
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Payment error");
      setStage("failed");
    }
  };

  const resetAndClose = () => {
    setStage("select");
    setTx(null);
    setErrorMsg("");
    onClose();
  };

  const copyReceipt = () => {
    if (!tx) return;
    navigator.clipboard?.writeText(
      `Receipt ${tx.gatewayPaymentId ?? tx.id} | Order ${tx.gatewayOrderId} | Sig ${tx.receiptSignature ?? ""}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={resetAndClose}
    >
      <div
        className="w-full max-w-[440px] rounded-t-3xl sm:rounded-3xl bg-[var(--v-surface)] border border-[var(--v-line)] shadow-2xl overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Gateway Header */}
        <div className="bg-[#0E1117] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-[#FDBA74]">
              <Lock className="w-3 h-3" /> Secure Sandbox Checkout
            </div>
            <div className="text-base font-black mt-0.5">{description}</div>
          </div>
          <div className="text-right">
            <div className="text-xl font-black text-white">{formatINR(amountInr)}</div>
            <div className="text-[10px] text-white/60 font-mono">≈ ${usdAmt} USD</div>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* STAGE: SELECT METHOD */}
          {stage === "select" && (
            <>
              <div className="space-y-2">
                {GATEWAYS.map((g) => {
                  const Icon = g.icon;
                  const active = gateway === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGateway(g.id)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition cursor-pointer",
                        active
                          ? "border-[var(--v-accent)] bg-[var(--v-accent-soft)]"
                          : "border-[var(--v-line)] bg-[var(--v-surface-2)] hover:border-[var(--v-accent-border)]"
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[var(--v-surface)] border border-[var(--v-line)] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-[var(--v-accent)]" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-[var(--v-ink)]">{g.label}</div>
                          <div className="text-[10.5px] text-[var(--v-muted)] truncate">{g.sub}</div>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9.5px] font-black bg-[var(--v-surface)] border border-[var(--v-line)] text-[var(--v-ink)] shrink-0">
                        {g.badge}
                      </span>
                    </button>
                  );
                })}
              </div>

              {gateway === "razorpay_upi" && (
                <label className="block space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--v-muted)]">
                    UPI VPA (Sandbox)
                  </span>
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--v-line)] bg-[var(--v-surface-2)] text-xs font-bold text-[var(--v-ink)] outline-none focus:border-[var(--v-accent)]"
                  />
                </label>
              )}

              {gateway === "paypal_sandbox" && (
                <label className="block space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[var(--v-muted)]">
                    PayPal Sandbox Account Email
                  </span>
                  <input
                    value={paypalEmail}
                    onChange={(e) => setPaypalEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--v-line)] bg-[var(--v-surface-2)] text-xs font-bold text-[var(--v-ink)] outline-none focus:border-[var(--v-accent)]"
                  />
                </label>
              )}

              {coinsUsed > 0 && (
                <div className="text-[11px] font-bold text-[#1BA672] bg-[#1BA672]/10 border border-[#1BA672]/25 rounded-xl px-3 py-2">
                  Swiggy Campus Coins applied: -{coinsUsed} Coins (saved ₹{coinsUsed})
                </div>
              )}

              <div className="grid grid-cols-[1fr_auto] gap-2">
                <button
                  type="button"
                  onClick={() => runPayment(false)}
                  className="v-btn-accent py-3 px-4 rounded-2xl text-sm font-black shadow-md transition active:scale-[0.98] cursor-pointer"
                >
                  {gateway === "paypal_sandbox"
                    ? `Pay $${usdAmt} with PayPal`
                    : `Pay ${formatINR(amountInr)} Now`}
                </button>
                <button
                  type="button"
                  onClick={() => runPayment(true)}
                  title="Simulate a declined payment to test retry handling"
                  className="px-3 py-3 rounded-2xl text-[10.5px] font-black border border-[var(--v-line)] text-[var(--v-muted)] hover:text-[#E23744] hover:border-[#E23744] transition cursor-pointer"
                >
                  Test Fail
                </button>
              </div>

              <div className="flex items-center justify-between text-[10px] text-[var(--v-muted)] pt-1">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#1BA672]" /> Server-verified intent + SHA-256 receipt
                </span>
                <button onClick={resetAndClose} className="inline-flex items-center gap-0.5 hover:underline cursor-pointer">
                  <X className="w-3 h-3" /> Cancel
                </button>
              </div>
            </>
          )}

          {/* STAGE: PROCESSING */}
          {(stage === "creating" || stage === "authorizing") && (
            <div className="py-6 text-center space-y-3">
              <Loader2 className="w-10 h-10 text-[var(--v-accent)] animate-spin mx-auto" />
              <div className="text-sm font-black text-[var(--v-ink)]">
                {stage === "creating"
                  ? "Creating Payment Intent on Server…"
                  : gateway === "paypal_sandbox"
                  ? "Authorizing via PayPal Sandbox…"
                  : "Verifying UPI / Bank Signature…"}
              </div>
              {tx && (
                <div className="font-mono text-[10.5px] text-[var(--v-muted)]">
                  Order ID: {tx.gatewayOrderId}
                </div>
              )}
            </div>
          )}

          {/* STAGE: CAPTURED RECEIPT */}
          {stage === "captured" && tx && (
            <div className="space-y-3 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#1BA672] mx-auto" />
              <div>
                <div className="text-base font-black text-[var(--v-ink)]">Payment Captured!</div>
                <div className="text-xs text-[var(--v-muted)]">{tx.methodLabel} · {formatINR(tx.amountInr)} (${tx.amountUsd})</div>
              </div>
              <div className="text-left rounded-2xl bg-[var(--v-surface-2)] border border-[var(--v-line)] p-3 font-mono text-[10px] space-y-1 text-[var(--v-ink-mid)]">
                <div className="flex justify-between"><span>Gateway Order</span><strong className="text-[var(--v-ink)]">{tx.gatewayOrderId}</strong></div>
                <div className="flex justify-between"><span>Payment ID</span><strong className="text-[var(--v-ink)]">{tx.gatewayPaymentId}</strong></div>
                <div className="flex justify-between"><span>SHA-256 Sig</span><strong className="text-[#1BA672]">{tx.receiptSignature}</strong></div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={copyReceipt}
                  className="py-2.5 rounded-xl border border-[var(--v-line)] text-xs font-extrabold text-[var(--v-ink)] flex items-center justify-center gap-1 cursor-pointer hover:bg-[var(--v-surface-2)]"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#1BA672]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied!" : "Copy Receipt"}
                </button>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="v-btn-accent py-2.5 rounded-xl text-xs font-black cursor-pointer"
                >
                  Track Order →
                </button>
              </div>
            </div>
          )}

          {/* STAGE: FAILED */}
          {stage === "failed" && (
            <div className="space-y-3 text-center">
              <AlertTriangle className="w-11 h-11 text-[#E23744] mx-auto" />
              <div>
                <div className="text-base font-black text-[var(--v-ink)]">Payment Declined</div>
                <div className="text-xs text-[#E23744] font-semibold mt-0.5">{errorMsg}</div>
                {tx && (
                  <div className="font-mono text-[10px] text-[var(--v-muted)] mt-1">
                    Logged in DB as failed: {tx.gatewayOrderId}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="py-2.5 rounded-xl border border-[var(--v-line)] text-xs font-bold text-[var(--v-ink)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setStage("select")}
                  className="v-btn-accent py-2.5 rounded-xl text-xs font-black cursor-pointer"
                >
                  Retry Payment
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
