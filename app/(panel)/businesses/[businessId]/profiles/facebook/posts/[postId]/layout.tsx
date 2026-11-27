import type { ReactNode } from "react";
import { PanelHeader } from "@/features/panel/panel-header";

export default function FacebookPostLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PanelHeader title="Post na Facebooku" />
      {children}
    </>
  );
}
