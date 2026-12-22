"use client";

import React, { useState, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

interface SpeechRecInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export function VoiceInputButton({
  onTranscript,
  sampleFallback,
  size = "sm",
  label,
  className,
}: {
  onTranscript: (text: string) => void;
  sampleFallback?: string;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}) {
  const [listening, setListening] = useState(false);
  const recRef = useRef<SpeechRecInstance | null>(null);
  const showToast = useAppStore((s) => s.showToast);

  const toggle = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!Ctor) {
      if (sampleFallback) {
        setListening(true);
        setTimeout(() => {
          setListening(false);
          onTranscript(sampleFallback);
          showToast({
            title: "Simulated Hinglish voice input",
            subtitle: `"${sampleFallback.slice(0, 44)}${sampleFallback.length > 44 ? "…" : ""}"`,
            tone: "indigo",
          });
        }, 550);
      } else {
        showToast({ title: "Voice API unavailable in this browser", tone: "dark" });
      }
      return;
    }

    try {
      const rec = new Ctor();
      recRef.current = rec;
      rec.lang = "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);
      rec.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript?.trim() ?? "";
        setListening(false);
        if (transcript) onTranscript(transcript);
      };
      rec.onerror = () => {
        setListening(false);
        if (sampleFallback) {
          onTranscript(sampleFallback);
          showToast({
            title: "Simulated Hinglish voice input",
            subtitle: "Mic permission unavailable — used sample phrase",
            tone: "indigo",
          });
        }
      };
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
      if (sampleFallback) onTranscript(sampleFallback);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label ?? (listening ? "Stop voice input" : "Start voice input")}
      title={label ?? "Speak in Hinglish / English"}
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-xl font-extrabold transition shrink-0 cursor-pointer border",
        listening
          ? "bg-[#E23744] text-white border-[#E23744] animate-pulse"
          : "bg-[var(--v-accent-soft)] text-[var(--v-accent)] border-[var(--v-accent-border)] hover:opacity-90",
        size === "md" ? "h-10 px-3 text-xs" : "h-8 px-2 text-[10.5px]",
        className
      )}
    >
      {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
      {label && <span>{listening ? "Listening…" : label}</span>}
    </button>
  );
}
