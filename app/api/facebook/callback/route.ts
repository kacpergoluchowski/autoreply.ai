import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getFacebookProfile } from "@/api/channel-profiles";
import { exchangeFacebookCode, facebookConfig } from "@/api/facebook";
import { facebookSelectionCookie, facebookStateCookie, getFacebookFlow, setFacebookFlow } from "@/features/businesses/facebook-flow";

export async function GET(request: Request) {
  const config = facebookConfig();
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const state = await getFacebookFlow(facebookStateCookie);
  (await cookies()).delete(facebookStateCookie);
  const [owner, folderId, nonce] = state?.split(":") ?? [];
  const params = new URL(request.url).searchParams;
  if (!config || owner !== String(userId) || !folderId || !nonce || params.get("state") !== nonce) redirect("/businesses");

  const folder = `/businesses/${folderId}`;
  const code = params.get("code");
  if (!code) redirect(`${folder}/facebook?error=1`);
  if ((await getFacebookProfile(userId, Number(folderId)))?.role !== "owner") redirect("/businesses");

  try {
    const token = await exchangeFacebookCode(code, config);
    await setFacebookFlow(facebookSelectionCookie, `${userId}:${folderId}:${token}`);
  } catch {
    redirect(`${folder}/facebook?error=1`);
  }
  redirect(`${folder}/facebook`);
}
