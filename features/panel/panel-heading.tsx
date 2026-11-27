"use client";

import { usePathname } from "next/navigation";
import { panelRoutes } from "@/features/panel/data/routes";

export function PanelHeading({ title, description }: { title?: string; description?: string }) {
  const pathname = usePathname();
  const route = title === undefined ? panelRoutes.find((item) => item.href === pathname) : undefined;
  const subtitle = description ?? route?.description;

  return (
    <div className="min-w-0">
      <h1 className="text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold tracking-tight break-words text-[#09090b]">
        {title ?? route?.title ?? "Panel"}
      </h1>
      {subtitle && (
        <p className="text-base text-[#354364] sm:text-lg">{subtitle}</p>
      )}
    </div>
  );
}
