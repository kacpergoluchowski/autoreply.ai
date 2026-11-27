import { Bell, Search } from "lucide-react";
import { getSessionUser } from "@/api/auth/session";
import { Button } from "@/components/button";
import { logoutAccount } from "@/features/auth/login-action";
import { PanelHeading } from "@/features/panel/panel-heading";

export async function PanelHeader({ title, description }: { title?: string; description?: string }) {
  const user = await getSessionUser();
  const initial = Array.from(user?.login.trim() ?? "")[0]?.toLocaleUpperCase("pl-PL") ?? "?";
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-b border-[#eeeef6] pb-6">
      <PanelHeading title={title} description={description} />
      <div className="ml-auto flex w-full items-center gap-3 sm:gap-6 xl:w-auto">
        <label className="flex h-[52px] min-w-0 flex-1 items-center gap-3 rounded-full bg-[#f0f0f8] px-4 text-[#354364] focus-within:outline-2 focus-within:outline-violet-500 sm:px-5 xl:w-[357px]">
          <Search aria-hidden="true" className="size-5 shrink-0" />
          <input
            type="search"
            aria-label="Szukaj firmy, profilu lub treści"
            placeholder="Szukaj firmy, profilu lub treści..."
            className="w-full min-w-0 bg-transparent text-base placeholder:text-[#354364] focus:outline-none"
          />
        </label>

        <button
          type="button"
          disabled
          aria-label="Powiadomienia"
          className="relative grid size-12 shrink-0 place-items-center rounded-full bg-[#f9f9fd] text-[#09090b] shadow-[0_2px_5px_#1e214a12]"
        >
          <Bell aria-hidden="true" className="size-6" />
        </button>

        <details className="relative shrink-0">
          <summary aria-label="Menu konta" className="grid size-[52px] cursor-pointer list-none place-items-center rounded-full bg-[#f0f0f8] font-semibold text-[#09090b] focus-visible:outline-2 focus-visible:outline-violet-600 [&::-webkit-details-marker]:hidden">
            {initial}
          </summary>
          <form action={logoutAccount} className="absolute top-full right-0 z-10 mt-2 w-44 rounded-2xl border border-[#e8e8f2] bg-white p-2 shadow-sm">
            <Button type="submit" variant="secondary" className="w-full">Wyloguj się</Button>
          </form>
        </details>
      </div>
    </header>
  );
}
