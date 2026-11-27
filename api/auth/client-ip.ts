import { isIP } from "node:net";
import { headers } from "next/headers";

export async function clientIp() {
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  if (!header) return "local";

  const ip = (await headers()).get(header)?.trim() ?? "";
  if (!isIP(ip)) throw new Error("Reverse proxy nie przekazał poprawnego adresu IP");
  return ip;
}
