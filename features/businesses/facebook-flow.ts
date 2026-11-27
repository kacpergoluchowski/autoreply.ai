import { cookies } from "next/headers";
import { facebookConfig, openFacebookValue, sealFacebookValue } from "@/api/facebook";

const maxAge = 300;
export const facebookStateCookie = "facebook_oauth_state";
export const facebookSelectionCookie = "facebook_oauth_selection";

export async function setFacebookFlow(cookie: string, data: string) {
  const config = facebookConfig();
  if (!config) throw new Error("Missing Facebook config");
  (await cookies()).set(cookie, sealFacebookValue(`${Date.now() + maxAge * 1000}:${data}`, config.key, cookie), {
    httpOnly: true, secure: new URL(config.redirectUri).protocol === "https:", sameSite: "lax", path: "/", maxAge,
  });
}

export async function getFacebookFlow(cookie: string) {
  const config = facebookConfig();
  const value = (await cookies()).get(cookie)?.value;
  if (!value || !config) return null;
  const data = openFacebookValue(value, config.key, cookie);
  if (!data) return null;
  const separator = data.indexOf(":");
  return separator > 0 && Number(data.slice(0, separator)) > Date.now() ? data.slice(separator + 1) : null;
}
