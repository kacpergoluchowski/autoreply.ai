"use server";

import { redirect } from "next/navigation";
import { allowRegistrationAttempt } from "@/api/auth/attempts";
import { hashPassword } from "@/api/auth/password";
import { createUser } from "@/api/auth/users";
import { hasValidPasswordLength, maxEmailLength, normalizeEmail, readFormString } from "@/features/auth/auth-input";

export async function registerAccount(_previousMessage: string, data: FormData) {
  const rawLogin = readFormString(data, "login");
  const rawEmail = readFormString(data, "email");
  const password = readFormString(data, "password");

  if (rawLogin === null || rawEmail === null || password === null) {
    return "Uzupełnij wszystkie pola.";
  }

  const login = rawLogin.trim();
  const email = normalizeEmail(rawEmail);
  if (login.length < 1 || login.length > 64 || login.includes("\0")) {
    return "Login musi mieć od 1 do 64 znaków.";
  }
  if (email.length > maxEmailLength || !/^[^\s@\x00]+@[^\s@\x00]+\.[^\s@\x00]+$/.test(email)) {
    return "Podaj poprawny adres e-mail.";
  }
  if (!hasValidPasswordLength(password, 12)) {
    return "Hasło musi mieć od 12 do 128 znaków.";
  }

  try {
    if (!await allowRegistrationAttempt()) return "Zbyt wiele prób rejestracji. Spróbuj za chwilę.";

    const hash = await hashPassword(password);
    const created = await createUser(login, email, hash);
    if (!created) return "Login lub adres e-mail jest już zajęty.";
  } catch {
    return "Nie udało się utworzyć konta. Spróbuj ponownie.";
  }

  redirect("/login");
}
