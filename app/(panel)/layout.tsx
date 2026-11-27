import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/api/auth/session";
import { Sidebar } from "@/features/panel/sidebar";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  // Logowanie 11. Layout panelu weryfikuje sesję z ciasteczka przy wejściu na /dashboard.
  // Ważna sesja pozwala wyświetlić panel. Brak ważnej sesji kieruje do /login.
  // Odczyt sesji wykonuje getSessionUser w api/auth/session.ts.
  // Przy ważnej sesji renderujemy nawigację i zawartość panelu. Przy przekierowaniu flow wraca do kroku 2.
  if (await getSessionUser() === null) redirect("/login");

  return (
    <div className="welcome-background min-h-svh sm:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 bg-[#f8f8fc] px-5 pt-[27px] pb-8 sm:pr-6 sm:pl-8">
        {children}
      </main>
    </div>
  );
}
