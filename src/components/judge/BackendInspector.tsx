"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Database, RefreshCcw, Server, Play, ShieldCheck, Activity } from "lucide-react";
import { Button, Card, Chip } from "@/components/ui/primitives";

interface AnalyticsResponse {
  timestamp: string;
  database: {
    schemaVersion: string;
    engine: string;
    storagePath: string;
    updatedAt: string;
    writeCount: number;
    counts: Record<string, number>;
  };
  metrics: {
    totalOrderGovInr: number;
    totalCoinsIssued: number;
    totalCoinsRedeemed: number;
    outstandingCoinLiabilityInr: number;
    pooledRiderSurplusInr: number;
    predictedDinnerSkipsToday: number;
    wallEngagementTotal: number;
  };
  recentAudit: Array<{
    id: string;
    ts: string;
    source: string;
    action: string;
    summary: string;
  }>;
}

const API_PROBES = [
  { label: "GET /api/health", url: "/api/health" },
  { label: "GET /api/analytics", url: "/api/analytics" },
  { label: "GET /api/pools", url: "/api/pools" },
  { label: "GET /api/orders", url: "/api/orders" },
  { label: "GET /api/catalog?area=campus", url: "/api/catalog?area=campus" },
  { label: "GET /api/mess?studentId=riya", url: "/api/mess?studentId=riya" },
  { label: "GET /api/wallet/mohit", url: "/api/wallet/mohit" },
  { label: "GET /api/wall", url: "/api/wall" },
  { label: "GET /api/payments", url: "/api/payments" },
  { label: "GET /api/vibe?studentId=tanish", url: "/api/vibe?studentId=tanish" },
  { label: "GET /api/splits", url: "/api/splits" },
];

export function BackendInspector() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [probeUrl, setProbeUrl] = useState<string | null>(null);
  const [probeOut, setProbeOut] = useState<string>("");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch("/api/analytics", { cache: "no-store" });
      if (r.ok) {
        const json = (await r.json()) as AnalyticsResponse;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const runProbe = async (url: string) => {
    setProbeUrl(url);
    setProbeOut("Loading...");
    try {
      const started = performance.now();
      const r = await fetch(url, { cache: "no-store" });
      const ms = Math.round(performance.now() - started);
      const body = await r.json();
      setProbeOut(`HTTP ${r.status} · ${ms}ms\n` + JSON.stringify(body, null, 2).slice(0, 1800));
    } catch (e) {
      setProbeOut(`Error: ${e instanceof Error ? e.message : "Failed"}`);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-[#34D399]" />
            <span className="text-xs font-black uppercase tracking-wider text-[#FDBA74]">
              Live Persistent Backend &amp; Database
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Chip tone="green">
              <ShieldCheck className="w-2.5 h-2.5" /> {data?.database.engine ?? "atomic-json-file-db"}
            </Chip>
            <Button variant="outline" size="sm" onClick={refresh} disabled={loading} className="bg-white/5 text-white border-white/15 hover:bg-white/10">
              <RefreshCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="text-lg font-black text-[#FDBA74]">₹{data?.metrics.totalOrderGovInr ?? 0}</div>
            <div className="text-[10px] text-white/60">Persisted GOV</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="text-lg font-black text-[#34D399]">{data?.database.counts.orders ?? 0}</div>
            <div className="text-[10px] text-white/60">Orders Stored</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="text-lg font-black text-[#93C5FD]">{data?.database.counts.pools ?? 0}</div>
            <div className="text-[10px] text-white/60">Pools Stored</div>
          </div>
          <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
            <div className="text-lg font-black text-white">{data?.database.writeCount ?? 0}</div>
            <div className="text-[10px] text-white/60">Atomic Writes</div>
          </div>
        </div>

        {data && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(data.database.counts).map(([k, v]) => (
              <span
                key={k}
                className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-mono text-[10px] text-white/80"
              >
                {k}: <strong className="text-[#FDBA74]">{v}</strong>
              </span>
            ))}
          </div>
        )}
      </Card>

      {/* Interactive REST API Explorer */}
      <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2.5">
        <div className="text-xs font-black uppercase tracking-wider text-[#93C5FD] flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5" /> Interactive REST API Explorer (36 Server Routes Total)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {API_PROBES.map((p) => (
            <button
              key={p.url}
              onClick={() => runProbe(p.url)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-[#FC8019] text-[10.5px] font-mono font-bold transition cursor-pointer"
            >
              <Play className="w-2.5 h-2.5" /> {p.label}
            </button>
          ))}
        </div>
        {probeOut && (
          <div className="rounded-xl bg-[#0B1120] border border-white/10 p-3 space-y-1">
            <div className="text-[10px] font-mono text-[#FDBA74]">{probeUrl}</div>
            <pre className="text-[10px] font-mono text-white/85 whitespace-pre-wrap break-words max-h-52 overflow-y-auto no-scrollbar">
              {probeOut}
            </pre>
          </div>
        )}
      </Card>

      {/* Audit Log */}
      <Card className="p-4 bg-[#1E293B] border-white/10 text-white space-y-2">
        <div className="text-xs font-black uppercase tracking-wider text-[#34D399] flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" /> Server Audit Log (Latest Persistence Events)
        </div>
        <div className="space-y-1.5 max-h-44 overflow-y-auto no-scrollbar">
          {(data?.recentAudit ?? []).map((ev) => (
            <div key={ev.id} className="p-2 rounded-lg bg-white/5 border border-white/5 flex items-start justify-between gap-2 text-[10.5px]">
              <div className="min-w-0">
                <span className="font-mono text-[#FDBA74] mr-1.5">{ev.action}</span>
                <span className="text-white/85">{ev.summary}</span>
              </div>
              <span className="text-[9px] text-white/50 font-mono shrink-0">{ev.source}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
