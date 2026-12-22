import { uid } from "@/lib/utils";
import type { SplitLedger, SplitMode, SplitParticipant, SplitTransfer } from "./types";

export function buildUpiUrl(params: { vpa: string; name: string; amount: number; note: string }): string {
  const qs = new URLSearchParams({
    pa: params.vpa,
    pn: params.name,
    am: String(Math.round(params.amount)),
    cu: "INR",
    tn: params.note.slice(0, 40),
  });
  return `upi://pay?${qs.toString()}`;
}

export function computeSplitLedger(params: {
  id?: string;
  title: string;
  total: number;
  mode: SplitMode;
  payerId: string;
  budgetCap?: number;
  members: Array<{
    studentId: string;
    name: string;
    upiVpa: string;
    itemTotal?: number;
    customSharePct?: number;
  }>;
}): SplitLedger {
  const total = Math.round(params.total);
  const count = params.members.length;
  if (count === 0) {
    return {
      id: params.id ?? uid("split"),
      title: params.title,
      total,
      mode: params.mode,
      payerId: params.payerId,
      budgetCap: params.budgetCap,
      participants: [],
      transfers: [],
      createdAt: new Date().toISOString(),
    };
  }

  let shares: number[] = [];
  if (params.mode === "equal") {
    const base = Math.floor(total / count);
    shares = new Array(count).fill(base);
  } else if (params.mode === "itemized") {
    const itemSum = params.members.reduce((s, m) => s + (m.itemTotal ?? 0), 0);
    const sharedRemainder = Math.max(0, total - itemSum);
    const perHeadShared = Math.floor(sharedRemainder / count);
    shares = params.members.map((m) => Math.round((m.itemTotal ?? 0) + perHeadShared));
  } else {
    const pctSum = params.members.reduce((s, m) => s + (m.customSharePct ?? 0), 0) || 100;
    shares = params.members.map((m) => Math.floor((total * (m.customSharePct ?? 0)) / pctSum));
  }

  // Assign rounding remainder cleanly to the payer so sum === total strictly!
  const sumShares = shares.reduce((a, b) => a + b, 0);
  const payerIdx = Math.max(0, params.members.findIndex((m) => m.studentId === params.payerId));
  shares[payerIdx] += total - sumShares;

  const participants: SplitParticipant[] = params.members.map((m, idx) => ({
    studentId: m.studentId,
    name: m.name,
    upiVpa: m.upiVpa,
    itemTotal: m.itemTotal ?? 0,
    customSharePct: m.customSharePct,
    amountOwed: shares[idx],
    isPayer: idx === payerIdx,
    paid: idx === payerIdx,
  }));

  // Minimum-transfer greedy settlement (handles general multi-payer net balances)
  const net = participants.map((p) => ({
    p,
    balance: (p.isPayer ? total : 0) - p.amountOwed,
  }));
  const creditors = net.filter((x) => x.balance > 0).sort((a, b) => b.balance - a.balance);
  const debtors = net.filter((x) => x.balance < 0).sort((a, b) => a.balance - b.balance);

  const transfers: SplitTransfer[] = [];
  let ci = 0;
  let di = 0;
  while (ci < creditors.length && di < debtors.length) {
    const cred = creditors[ci];
    const debt = debtors[di];
    const amt = Math.min(cred.balance, -debt.balance);
    if (amt > 0) {
      const note = `Swiggy ${params.title}`;
      transfers.push({
        fromId: debt.p.studentId,
        fromName: debt.p.name,
        toId: cred.p.studentId,
        toName: cred.p.name,
        toVpa: cred.p.upiVpa,
        amount: Math.round(amt),
        note,
        upiUrl: buildUpiUrl({ vpa: cred.p.upiVpa, name: cred.p.name, amount: amt, note }),
        settled: false,
      });
    }
    cred.balance -= amt;
    debt.balance += amt;
    if (cred.balance === 0) ci++;
    if (debt.balance === 0) di++;
  }

  return {
    id: params.id ?? uid("split"),
    title: params.title,
    total,
    mode: params.mode,
    payerId: params.payerId,
    budgetCap: params.budgetCap,
    participants,
    transfers,
    createdAt: new Date().toISOString(),
  };
}
