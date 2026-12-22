import type { Metadata } from "next";
import "./globals.css";
import { VibeThemeInitializer } from "@/components/ui/VibeThemeButton";

export const metadata: Metadata = {
  title: "swiggy · Campus Mode | TEAM BIRYANI",
  description:
    "Swiggy Campus Mode — AI-powered social food ordering, live delivery pooling, Mess Radar, Taste Tribes, Party Envelopes, Shuttle Outings, and Campus Community built on Swiggy MCP.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-vibe-theme="swiggy">
      <body className="antialiased bg-[var(--v-bg)] text-[var(--v-ink)] selection:bg-[var(--v-accent)]/20 selection:text-[var(--v-ink)]">
        <VibeThemeInitializer />
        {children}
      </body>
    </html>
  );
}
