"use server";

import { redirect } from "next/navigation";
import { allowLoginAttempt } from "@/api/auth/attempts";
import { verifyPassword } from "@/api/auth/password";
import { clearSession, createSession } from "@/api/auth/session";
import { findUserByEmail } from "@/api/auth/users";
import { hasValidPasswordLength, maxEmailLength, normalizeEmail, readFormString } from "@/features/auth/auth-input";

const invalidCredentials = "Nieprawidłowy adres e-mail lub hasło.";

export async function loginAccount(_previousMessage: string, data: FormData) {
  // Logowanie 6. Akcja sprawdza typ i długość pól oraz obecność NUL w adresie.
  // Długość e-maila jest sprawdzana przed trim i zamianą na małe litery.
  // Poprawne dane przechodzą do kroku 7 poniżej. Błąd wraca do formularza z kroku 5.
  const email = readFormString(data, "email");
  const password = readFormString(data, "password");
  if (email === null || email.length > maxEmailLength || email.includes("\0") ||
      password === null || !hasValidPasswordLength(password, 1)) {
    return invalidCredentials;
  }

  try {
    const normalizedEmail = normalizeEmail(email);
    // Logowanie 7. Limit sprawdzamy przed odczytem użytkownika i kosztownym scrypt.
    // PostgreSQL nalicza najpierw próbę dla IP, a potem dla skrótu znormalizowanego e-maila.
    // allowLoginAttempt jest w api/auth/attempts.ts. Dostępna próba prowadzi do kroku 8 poniżej.
    // Przekroczenie limitu zwraca komunikat do formularza z kroku 5.
    if (!await allowLoginAttempt(normalizedEmail)) return "Zbyt wiele prób logowania. Spróbuj później.";

    // Logowanie 8. Pobieramy ID użytkownika i zapisany hash. verifyPassword wykonuje scrypt
    // również przy braku użytkownika, a obie ścieżki błędnych danych zwracają ten sam komunikat.
    // Odczyt konta jest w api/auth/users.ts, a sprawdzenie hasła w api/auth/password.ts.
    // Poprawne hasło prowadzi do kroku 9 poniżej. Błąd wraca do formularza z kroku 5.
    const user = await findUserByEmail(normalizedEmail);
    const validPassword = await verifyPassword(password, user?.password_hash);
    if (!user || !validPassword) return invalidCredentials;
    // Logowanie 9. Po sprawdzeniu hasła zapisujemy sesję i ustawiamy ciasteczko.
    // Dalej kroki 9a i 9b w createSession w api/auth/session.ts.
    await createSession(user.id);
  } catch {
    return "Nie udało się zalogować. Spróbuj ponownie.";
  }

  // Logowanie 10. Przeglądarka przechodzi do /dashboard z nowym ciasteczkiem.
  // redirect jest poza try/catch, ponieważ Next.js realizuje go przez wyjątek.
  // Dalej krok 11 w app/(panel)/layout.tsx.
  redirect("/dashboard");
}

export async function logoutAccount() {
  await clearSession();
  redirect("/login");
}
