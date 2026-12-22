import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="en">
      <body className="antialiased bg-[#F5F6F8] text-[#1B1E24] selection:bg-[#FC8019]/20 selection:text-[#1B1E24]">
        {children}
      </body>
    </html>
  );
}
