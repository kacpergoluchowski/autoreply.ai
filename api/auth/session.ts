import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { getDatabase } from "@/api/db";

const cookieName = "autoreply_session";
const maxAge = 24 * 60 * 60; // w sekundach 1 dzien

function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function isSessionToken(token: string | undefined): token is string {
  return token !== undefined && /^[a-f0-9]{64}$/.test(token);
}

export async function createSession(userId: number) {
  // Logowanie 9a. Losujemy token. W bazie zapisujemy jego skrót SHA-256,
  // ID użytkownika i termin wygaśnięcia. To samo zapytanie sprząta wygasłe sesje.
  // Po udanym zapisie przechodzimy do kroku 9b poniżej.
  const token = randomBytes(32).toString("hex");
  await getDatabase().query(
    `WITH cleanup AS (DELETE FROM public.auth_sessions WHERE expires_at <= now())
     INSERT INTO public.auth_sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(secs => $3))`,
    [tokenHash(token), userId, maxAge],
  );

  // Logowanie 9b. Po zapisie ustawiamy oryginalny token w ciasteczku HttpOnly na 24 godziny.
  // Dalej krok 10 w features/auth/login-action.ts po powrocie z createSession.
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export const getSessionUser = cache(async () => {
  // Kroki 2 i 11 korzystają z tego samego odczytu. Poprawny token jest hashowany,
  // a zapytanie zwraca ID i login tylko dla istniejącej, niewygasłej sesji.
  // React cache pozwala współdzielić wynik w obrębie jednego renderowania serwerowego.
  // Wynik wraca do layoutu, który zlecił odczyt. app/(auth)/layout.tsx obsługuje krok 2,
  // a app/(panel)/layout.tsx krok 11.
  const token = (await cookies()).get(cookieName)?.value;
  if (!isSessionToken(token)) return null;

  const { rows: [user] } = await getDatabase().query<{ id: number; login: string }>(
    `SELECT users.id, users.login
     FROM public.auth_sessions AS session
     JOIN public.users AS users ON users.id = session.user_id
     WHERE session.token_hash = $1 AND session.expires_at > now()`,
    [tokenHash(token)],
  );
  return user ?? null;
});

export async function getSessionUserId() {
  return (await getSessionUser())?.id ?? null;
}

export async function clearSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (isSessionToken(token)) {
    await getDatabase().query("DELETE FROM public.auth_sessions WHERE token_hash = $1", [tokenHash(token)]);
  }
  cookieStore.delete(cookieName);
}
