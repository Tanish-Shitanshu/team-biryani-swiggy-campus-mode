"use client";

import React, { useState } from "react";
import { HelpCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "success" | "dark";
  size?: "sm" | "md" | "lg";
}) {
  const styles = {
    primary: "bg-[#FC8019] hover:bg-[#E46F0E] text-white shadow-sm",
    secondary: "bg-[#FFF5EC] hover:bg-[#FFE8D2] text-[#E46F0E] border border-[#FFD8B5]",
    outline: "bg-white hover:bg-[#F5F6F8] text-[#1B1E24] border border-[#E9E9EB]",
    ghost: "bg-transparent hover:bg-[#F5F6F8] text-[#3D4152]",
    success: "bg-[#1BA672] hover:bg-[#158A5E] text-white shadow-sm",
    dark: "bg-[#1B1E24] hover:bg-[#2E323D] text-white",
  };
  const sizes = {
    sm: "px-3 py-1.5 text-xs rounded-xl",
    md: "px-4 py-2.5 text-sm rounded-xl",
    lg: "px-5 py-3 text-sm rounded-2xl",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-bold transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
        styles[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Card({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("bg-white rounded-2xl border border-[#E9E9EB] shadow-[0_1px_4px_rgba(27,30,36,0.04)]", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function Chip({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "orange" | "green" | "indigo" | "neutral" | "danger" | "amber" | "dark";
  className?: string;
}) {
  const tones = {
    orange: "bg-[#FFF5EC] text-[#E46F0E] border-[#FFD8B5]",
    green: "bg-[#E9F9F1] text-[#158A5E] border-[#B7EBCE]",
    indigo: "bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]",
    neutral: "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]",
    danger: "bg-[#FEF2F2] text-[#C81E1E] border-[#FECACA]",
    amber: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    dark: "bg-[#1B1E24] text-white border-[#1B1E24]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border leading-tight",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function WhyChip({
  title = "Why this?",
  reasons,
  formula,
  className,
}: {
  title?: string;
  reasons: string[];
  formula?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <span className={cn("inline-block", className)}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE] hover:bg-[#E0E7FF] transition cursor-pointer"
      >
        <HelpCircle className="w-3 h-3" />
        Why?
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[100] bg-black/45 flex items-end sm:items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            className="bg-white w-full max-w-[360px] rounded-2xl p-4 shadow-2xl border border-[#E9E9EB]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#1B1E24]">
                <HelpCircle className="w-4 h-4 text-[#4F46E5]" />
                {title}
              </div>
              <button
                onClick={() => setOpen(false)}
                className="p-1 rounded-full hover:bg-[#F5F6F8] cursor-pointer"
              >
                <X className="w-4 h-4 text-[#686B78]" />
              </button>
            </div>
            <ul className="space-y-1.5 mb-3">
              {reasons.map((r, i) => (
                <li key={i} className="text-xs text-[#3D4152] flex items-start gap-2">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#FC8019] shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            {formula && (
              <div className="bg-[#F5F6F8] border border-[#E9E9EB] rounded-xl p-2.5">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#686B78] mb-0.5">
                  Deterministic Formula
                </div>
                <div className="font-mono text-[10.5px] text-[#1B1E24] leading-relaxed break-words">
                  {formula}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </span>
  );
}

export function Avatar({
  initials,
  color = "#FC8019",
  size = "md",
}: {
  initials: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "w-7 h-7 text-[10px]",
    md: "w-9 h-9 text-xs",
    lg: "w-11 h-11 text-sm",
  };
  return (
    <div
      className={cn(
        "rounded-full flex items-center justify-center font-extrabold text-white shrink-0 select-none shadow-xs",
        sizes[size]
      )}
      style={{ backgroundColor: color }}
    >
      {initials}
    </div>
  );
}

export function VegBadge({ veg, egg }: { veg: boolean; egg?: boolean }) {
  const color = veg ? "#1BA672" : egg ? "#D97706" : "#E23744";
  return (
    <span
      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0"
      style={{ borderColor: color }}
      title={veg ? "Veg" : egg ? "Contains Egg" : "Non-Veg"}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

export function SwiggyWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 select-none">
      <span className={cn("font-black tracking-[-0.06em] text-[#FC8019]", compact ? "text-lg" : "text-xl")}>
        swiggy
      </span>
      <span className="px-1.5 py-0.5 rounded-md bg-[#1B1E24] text-white text-[9px] font-extrabold tracking-wide uppercase leading-none">
        Campus
      </span>
    </span>
  );
}

export function BottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-[430px] rounded-t-3xl max-h-[88vh] overflow-y-auto p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#E9E9EB] rounded-full mx-auto mb-3" />
        {title && (
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-extrabold text-[#1B1E24]">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#F5F6F8] cursor-pointer"
            >
              <X className="w-4 h-4 text-[#686B78]" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function Tabs({
  items,
  active,
  onChange,
  className,
}: {
  items: Array<{ id: string; label: string; badge?: number | string }>;
  active: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-1.5 p-1 bg-[#F5F6F8] rounded-2xl border border-[#E9E9EB]", className)}>
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={cn(
              "flex-1 py-2 px-2 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-1 cursor-pointer",
              isActive
                ? "bg-white text-[#1B1E24] shadow-xs"
                : "text-[#686B78] hover:text-[#1B1E24]"
            )}
          >
            <span className="truncate">{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.2 rounded-full text-[9px] font-black",
                  isActive ? "bg-[#FC8019] text-white" : "bg-[#E9E9EB] text-[#3D4152]"
                )}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
