import React from "react";
import { MobileShell } from "@/components/ui/MobileShell";

export default function AppSectionLayout({ children }: { children: React.ReactNode }) {
  return <MobileShell>{children}</MobileShell>;
}
