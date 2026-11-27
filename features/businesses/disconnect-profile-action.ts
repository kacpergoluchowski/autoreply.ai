"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { disconnectChannelProfile } from "@/api/channel-profiles";

export async function disconnectProfile(businessId: number, platform: "facebook" | "google", _previousMessage: string) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647 ||
      (platform !== "facebook" && platform !== "google")) notFound();
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");

  try {
    await disconnectChannelProfile(userId, businessId, platform);
  } catch (error) {
    console.error("Nie udało się odłączyć profilu", error);
    return "Nie udało się odłączyć profilu. Spróbuj ponownie.";
  }

  const folder = `/businesses/${businessId}`;
  revalidatePath("/businesses");
  revalidatePath(folder, "layout");
  revalidatePath(`${folder}/profiles/${platform}`);
  redirect(folder);
}
