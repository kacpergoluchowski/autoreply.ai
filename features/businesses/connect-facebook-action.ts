"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { connectChannelProfile, getFacebookProfile } from "@/api/channel-profiles";
import { facebookConfig, listFacebookPages, sealFacebookValue } from "@/api/facebook";
import { facebookSelectionCookie, facebookStateCookie, getFacebookFlow, setFacebookFlow } from "@/features/businesses/facebook-flow";

export async function startFacebook(businessId: number) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) redirect("/businesses");
  const folder = `/businesses/${businessId}`;
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const config = facebookConfig();
  if (!config || (await getFacebookProfile(userId, businessId))?.role !== "owner") redirect(folder);

  const state = randomBytes(32).toString("hex");
  (await cookies()).delete(facebookSelectionCookie);
  await setFacebookFlow(facebookStateCookie, `${userId}:${businessId}:${state}`);
  const url = new URL("https://www.facebook.com/v27.0/dialog/oauth");
  url.search = new URLSearchParams({ client_id: config.appId, redirect_uri: config.redirectUri, response_type: "code", state }).toString();
  if (config.configId) url.searchParams.set("config_id", config.configId);
  else url.searchParams.set("scope", "pages_show_list,pages_read_engagement,pages_read_user_content,pages_manage_engagement");
  redirect(url.toString());
}

export async function selectFacebookPage(businessId: number, data: FormData) {
  if (!Number.isInteger(businessId) || businessId < 1 || businessId > 2147483647) redirect("/businesses");
  const folder = `/businesses/${businessId}`;
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const config = facebookConfig();
  const selection = await getFacebookFlow(facebookSelectionCookie);
  const prefix = `${userId}:${businessId}:`;
  if (!config || !selection?.startsWith(prefix) || (await getFacebookProfile(userId, businessId))?.role !== "owner") redirect(folder);

  let connected: boolean | undefined;
  try {
    const pages = await listFacebookPages(selection.slice(prefix.length));
    const page = pages.find(({ id }) => id === data.get("pageId"));
    if (page) {
      connected = await connectChannelProfile(userId, businessId, "facebook", page.id, page.name,
        sealFacebookValue(page.access_token, config.key, `page:${businessId}:${page.id}`));
    }
  } catch {
    redirect(`${folder}/facebook?error=1`);
  }
  if (connected === false) redirect(`${folder}/facebook?error=unavailable`);
  if (!connected) redirect(`${folder}/facebook?error=1`);

  (await cookies()).delete(facebookSelectionCookie);
  revalidatePath("/businesses");
  revalidatePath(folder, "layout");
  redirect(folder);
}
