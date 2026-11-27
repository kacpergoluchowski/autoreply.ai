"use server";

import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getBusinessDetails } from "@/api/businesses";
import { connectChannelProfile } from "@/api/channel-profiles";
import { googleConfig, listGoogleLocations, sealGoogleValue } from "@/api/google";
import { getGoogleSelection, googleSelectionCookie, googleStateCookie, setGoogleFlow } from "@/features/businesses/google-flow";

async function requireOwner(businessId: number) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) notFound();
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const business = await getBusinessDetails(userId, businessId);
  if (business?.role !== "owner" || business.googleName) notFound();
  return userId;
}

export async function startGoogle(businessId: number) {
  const userId = await requireOwner(businessId);
  const config = googleConfig();
  if (!config) notFound();

  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  (await cookies()).delete(googleSelectionCookie);
  await setGoogleFlow(googleStateCookie, `${userId}:${businessId}:${state}:${verifier}`);
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: config.redirectUri, response_type: "code",
    scope: "https://www.googleapis.com/auth/business.manage", access_type: "offline", prompt: "consent",
    state, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
  }).toString();
  redirect(url.toString());
}

export async function selectGoogleLocation(businessId: number, data: FormData) {
  const userId = await requireOwner(businessId);
  const folder = `/businesses/${businessId}`;
  const config = googleConfig();
  const selection = await getGoogleSelection(userId, businessId);
  const id = data.get("locationId");
  if (!config || !selection || typeof id !== "string") redirect(`${folder}/google?error=1`);

  let connected = false;
  try {
    const location = (await listGoogleLocations(selection.accessToken)).find((item) => item.id === id);
    if (location) {
      const token = sealGoogleValue(JSON.stringify({ account: location.account, refreshToken: selection.refreshToken }),
        config.key, `google:${businessId}:${id}`);
      connected = await connectChannelProfile(userId, businessId, "google", id, location.name, token);
    }
  } catch {
    redirect(`${folder}/google?error=1`);
  }
  if (!connected) redirect(`${folder}/google?error=1`);

  (await cookies()).delete(googleSelectionCookie);
  revalidatePath("/businesses");
  revalidatePath(folder, "layout");
  redirect(folder);
}
