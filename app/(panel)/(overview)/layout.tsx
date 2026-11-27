import type { ReactNode } from "react";
import { PanelHeader } from "@/features/panel/panel-header";

export default function OverviewLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PanelHeader />
      {children}
    </>
  );
}
