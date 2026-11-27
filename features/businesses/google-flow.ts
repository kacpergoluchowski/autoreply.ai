import { cookies } from "next/headers";
import { googleConfig, openGoogleValue, sealGoogleValue } from "@/api/google";

export const googleStateCookie = "google_oauth_state";
export const googleSelectionCookie = "google_oauth_selection";

export async function setGoogleFlow(cookie: string, value: string) {
  const config = googleConfig();
  if (!config) throw new Error("Missing Google config");
  const maxAge = 300;
  (await cookies()).set(cookie, sealGoogleValue(`${Date.now() + maxAge * 1000}:${value}`, config.key, cookie), {
    httpOnly: true, secure: new URL(config.redirectUri).protocol === "https:", sameSite: "lax", path: "/", maxAge,
  });
}

export async function getGoogleFlow(cookie: string) {
  const config = googleConfig();
  const value = (await cookies()).get(cookie)?.value;
  if (!value || !config) return null;
  const data = openGoogleValue(value, config.key, cookie);
  if (!data) return null;
  const separator = data.indexOf(":");
  return separator > 0 && Number(data.slice(0, separator)) > Date.now() ? data.slice(separator + 1) : null;
}

export async function getGoogleSelection(userId: number, businessId: number) {
  const selection = await getGoogleFlow(googleSelectionCookie);
  const prefix = `${userId}:${businessId}:`;
  if (!selection?.startsWith(prefix)) return null;
  return JSON.parse(selection.slice(prefix.length)) as Awaited<ReturnType<typeof import("@/api/google").exchangeGoogleCode>>;
}
