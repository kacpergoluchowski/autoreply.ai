"use server";

import { revalidatePath } from "next/cache";
import { getSessionUserId } from "@/api/auth/session";
import { getGoogleProfile } from "@/api/channel-profiles";
import { publishGoogleReviewReply } from "@/api/google";

export async function replyToGoogleReview(businessId: number, reviewId: string, _previousMessage: string, data: FormData) {
  const value = data.get("comment");
  const comment = typeof value === "string" ? value.trim() : "";
  if (!comment || Buffer.byteLength(comment, "utf8") > 4096) return "Wpisz odpowiedź o długości do 4096 bajtów.";
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) return "Nie można wysłać odpowiedzi.";

  const userId = await getSessionUserId();
  if (userId === null) return "Zaloguj się ponownie.";
  const profile = await getGoogleProfile(userId, businessId);
  if (profile?.role !== "owner") return "Brak uprawnień do publikowania odpowiedzi.";

  let published: boolean;
  try {
    published = await publishGoogleReviewReply(businessId, profile.location, profile.encryptedToken, reviewId, comment);
  } catch {
    return "Nie udało się potwierdzić publikacji. Odśwież opinie przed ponowną próbą.";
  }

  revalidatePath(`/businesses/${businessId}/profiles/google`);
  return published ? "Odpowiedź została opublikowana." : "Ta opinia ma już odpowiedź.";
}
