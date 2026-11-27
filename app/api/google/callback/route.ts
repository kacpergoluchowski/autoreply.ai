import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUserId } from "@/api/auth/session";
import { getBusinessDetails } from "@/api/businesses";
import { exchangeGoogleCode, googleConfig } from "@/api/google";
import { getGoogleFlow, googleSelectionCookie, googleStateCookie, setGoogleFlow } from "@/features/businesses/google-flow";

export async function GET(request: Request) {
  const userId = await getSessionUserId();
  if (userId === null) redirect("/login");
  const config = googleConfig();
  const [owner, folderId, state, verifier] = (await getGoogleFlow(googleStateCookie))?.split(":") ?? [];
  (await cookies()).delete(googleStateCookie);
  const params = new URL(request.url).searchParams;
  if (!config || owner !== String(userId) || !folderId || !state || !verifier || params.get("state") !== state) redirect("/businesses");

  const folder = `/businesses/${folderId}`;
  const business = await getBusinessDetails(userId, Number(folderId));
  if (business?.role !== "owner" || business.googleName) redirect(folder);
  const code = params.get("code");
  if (!code) redirect(`${folder}/google?error=1`);
  try {
    const tokens = await exchangeGoogleCode(code, config, verifier);
    await setGoogleFlow(googleSelectionCookie, `${userId}:${folderId}:${JSON.stringify(tokens)}`);
  } catch {
    redirect(`${folder}/google?error=1`);
  }
  redirect(`${folder}/google`);
}
