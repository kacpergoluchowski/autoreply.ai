"use server";

import { revalidatePath } from "next/cache";
import { getSessionUserId } from "@/api/auth/session";
import { createBusiness } from "@/api/businesses";

export async function createBusinessAction(data: FormData) {
  const userId = await getSessionUserId();
  if (userId === null) return "Zaloguj się ponownie, aby dodać firmę.";

  const value = data.get("name");
  const name = typeof value === "string" ? value.trim() : "";
  if (!name || name.length > 100 || name.includes("\0")) {
    return "Podaj poprawną nazwę folderu (od 1 do 100 znaków).";
  }

  await createBusiness(userId, name);
  revalidatePath("/businesses");
  return null;
}
