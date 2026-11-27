"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { mainRoutes, settingsRoute } from "@/features/panel/data/routes";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col border-b border-[#e8e8f2] bg-[#f6f6fc] px-4 py-3 text-base sm:sticky sm:top-0 sm:h-svh sm:w-[289px] sm:shrink-0 sm:border-r sm:border-b-0 sm:pt-[25px] sm:pr-[17px] sm:pb-[30px] sm:pl-6">
      <Logo className="h-auto w-[176px] sm:ml-[6px]" />

      <nav aria-label="Panel" className="mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto sm:mt-9">
        <ul className="grid gap-0.5 min-[420px]:grid-cols-2 sm:grid-cols-1">
          {mainRoutes.map((item) => (
            <NavItem key={item.href} {...item} current={pathname === item.href ? "page" : pathname.startsWith(`${item.href}/`) ? "location" : undefined} />
          ))}
        </ul>

        <ul className="mt-2 border-t border-[#ececf5] pt-2 sm:mt-auto">
          <NavItem {...settingsRoute} current={pathname === settingsRoute.href ? "page" : undefined} />
        </ul>
      </nav>
    </aside>
  );
}

type NavItemProps = {
  label: string;
  icon: LucideIcon;
  href: string;
  current?: "page" | "location";
};

function NavItem({ label, icon: Icon, href, current }: NavItemProps) {
  return (
    <li>
      <Link
        href={href}
        prefetch={false}
        aria-current={current}
        className="group flex min-h-[54px] items-center gap-4 rounded-[14px] px-4 text-[#09090b] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#5145ff] aria-[current]:bg-[#ededf7] aria-[current]:font-semibold sm:gap-5 sm:pr-3 sm:pl-[22px]"
      >
        <Icon aria-hidden="true" className="size-[22px] shrink-0 text-[#354364] group-aria-[current]:text-[#3525ff]" />
        {label}
      </Link>
    </li>
  );
}
