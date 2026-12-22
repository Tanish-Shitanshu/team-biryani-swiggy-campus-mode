"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, FileSpreadsheet, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Chip } from "@/components/ui/primitives";
import { VoiceInputButton } from "@/components/ui/VoiceInputButton";

const SAMPLE_CSV = `date,breakfast,lunch,snacks,dinner
2026-12-22,Aloo Paratha+Curd,Rajma Chawal+Salad,Samosa+Chai,Lauki Chana+Yellow Dal+Roti+Rice
2026-12-23,Poha+Jalebi,Chole Bhature+Raita,Veg Sandwich+Coffee,Baingan Bharta+Dal Fry+Roti+Rice
2026-12-24,Masala Dosa+Sambar,Kadhi Pakora+Rice,Maggi+Chai,Paneer Butter Masala+Dal+Roti
2026-12-25,Idli Sambar+Chutney,Dal Makhani+Jeera Rice,Bread Pakora,Aloo Gobhi+Dal Tadka+Roti+Rice
2026-12-26,Bread Omelette+Tea,Mixed Veg+Chana Dal,Bhel Puri,Lauki Kofta+Moong Dal+Roti`;

export default function MessOnboardStudioPage() {
  const router = useRouter();
  const personaId = useAppStore((s) => s.currentPersonaId);
  const messMenu = useAppStore((s) => s.messMenu);
  const setMessMenu = useAppStore((s) => s.setMessMenu);
  const refreshMessAlerts = useAppStore((s) => s.refreshMessAlerts);
  const showToast = useAppStore((s) => s.showToast);

  const [hostel, setHostel] = useState(messMenu.hostel || "Hostel B");
  const [pasteText, setPasteText] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [extractedInfo, setExtractedInfo] = useState<{ days: number; engine: string } | null>(null);

  const submitUpload = async (payload: { text?: string; imageDataUrl?: string; source?: "csv" | "paste" | "ocr" | "sample" }) => {
    setScanning(true);
    try {
      const r = await fetch("/api/mess/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostel, actorId: personaId, ...payload }),
      });
      const data = await r.json();
      if (!r.ok) {
        showToast({ title: data.error ?? "Upload failed", tone: "dark" });
        return;
      }
      setMessMenu(data.messMenu);
      refreshMessAlerts(data.messMenu.days[0]?.date);
      setExtractedInfo({ days: data.messMenu.days.length, engine: data.engine });
      showToast({
        title: `Menu extracted (${data.messMenu.days.length} days)!`,
        subtitle: `Saved to DB via ${data.engine} · Quiz ready`,
        tone: "green",
      });
    } finally {
      setScanning(false);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setImagePreview(dataUrl);
      submitUpload({ imageDataUrl: dataUrl, source: "ocr" });
    };
    reader.readAsDataURL(file);
  };

  const handleCsvSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result);
      setPasteText(text);
      submitUpload({ text, source: "csv" });
    };
    reader.readAsText(file);
  };

  return (
    <div className="px-3.5 py-3 space-y-3.5 max-w-[680px] mx-auto">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Link href="/app/mess" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
            <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
          </Link>
          <div>
            <h1 className="text-base font-black text-[#1B1E24]">Upload Mess Menu Studio</h1>
            <div className="text-[10.5px] text-[#686B78]">Snap photo, upload CSV, paste, or dictate by voice</div>
          </div>
        </div>
        <Chip tone="orange">OCR + DB Sync</Chip>
      </div>

      {/* Hostel selector */}
      <Card className="p-3 flex items-center justify-between gap-3">
        <span className="text-xs font-extrabold text-[#1B1E24]">Hostel / Mess Name</span>
        <input
          value={hostel}
          onChange={(e) => setHostel(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-[#E9E9EB] bg-[#F5F6F8] text-xs font-bold text-right outline-none focus:border-[var(--v-accent)]"
        />
      </Card>

      {/* Photo / Camera OCR Upload Dropzone */}
      <Card className="p-4 space-y-3 border-2 border-dashed border-[var(--v-accent-border)] bg-[var(--v-accent-soft)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl v-btn-accent flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-black text-[#1B1E24]">Snap or Upload Menu Photo</div>
              <div className="text-[10.5px] text-[#686B78]">JPG/PNG notice-board photo → AI OCR extracts dishes</div>
            </div>
          </div>
        </div>

        <label className="block w-full cursor-pointer">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          <div className="w-full py-2.5 px-4 rounded-xl bg-[#17181E] text-white text-xs font-black text-center hover:opacity-90 transition">
            {scanning ? "Scanning Menu Photo…" : "Choose Photo / Open Camera"}
          </div>
        </label>

        {imagePreview && (
          <div className="relative rounded-2xl overflow-hidden border border-[#E9E9EB] max-h-48">
            <img src={imagePreview} alt="Uploaded mess menu preview" className="w-full h-44 object-cover" />
            {scanning && (
              <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center text-white gap-2">
                <Loader2 className="w-7 h-7 animate-spin text-[var(--v-accent)]" />
                <span className="text-xs font-black">Extracting dishes &amp; clustering Taste Tribes…</span>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* CSV Upload + Voice Dictation + Paste */}
      <Card className="p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-black text-[#1B1E24] flex items-center gap-1.5">
            <FileSpreadsheet className="w-4 h-4 text-[#1BA672]" /> CSV File, Paste, or Voice Dictation
          </div>
          <VoiceInputButton
            label="Dictate"
            sampleFallback="2026-12-22,Aloo Paratha+Curd,Rajma Chawal,Samosa,Lauki Chana+Dal+Roti"
            onTranscript={(t) => setPasteText((prev) => (prev ? `${prev}\n${t}` : t))}
          />
        </div>

        <textarea
          rows={4}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={"date,breakfast,lunch,snacks,dinner\n2026-12-22,Poha+Tea,Rajma+Rice,Samosa,Lauki Chana+Dal"}
          className="w-full p-2.5 rounded-xl border border-[#E9E9EB] bg-[#F5F6F8] font-mono text-[11px] outline-none focus:border-[var(--v-accent)]"
        />

        <div className="grid grid-cols-2 gap-2">
          <label className="cursor-pointer py-2 px-3 rounded-xl border border-[#E9E9EB] bg-white text-xs font-extrabold text-center text-[#1B1E24] hover:bg-[#F5F6F8]">
            <input type="file" accept=".csv,.txt" onChange={handleCsvSelect} className="hidden" />
            Upload .CSV File
          </label>
          <Button variant="secondary" size="sm" onClick={() => submitUpload({ text: SAMPLE_CSV, source: "sample" })} disabled={scanning}>
            Load Sample Chart
          </Button>
        </div>

        <Button
          variant="primary"
          size="md"
          className="w-full"
          disabled={scanning || !pasteText.trim()}
          onClick={() => submitUpload({ text: pasteText, source: "paste" })}
        >
          <Sparkles className="w-4 h-4" /> Parse, Save to DB &amp; Rebuild Quiz
        </Button>
      </Card>

      {extractedInfo && (
        <Card className="p-3.5 bg-[#E6FAF1] border-[#86EFAC] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-[#1BA672] shrink-0" />
            <div>
              <div className="text-xs font-black text-[#1B1E24]">
                Saved {extractedInfo.days} days ({extractedInfo.engine})
              </div>
              <div className="text-[10.5px] text-[#3D4152]">Taste Tribes recomputed live!</div>
            </div>
          </div>
          <Button variant="success" size="sm" onClick={() => router.push("/app/mess")}>
            Start Quiz →
          </Button>
        </Card>
      )}
    </div>
  );
}
