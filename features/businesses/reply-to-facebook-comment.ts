"use server";

import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { publishFacebookReply, readFacebookPost } from "@/api/facebook";

export async function replyToFacebookComment(businessId: number, postId: string, commentId: string, limit: number, _previousMessage: string, data: FormData) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647 ||
      !/^\d+_\d+$/.test(postId) || !Number.isInteger(limit) || limit < 5 || limit > 100) notFound();

  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const profile = await getFacebookProfile(userId, businessId);
  if (profile?.role !== "owner" || !profile.pageId || !profile.encryptedToken) notFound();

  const path = `/businesses/${businessId}/profiles/facebook/posts/${postId}?comments=${limit}&selected=${encodeURIComponent(commentId)}`;
  const value = data.get("comment");
  const message = typeof value === "string" ? value.trim() : "";
  if (!message || message.length > 2000) return "Wpisz odpowiedź o długości od 1 do 2000 znaków.";

  try {
    const post = await readFacebookPost(businessId, profile.pageId, profile.encryptedToken, postId, limit);
    if (!post?.comments.find((comment) => comment.id === commentId)?.canReply) {
      return "Ten komentarz nie jest już dostępny do odpowiedzi.";
    }
    await publishFacebookReply(businessId, profile.pageId, profile.encryptedToken, commentId, message);
  } catch {
    return "Nie udało się potwierdzić wysłania. Sprawdź odpowiedzi przed ponowną próbą.";
  }
  redirect(`${path}&reply=sent#wybrany-komentarz`);
}
