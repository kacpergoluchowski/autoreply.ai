import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/api/auth/session";

export default async function AuthLayout({ children }: { children: ReactNode }) {
  // Logowanie 2. Layout /login i /register sprawdza istniejącą sesję.
  // Ważna sesja prowadzi od razu do /dashboard. W pozostałych przypadkach renderujemy stronę formularza.
  // Odczyt sesji jest w api/auth/session.ts. Dalej krok 3 w app/(auth)/login/page.tsx
  // albo krok 11 w app/(panel)/layout.tsx, gdy użytkownik ma już ważną sesję.
  if (await getSessionUser()) redirect("/dashboard");

  return children;
}
