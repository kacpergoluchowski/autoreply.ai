import { createHash } from "node:crypto";
import { getDatabase } from "@/api/db";
import { clientIp } from "@/api/auth/client-ip";

let nextCleanupAt = 0;

async function consumeAttempt(bucket: string, limit: number, seconds: number) {
  const db = getDatabase();
  const now = Date.now();
  if (now >= nextCleanupAt) {
    nextCleanupAt = now + 5 * 60 * 1000;
    await db.query("DELETE FROM public.auth_attempts WHERE expires_at <= now()");
  }

  const result = await db.query(
    `INSERT INTO public.auth_attempts AS current (bucket, attempts, expires_at)
     VALUES ($1, 1, now() + make_interval(secs => $3))
     ON CONFLICT (bucket) DO UPDATE SET
       attempts = CASE WHEN current.expires_at <= now() THEN 1 ELSE current.attempts + 1 END,
       expires_at = CASE WHEN current.expires_at <= now() THEN EXCLUDED.expires_at ELSE current.expires_at END
     WHERE current.expires_at <= now() OR current.attempts < $2`,
    [bucket, limit, seconds],
  );

  return result.rowCount === 1;
}

export async function allowLoginAttempt(email: string) {
  const ip = await clientIp();
  if (!await consumeAttempt(`login:ip:${ip}`, 20, 60)) return false;
  const account = createHash("sha256").update(email).digest("hex");
  return consumeAttempt(`login:${account}`, 5, 15 * 60);
}

export async function allowRegistrationAttempt() {
  return consumeAttempt(`register:ip:${await clientIp()}`, 5, 60);
}
