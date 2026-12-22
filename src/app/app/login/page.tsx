"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Smartphone, ShieldCheck, CheckCircle2, Sparkles, UserPlus } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { CAMPUS_CONFIG } from "@/config/campus";
import { Button, Card, Chip } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import type { Diet, Student } from "@/lib/domain/types";

const INTEREST_OPTIONS = ["coding", "gym", "F1", "cricket", "music", "cinema", "startups", "anime", "gaming", "books"];
const FOOD_VIBES: Array<{ id: Student["vibeDNA"]["foodVibe"]; label: string }> = [
  { id: "high_protein", label: "High Protein" },
  { id: "cafe_hopper", label: "Café Hopper" },
  { id: "late_night_snacker", label: "Late Night" },
  { id: "street_food", label: "Street Food" },
  { id: "budget_feaster", label: "Budget Feaster" },
];

export default function MobileLoginPage() {
  const router = useRouter();
  const addStudent = useAppStore((s) => s.addStudent);
  const setPersona = useAppStore((s) => s.setPersona);
  const showToast = useAppStore((s) => s.showToast);

  const [step, setStep] = useState<"phone" | "otp" | "signup">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [otpToken, setOtpToken] = useState<string | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  // Signup state
  const [name, setName] = useState("");
  const [collegeEmail, setCollegeEmail] = useState("");
  const [dept, setDept] = useState("CSE");
  const [year, setYear] = useState(2);
  const [hostelId, setHostelId] = useState(CAMPUS_CONFIG.hostels[1]?.id ?? "hostel_b");
  const [dropZone, setDropZone] = useState(CAMPUS_CONFIG.dropZones[0]?.id ?? "block_b_gate");
  const [gender, setGender] = useState<"M" | "F">("M");
  const [diet, setDiet] = useState<Diet>("veg");
  const [upiVpa, setUpiVpa] = useState("");
  const [interests, setInterests] = useState<string[]>(["coding", "music", "cinema"]);
  const [foodVibe, setFoodVibe] = useState<Student["vibeDNA"]["foodVibe"]>("cafe_hopper");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await r.json();
      if (!r.ok) {
        showToast({ title: data.error ?? "Invalid mobile number", tone: "dark" });
        return;
      }
      setDemoOtp(data.demoOtp);
      setOtp(data.demoOtp);
      setOtpToken(data.otpToken);
      setStep("otp");
      showToast({
        title: `Sandbox OTP sent: ${data.demoOtp}`,
        subtitle: "Auto-filled for quick demo testing",
        tone: "green",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp, otpToken }),
      });
      const data = await r.json();
      if (!r.ok) {
        showToast({ title: data.error ?? "Wrong OTP", tone: "dark" });
        return;
      }
      if (data.student) {
        addStudent(data.student);
        setPersona(data.student.id);
        showToast({ title: `Welcome back, ${data.student.firstName}!`, tone: "green" });
        router.push("/app/home");
      } else {
        setStep("signup");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const r = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          name,
          collegeEmail,
          dept,
          year,
          hostelId,
          dropZone,
          gender,
          diet,
          upiVpa: upiVpa || undefined,
          interests,
          foodVibe,
        }),
      });
      const data = await r.json();
      if (!r.ok) {
        showToast({ title: data.error ?? "Signup failed", tone: "dark" });
        return;
      }
      addStudent(data.student);
      showToast({
        title: `Welcome to Campus Mode, ${data.student.firstName}!`,
        subtitle: "Added live to backend DB, Tribes & Vibe Squads",
        tone: "green",
      });
      router.push("/app/home");
    } finally {
      setBusy(false);
    }
  };

  const toggleInterest = (int: string) => {
    setInterests((prev) =>
      prev.includes(int)
        ? prev.length > 1
          ? prev.filter((x) => x !== int)
          : prev
        : [...prev, int].slice(0, 5)
    );
  };

  return (
    <div className="px-3.5 py-4 max-w-[480px] mx-auto space-y-4">
      <div className="flex items-center gap-2">
        <Link href="/app/home" className="p-1.5 rounded-full bg-white border border-[#E9E9EB]">
          <ArrowLeft className="w-4 h-4 text-[#1B1E24]" />
        </Link>
        <div>
          <h1 className="text-lg font-black text-[#1B1E24]">Mobile OTP Sign In</h1>
          <div className="text-[11px] text-[#686B78]">Join live pools &amp; Vibe Squads as a real new student</div>
        </div>
      </div>

      {/* Photographic Header */}
      <div className="relative rounded-3xl overflow-hidden bg-[#121318] p-5 text-white border border-white/10">
        <img
          src="/images/food/hero-feast.jpg"
          alt="Swiggy Campus Feast"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0E0F14]/95 via-[#0E0F14]/75 to-transparent" />
        <div className="relative z-10 space-y-1">
          <Chip tone="orange"><ShieldCheck className="w-2.5 h-2.5" /> Student Rewards Verified</Chip>
          <div className="text-xl font-black tracking-tight mt-1">
            Collaborate live on Campus Mode
          </div>
          <p className="text-xs text-white/80">
            Sign in with your mobile number (sandbox OTP) to join pools, rate mess dishes, and match Vibe squads.
          </p>
        </div>
      </div>

      {/* STEP 1: PHONE */}
      {step === "phone" && (
        <Card className="p-4 space-y-3">
          <form onSubmit={handleSendOtp} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-extrabold text-[#1B1E24] flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-[var(--v-accent)]" /> 10-Digit Mobile Number
              </span>
              <div className="flex items-center gap-2">
                <span className="px-3 py-2.5 rounded-xl bg-[#F5F6F8] border border-[#E9E9EB] text-xs font-black text-[#1B1E24]">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="9876543210"
                  className="flex-1 px-3 py-2.5 rounded-xl border border-[#E9E9EB] bg-white text-sm font-bold outline-none focus:border-[var(--v-accent)]"
                />
              </div>
            </label>
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy || phone.length < 10}>
              {busy ? "Sending OTP…" : "Send Sandbox OTP"}
            </Button>
          </form>
          <div className="text-[10.5px] text-center text-[#686B78]">
            No SMS charges — OTP displays immediately on screen in sandbox mode.
          </div>
        </Card>
      )}

      {/* STEP 2: VERIFY OTP */}
      {step === "otp" && (
        <Card className="p-4 space-y-3">
          {demoOtp && (
            <div className="p-2.5 rounded-xl bg-[#E6FAF1] border border-[#86EFAC] flex items-center justify-between text-xs">
              <span className="font-bold text-[#158A5E]">
                Sandbox SMS OTP: <strong className="font-mono text-sm">{demoOtp}</strong>
              </span>
              <button
                type="button"
                onClick={() => setOtp(demoOtp)}
                className="font-black text-[#158A5E] underline cursor-pointer"
              >
                Auto-fill
              </button>
            </div>
          )}
          <form onSubmit={handleVerifyOtp} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-extrabold text-[#1B1E24]">
                Enter 6-digit OTP sent to +91 {phone}
              </span>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="w-full px-3 py-2.5 rounded-xl border border-[#E9E9EB] bg-white text-center text-lg font-mono font-black tracking-[0.35em] outline-none focus:border-[var(--v-accent)]"
              />
            </label>
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy || otp.length < 4}>
              <CheckCircle2 className="w-4 h-4" />
              {busy ? "Verifying…" : "Verify & Continue"}
            </Button>
          </form>
          <button
            type="button"
            onClick={() => setStep("phone")}
            className="text-xs font-bold text-[#686B78] w-full text-center hover:underline cursor-pointer"
          >
            Change mobile number
          </button>
        </Card>
      )}

      {/* STEP 3: NEW STUDENT PROFILE */}
      {step === "signup" && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-black text-[#1B1E24]">
            <UserPlus className="w-4 h-4 text-[var(--v-accent)]" /> Create Your Student Profile
          </div>
          <form onSubmit={handleRegister} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="text-[11px] font-bold text-[#3D4152]">
                Full Name *
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-0.5 w-full px-2.5 py-2 rounded-xl border border-[#E9E9EB] text-xs font-bold"
                />
              </label>
              <label className="text-[11px] font-bold text-[#3D4152]">
                College Email (.edu / .ac.in)
                <input
                  type="email"
                  value={collegeEmail}
                  onChange={(e) => setCollegeEmail(e.target.value)}
                  placeholder="aarav@college.edu"
                  className="mt-0.5 w-full px-2.5 py-2 rounded-xl border border-[#E9E9EB] text-xs font-bold"
                />
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="text-[11px] font-bold text-[#3D4152]">
                Dept
                <input value={dept} onChange={(e) => setDept(e.target.value)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold" />
              </label>
              <label className="text-[11px] font-bold text-[#3D4152]">
                Year
                <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold">
                  {[1, 2, 3, 4].map((y) => <option key={y} value={y}>Yr {y}</option>)}
                </select>
              </label>
              <label className="text-[11px] font-bold text-[#3D4152]">
                Gender
                <select value={gender} onChange={(e) => setGender(e.target.value as "M" | "F")} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold">
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] font-bold text-[#3D4152]">
                Hostel
                <select value={hostelId} onChange={(e) => setHostelId(e.target.value)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold">
                  {CAMPUS_CONFIG.hostels.map((h) => <option key={h.id} value={h.id}>{h.shortName}</option>)}
                </select>
              </label>
              <label className="text-[11px] font-bold text-[#3D4152]">
                Drop Gate
                <select value={dropZone} onChange={(e) => setDropZone(e.target.value as typeof dropZone)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold">
                  {CAMPUS_CONFIG.dropZones.map((d) => <option key={d.id} value={d.id}>{d.shortName}</option>)}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] font-bold text-[#3D4152]">
                Diet
                <select value={diet} onChange={(e) => setDiet(e.target.value as Diet)} className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold">
                  <option value="veg">Veg</option>
                  <option value="egg">Egg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="jain">Jain</option>
                </select>
              </label>
              <label className="text-[11px] font-bold text-[#3D4152]">
                UPI ID (for Splits)
                <input value={upiVpa} onChange={(e) => setUpiVpa(e.target.value)} placeholder="aarav@okaxis" className="mt-0.5 w-full px-2 py-1.5 rounded-xl border border-[#E9E9EB] text-xs font-bold" />
              </label>
            </div>

            <div>
              <div className="text-[11px] font-bold text-[#3D4152] mb-1">Food Vibe</div>
              <div className="flex flex-wrap gap-1.5">
                {FOOD_VIBES.map((fv) => (
                  <button
                    type="button"
                    key={fv.id}
                    onClick={() => setFoodVibe(fv.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[10.5px] font-bold border cursor-pointer",
                      foodVibe === fv.id ? "v-btn-accent border-transparent" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                    )}
                  >
                    {fv.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-[#3D4152] mb-1">Vibe Interests (pick up to 5)</div>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_OPTIONS.map((int) => (
                  <button
                    type="button"
                    key={int}
                    onClick={() => toggleInterest(int)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[10.5px] font-bold border cursor-pointer",
                      interests.includes(int) ? "v-btn-accent border-transparent" : "bg-[#F5F6F8] text-[#3D4152] border-[#E9E9EB]"
                    )}
                  >
                    {int}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={busy || !name.trim()}>
              <Sparkles className="w-4 h-4" />
              {busy ? "Creating Account…" : "Join Campus Mode Live"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
